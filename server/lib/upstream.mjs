/**
 * 硅基流动上游客户端：OpenAI 兼容的 chat/completions 协议。
 * - requestCompletion：非流式（/api/ai/chat 使用）；
 * - streamCompletion：流式 SSE 解析（/api/ai/chat/stream 与 Agent 循环使用），
 *   支持增量 tool_calls 聚合与三重超时（首字节/块间空闲/总时长）。
 */

import { DEFAULT_AI_BASE_URL, FIXED_AI_MODEL } from "../config.mjs";
import { HttpError } from "./http.mjs";

export class ToolsUnsupportedError extends Error {
  constructor(detail) {
    super("上游不支持工具调用。");
    this.name = "ToolsUnsupportedError";
    this.detail = detail;
  }
}

/**
 * 原生 function calling 支持度探测（惰性、结果缓存）。
 * 部分上游对某些模型会接受 tools 参数却把调用意图当正文输出，
 * 因此用一次极小的探测请求验证 tool_calls 是否结构化返回，而非假设支持。
 */
export function createNativeToolProbe({ env, fetchImpl, requestTimeoutMs = 10_000 } = {}) {
  let cached = null;

  return async function probeNativeToolSupport() {
    if (cached !== null) {
      return cached;
    }

    const apiKey = env.SILICONFLOW_API_KEY;
    if (!apiKey) {
      cached = false;
      return cached;
    }

    try {
      const upstreamUrl = getUpstreamUrl(env.AI_BASE_URL || DEFAULT_AI_BASE_URL);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), requestTimeoutMs);

      const response = await fetchImpl(upstreamUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: FIXED_AI_MODEL,
          messages: [
            { role: "system", content: "你是工具调用连通性测试端点，必须立即调用 get_ping 工具。" },
            { role: "user", content: "ping" },
          ],
          tools: [{
            type: "function",
            function: {
              name: "get_ping",
              description: "连通性测试工具，请立即调用。",
              parameters: { type: "object", properties: {} },
            },
          }],
          tool_choice: "auto",
          max_tokens: 32,
          temperature: 0,
        }),
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (!response.ok) {
        cached = false;
        return cached;
      }

      const data = await response.json();
      const toolCalls = data?.choices?.[0]?.message?.tool_calls;
      cached = Array.isArray(toolCalls)
        && toolCalls.length > 0
        && typeof toolCalls[0]?.function?.name === "string";
    } catch {
      cached = false;
    }

    return cached;
  };
}

export function getUpstreamUrl(baseUrl) {
  try {
    const normalizedBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    const url = new URL("chat/completions", normalizedBaseUrl);
    if (url.protocol !== "https:") {
      throw new Error("unsupported protocol");
    }
    return url;
  } catch {
    throw new HttpError(503, "AI_NOT_CONFIGURED", "问答服务配置无效。");
  }
}

/**
 * 组装上游请求体。人格 system prompt 由服务端在此注入，浏览器无法触及。
 */
export function buildUpstreamPayload({ chatRequest, model, tools, stream = false }) {
  const upstreamMessages = [
    { role: "system", content: chatRequest.persona.systemPrompt },
    ...chatRequest.messages,
  ];

  const upstreamPayload = {
    model,
    messages: upstreamMessages,
    temperature: chatRequest.temperature,
    max_tokens: chatRequest.maxTokens,
  };

  if (chatRequest.frequencyPenalty !== undefined) {
    upstreamPayload.frequency_penalty = chatRequest.frequencyPenalty;
  }
  if (chatRequest.presencePenalty !== undefined) {
    upstreamPayload.presence_penalty = chatRequest.presencePenalty;
  }
  if (stream) {
    upstreamPayload.stream = true;
    upstreamPayload.stream_options = { include_usage: true };
  }
  if (tools && tools.length > 0) {
    upstreamPayload.tools = tools;
    upstreamPayload.tool_choice = "auto";
  }

  return upstreamPayload;
}

async function openUpstreamResponse({ chatRequest, env, fetchImpl, signal, tools, stream }) {
  const apiKey = env.SILICONFLOW_API_KEY;
  if (!apiKey) {
    throw new HttpError(503, "AI_NOT_CONFIGURED", "问答服务暂未配置。");
  }

  const upstreamUrl = getUpstreamUrl(env.AI_BASE_URL || DEFAULT_AI_BASE_URL);
  const model = FIXED_AI_MODEL;
  const upstreamPayload = buildUpstreamPayload({ chatRequest, model, tools, stream });

  let upstreamResponse;
  try {
    upstreamResponse = await fetchImpl(upstreamUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(upstreamPayload),
      signal,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }
    if (error?.name === "AbortError" || signal.aborted) {
      throw new HttpError(504, "UPSTREAM_TIMEOUT", "问答服务响应超时，请稍后再试。");
    }
    throw new HttpError(502, "UPSTREAM_REQUEST_FAILED", "问答服务暂时不可用。");
  }

  if (!upstreamResponse.ok) {
    let detail = "";
    try {
      detail = await upstreamResponse.text();
    } catch {
      detail = "";
    }

    // 部分上游/模型不支持 function calling，客户端需要据此降级为检索注入模式。
    const toolingRejected = (upstreamResponse.status === 400 || upstreamResponse.status === 404)
      && /tool|function/i.test(detail);
    if (toolingRejected && tools?.length) {
      throw new ToolsUnsupportedError(`${upstreamResponse.status}`);
    }

    throw new HttpError(502, "UPSTREAM_REQUEST_FAILED", "问答服务暂时不可用。");
  }

  return upstreamResponse;
}

export async function requestCompletion({ chatRequest, env, fetchImpl, requestTimeoutMs, signal }) {
  const controller = new AbortController();
  const abortFromExternal = () => controller.abort();
  signal?.addEventListener("abort", abortFromExternal, { once: true });
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs);

  try {
    const upstreamResponse = await openUpstreamResponse({
      chatRequest,
      env,
      fetchImpl,
      signal: controller.signal,
      tools: undefined,
      stream: false,
    });

    let upstreamData;
    try {
      upstreamData = await upstreamResponse.json();
    } catch {
      throw new HttpError(502, "UPSTREAM_INVALID_RESPONSE", "问答服务返回异常。");
    }

    const content = upstreamData?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || content.trim().length === 0) {
      throw new HttpError(502, "UPSTREAM_INVALID_RESPONSE", "问答服务返回异常。");
    }

    return content;
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }
    if (error?.name === "AbortError" || signal?.aborted) {
      throw new HttpError(504, "UPSTREAM_TIMEOUT", "问答服务响应超时，请稍后再试。");
    }
    throw new HttpError(502, "UPSTREAM_REQUEST_FAILED", "问答服务暂时不可用。");
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromExternal);
  }
}

function normalizeToolCallFragments(acc, deltaToolCalls) {
  for (const fragment of deltaToolCalls) {
    const index = typeof fragment.index === "number" ? fragment.index : 0;
    acc[index] ??= { id: "", name: "", arguments: "" };

    if (fragment.id) {
      acc[index].id = fragment.id;
    }
    const name = fragment.function?.name;
    if (name) {
      acc[index].name = name;
    }
    const args = fragment.function?.arguments;
    if (typeof args === "string") {
      acc[index].arguments += args;
    }
  }
}

/**
 * 流式调用上游。逐块产出事件：
 * - { type: "delta", content }    增量文本
 * - { type: "tool_calls", toolCalls } 聚合完成的工具调用（当轮结束出现时）
 * - { type: "finish", finishReason, usage } 正常收尾
 */
export async function* streamCompletion({ chatRequest, env, fetchImpl, signal, timeouts, tools }) {
  const controller = new AbortController();
  const abortFromExternal = () => controller.abort();
  signal?.addEventListener("abort", abortFromExternal, { once: true });
  if (signal?.aborted) {
    controller.abort();
  }

  const {
    firstTokenTimeoutMs = 15_000,
    idleTimeoutMs = 30_000,
    totalTimeoutMs = 60_000,
  } = timeouts ?? {};

  const startedAt = Date.now();
  let watchdog = setTimeout(() => controller.abort(), firstTokenTimeoutMs);
  const totalTimer = setTimeout(() => controller.abort(), totalTimeoutMs);

  const armIdleWatchdog = () => {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => controller.abort(), idleTimeoutMs);
  };

  try {
    const upstreamResponse = await openUpstreamResponse({
      chatRequest,
      env,
      fetchImpl,
      signal: controller.signal,
      tools,
      stream: true,
    });

    if (!upstreamResponse.body) {
      throw new HttpError(502, "UPSTREAM_INVALID_RESPONSE", "问答服务返回异常。");
    }

    const decoder = new TextDecoder();
    let buffer = "";
    const toolCallAccumulator = [];
    let finishReason = null;
    let usage = null;
    let sawFirstByte = false;

    for await (const chunk of upstreamResponse.body) {
      if (!sawFirstByte) {
        sawFirstByte = true;
      }
      armIdleWatchdog();

      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (line.length === 0 || line.startsWith(":")) {
          continue;
        }
        if (!line.startsWith("data:")) {
          continue;
        }

        const data = line.slice(5).trim();
        if (data === "[DONE]") {
          continue;
        }

        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch {
          continue;
        }

        if (parsed?.usage) {
          usage = parsed.usage;
        }

        const choice = parsed?.choices?.[0];
        if (!choice) {
          continue;
        }

        const delta = choice.delta;
        if (typeof delta?.content === "string" && delta.content.length > 0) {
          yield { type: "delta", content: delta.content };
        }
        if (Array.isArray(delta?.tool_calls) && delta.tool_calls.length > 0) {
          normalizeToolCallFragments(toolCallAccumulator, delta.tool_calls);
        }
        if (choice.finish_reason) {
          finishReason = choice.finish_reason;
        }
      }
    }

    clearTimeout(watchdog);

    const completedToolCalls = toolCallAccumulator
      .filter((call) => call && call.name)
      .map((call) => ({
        id: call.id || `call_${toolCallAccumulator.indexOf(call)}`,
        name: call.name,
        arguments: call.arguments,
      }));

    if (completedToolCalls.length > 0) {
      yield { type: "tool_calls", toolCalls: completedToolCalls };
    }

    yield {
      type: "finish",
      finishReason: finishReason ?? (completedToolCalls.length > 0 ? "tool_calls" : "stop"),
      usage,
      elapsedMs: Date.now() - startedAt,
    };
  } catch (error) {
    if (error instanceof ToolsUnsupportedError) {
      throw error;
    }
    if (error instanceof HttpError) {
      throw error;
    }
    if (signal?.aborted) {
      throw new HttpError(499, "CLIENT_DISCONNECTED", "客户端已断开连接。");
    }
    if (error?.name === "AbortError" || controller.signal.aborted) {
      throw new HttpError(504, "UPSTREAM_TIMEOUT", "问答服务响应超时，请稍后再试。");
    }
    throw new HttpError(502, "UPSTREAM_REQUEST_FAILED", "问答服务暂时不可用。");
  } finally {
    clearTimeout(watchdog);
    clearTimeout(totalTimer);
    signal?.removeEventListener("abort", abortFromExternal);
  }
}
