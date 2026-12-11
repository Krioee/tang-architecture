export type AIChatRole = "user" | "assistant" | "system";

export interface AIChatMessage {
  role: AIChatRole;
  content: string;
}

export interface AIChatRequest {
  messages: AIChatMessage[];
  temperature?: number;
  maxTokens?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

/** 服务端人格 id（system prompt 一律由服务端管理）。 */
export type AIPersonaId = "lecturer" | "minju" | "guanshi" | "zhaidi" | "yuanlin" | "quiz-explainer";

/** 带 persona 的请求体（新端点契约）。 */
export interface AIPersonaChatRequest extends AIChatRequest {
  persona?: AIPersonaId;
  mode?: "agent" | "chat";
}

interface AIErrorResponse {
  error?: {
    code?: string;
    message?: string;
  };
}

export class AIChatRequestError extends Error {
  code: string;

  constructor(message: string, code = "AI_REQUEST_FAILED") {
    super(message);
    this.name = "AIChatRequestError";
    this.code = code;
  }
}

export interface AIChatRequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/** 调用本机 AI 服务（非流式），不向浏览器暴露上游地址、模型或密钥。 */
export async function requestAIChat(
  payload: AIPersonaChatRequest,
  { signal, timeoutMs = 15_000 }: AIChatRequestOptions = {},
): Promise<string> {
  let response: Response;
  const controller = new AbortController();
  let timedOut = false;
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener("abort", abortFromCaller, { once: true });
  if (signal?.aborted) controller.abort();
  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    try {
      response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) {
        throw new AIChatRequestError("问答响应超时，请重新提问。", "AI_TIMEOUT");
      }
      if (signal?.aborted || (error instanceof DOMException && error.name === "AbortError")) {
        throw new AIChatRequestError("请求已取消。", "REQUEST_CANCELLED");
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw new AIChatRequestError("当前设备未连接网络。", "NETWORK_OFFLINE");
      }
      throw new AIChatRequestError("本地演示服务未启动或已断开。", "AI_LOCAL_SERVICE_UNAVAILABLE");
    }

    let data: ({ content?: unknown } & AIErrorResponse) | null = null;
    try {
      data = await response.json();
    } catch {
      if (timedOut) {
        throw new AIChatRequestError("问答响应超时，请重新提问。", "AI_TIMEOUT");
      }
      throw new AIChatRequestError("问答服务返回异常。", "INVALID_RESPONSE");
    }

    if (!response.ok) {
      throw new AIChatRequestError(
        data?.error?.message || "问答服务暂时不可用。",
        data?.error?.code || "AI_REQUEST_FAILED",
      );
    }

    if (typeof data?.content !== "string" || data.content.trim().length === 0) {
      throw new AIChatRequestError("问答服务返回异常。", "INVALID_RESPONSE");
    }

    return data.content;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

/** SSE meta 事件负载。 */
export interface AIStreamMeta {
  requestId?: string;
  persona?: string;
  personaName?: string;
  mode?: "agent" | "chat" | "retrieval";
}

/** SSE tool 事件负载：Agent 调用了哪个知识工具。 */
export interface AIStreamToolEvent {
  name: string;
  label: string;
  argument?: string;
  ok?: boolean;
}

export interface AIStreamHandlers {
  onMeta?: (meta: AIStreamMeta) => void;
  onDelta?: (chunk: string, fullContent: string) => void;
  onTool?: (tool: AIStreamToolEvent) => void;
}

export interface AIStreamOptions extends AIChatRequestOptions {
  /** 总时长上限需覆盖服务端 60s 的流式预算。 */
  timeoutMs?: number;
}

function parseSseBlock(block: string): { event: string; data: string } | null {
  let event = "message";
  const dataLines: string[] = [];

  for (const rawLine of block.split("\n")) {
    const line = rawLine.replace(/\r$/, "");
    if (line.startsWith(":")) {
      continue;
    }
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }
  return { event, data: dataLines.join("\n") };
}

/**
 * 流式调用本机 AI 服务（SSE）。逐字回调 delta，Agent 工具调用通过 onTool 上报，
 * 最终返回完整回答文本。失败抛出 AIChatRequestError，调用方可降级到 requestAIChat。
 */
export async function streamAIChat(
  payload: AIPersonaChatRequest,
  {
    signal,
    timeoutMs = 65_000,
    onMeta,
    onDelta,
    onTool,
  }: AIStreamHandlers & AIStreamOptions = {},
): Promise<string> {
  const controller = new AbortController();
  let timedOut = false;
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener("abort", abortFromCaller, { once: true });
  if (signal?.aborted) controller.abort();
  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetch("/api/ai/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) {
        throw new AIChatRequestError("问答响应超时，请重新提问。", "AI_TIMEOUT");
      }
      if (signal?.aborted || (error instanceof DOMException && error.name === "AbortError")) {
        throw new AIChatRequestError("请求已取消。", "REQUEST_CANCELLED");
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        throw new AIChatRequestError("当前设备未连接网络。", "NETWORK_OFFLINE");
      }
      throw new AIChatRequestError("本地演示服务未启动或已断开。", "AI_LOCAL_SERVICE_UNAVAILABLE");
    }

    if (!response.ok) {
      let code = "AI_REQUEST_FAILED";
      let message = "问答服务暂时不可用。";
      try {
        const data = (await response.json()) as AIErrorResponse;
        code = data?.error?.code || code;
        message = data?.error?.message || message;
      } catch {
        // 保留默认错误信息
      }
      throw new AIChatRequestError(message, code);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/event-stream") || !response.body) {
      throw new AIChatRequestError("问答服务返回异常。", "INVALID_RESPONSE");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullContent = "";
    let finished = false;

    const handleBlock = (block: string) => {
      const parsed = parseSseBlock(block);
      if (!parsed) {
        return;
      }

      let data: Record<string, unknown>;
      try {
        data = JSON.parse(parsed.data) as Record<string, unknown>;
      } catch {
        return;
      }

      switch (parsed.event) {
        case "meta":
          onMeta?.(data as AIStreamMeta);
          break;
        case "delta": {
          const chunk = typeof data.content === "string" ? data.content : "";
          if (chunk) {
            fullContent += chunk;
            onDelta?.(chunk, fullContent);
          }
          break;
        }
        case "tool":
          onTool?.(data as unknown as AIStreamToolEvent);
          break;
        case "done":
          finished = true;
          break;
        case "error":
          throw new AIChatRequestError(
            typeof data.message === "string" ? data.message : "问答服务暂时不可用。",
            typeof data.code === "string" ? data.code : "AI_REQUEST_FAILED",
          );
        default:
          break;
      }
    };

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() ?? "";
        for (const block of blocks) {
          handleBlock(block);
        }
      }

      if (buffer.trim().length > 0) {
        handleBlock(buffer);
      }
    } catch (error) {
      if (timedOut) {
        throw new AIChatRequestError("问答响应超时，请重新提问。", "AI_TIMEOUT");
      }
      if (signal?.aborted || (error instanceof DOMException && error.name === "AbortError")) {
        throw new AIChatRequestError("请求已取消。", "REQUEST_CANCELLED");
      }
      throw error;
    }

    if (!finished && fullContent.trim().length === 0) {
      throw new AIChatRequestError("问答服务返回异常。", "INVALID_RESPONSE");
    }

    return fullContent;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}
