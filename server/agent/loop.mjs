/**
 * Agent 循环：以流式方式驱动「思考 → 调工具 → 观察 → 作答」。
 *
 * 两条路径（按上游对 function calling 的真实支持度自动选择，结果进程内缓存）：
 * - 原生路径：每轮带 tools 流式调用，模型输出 tool_calls 则执行工具、回传观察、
 *   继续下一轮（最多 AGENT_MAX_TOOL_ROUNDS 轮），正文增量实时推给前端；
 * - 提示词路径（上游不支持/翻译损坏时）：服务端先确定性执行「意图工具」
 *   （考校→get_quiz、荐诗→recommend_poems），把结果与预检索的馆藏参考资料
 *   一并注入人格 Prompt 后再流式作答——保证演示时输出永远干净。
 *
 * 全程无状态，会话上下文由前端维护（与 localStorage 持久化叙事一致）。
 */

import { AGENT_MAX_TOOL_ROUNDS, RETRIEVAL_REFERENCE_MAX_CHARS } from "../config.mjs";
import { streamCompletion, ToolsUnsupportedError } from "../lib/upstream.mjs";
import { getToolLabel } from "./tools.mjs";

const TOOL_INSTRUCTION = `你可以调用本馆资料工具。回答唐代建筑技术、诗文出处、白居易生平、物价、出题考校等问题时，应先调用对应工具核实资料再作答；寒暄与闲聊可直接回答。工具结果未覆盖的内容请坦诚说明，不要编造文献。`;

const PROMPT_MODE_INSTRUCTION = `请直接以乐天的口吻作答，不要输出 JSON、工具调用标记或任何代码片段。若下方参考资料中包含馆藏题目，请自然地把题目出给访客（先只给题干与选项，待访客作答后再公布答案与解析）。`;

const QUIZ_INTENT = /考.{0,4}(我|考)|出.{0,2}(题|道题)|来一题|提问|测验|答一题/;
const POEM_INTENT = /推荐.{0,8}诗|荐诗|推荐一首|有什么诗|适合.{0,6}的诗/;

function summarizeArguments(rawArguments) {
  if (!rawArguments) {
    return "";
  }
  try {
    const parsed = typeof rawArguments === "string" ? JSON.parse(rawArguments) : rawArguments;
    const values = Object.values(parsed ?? {});
    if (values.length === 0) {
      return "";
    }
    return values.map(String).join("、").slice(0, 40);
  } catch {
    return String(rawArguments).slice(0, 40);
  }
}

function lastUserMessage(messages) {
  return [...messages].reverse().find((message) => message.role === "user")?.content ?? "";
}

/** 预检索馆藏参考资料（建筑/诗词/年表/物价四类，各取最相关的 2 条）。 */
function buildReferenceBlock(knowledgeIndex, query) {
  const types = ["building", "poem", "journey", "price"];
  const collected = [];
  for (const type of types) {
    collected.push(...knowledgeIndex.search(query, { type, limit: 2 }));
  }
  if (collected.length === 0) {
    return "";
  }

  let block = "\n\n馆藏参考资料（作答时优先引用，未覆盖的内容请如实说明）:\n";
  for (const { type, payload } of collected) {
    if (type === "building") {
      block += `· ${payload.title}(${payload.type}·${payload.period}):${payload.description}\n`;
    } else if (type === "poem") {
      block += `· 《${payload.title}》:${payload.content.split("\n")[0]}…——${payload.background}\n`;
    } else if (type === "journey") {
      block += `· ${payload.age}(${payload.year}):${payload.event}——${payload.description}\n`;
    } else if (type === "price") {
      block += `· ${payload.period}·${payload.item}:${payload.price} ${payload.unit}\n`;
    }
  }

  if (block.length > RETRIEVAL_REFERENCE_MAX_CHARS) {
    block = block.slice(0, RETRIEVAL_REFERENCE_MAX_CHARS);
  }
  return block;
}

/**
 * 提示词路径的确定性意图工具：根据用户消息识别「考校/荐诗」意图，
 * 服务端直接执行对应工具并把结果并入参考资料。返回 { reference, toolEvents }。
 */
function collectIntentInjections(knowledgeIndex, userMessage) {
  let reference = "";
  const toolEvents = [];

  if (QUIZ_INTENT.test(userMessage)) {
    const question = knowledgeIndex.pickQuiz("");
    if (question) {
      // 只注入题干与选项：答案不出现在上下文中，避免小模型抢先公布。
      // 散文式格式 + 服务端默认重复惩罚，缓解小模型在结构化注入下的退化。
      reference += `\n\n馆藏题库为访客准备了一道题：「${question.question}」选项依次是 ${
        question.options.join(" / ")
      }。请用你自己的口吻把题目出给访客并邀请其作答，不要自己回答，不要公布或暗示答案。`;
      toolEvents.push({ type: "tool", name: "get_quiz", label: getToolLabel("get_quiz"), argument: "唐代建筑", ok: true });
    }
  }

  if (POEM_INTENT.test(userMessage)) {
    const results = knowledgeIndex.search(userMessage, { type: "poem", limit: 3 });
    if (results.length > 0) {
      reference += `\n\n荐诗候选（请结合访客心情推荐并说明理由）:\n${
        results.map(({ payload }) => `《${payload.title}》:${payload.content.split("\n")[0]}——${payload.background}`).join("\n")
      }`;
      toolEvents.push({ type: "tool", name: "recommend_poems", label: getToolLabel("recommend_poems"), argument: userMessage.slice(0, 20), ok: true });
    }
  }

  return { reference, toolEvents };
}

/**
 * 运行 Agent 流式会话。
 * @param {object} options
 * @param {(event: { type: string, [key: string]: unknown }) => void} options.emit 事件回调（delta/tool）
 * @param {() => Promise<boolean>} options.nativeToolProbe 异步探测上游是否支持原生 function calling（结果应被缓存）
 * @returns {Promise<{ mode: string, rounds: number, toolEvents: Array, finishReason: string | null }>}
 */
export async function runAgentStream({
  chatRequest,
  env,
  fetchImpl,
  signal,
  timeouts,
  toolRegistry,
  nativeToolProbe,
  emit,
  metrics,
  logger,
  requestId,
}) {
  const wantsAgent = chatRequest.mode === "agent" && Boolean(toolRegistry?.knowledgeAvailable);
  const toolEvents = [];
  let rounds = 0;
  let finishReason = null;
  let mode = wantsAgent ? "agent" : "chat";

  /** 单轮流式调用：把 delta 与上游延迟转发出去。 */
  async function streamOnce({ messages, tools, persona, requestOverrides }) {
    const streamRequest = {
      ...chatRequest,
      ...requestOverrides,
      messages,
      persona: persona ?? chatRequest.persona,
    };
    for await (const event of streamCompletion({
      chatRequest: streamRequest,
      env,
      fetchImpl,
      signal,
      timeouts,
      tools,
    })) {
      if (event.type === "delta") {
        emit({ type: "delta", content: event.content });
      } else if (event.type === "finish") {
        finishReason = event.finishReason;
        if (metrics && typeof event.elapsedMs === "number") {
          metrics.recordUpstreamLatency(event.elapsedMs);
        }
      }
    }
  }

  if (!wantsAgent) {
    await streamOnce({ messages: chatRequest.messages, tools: undefined });
    return { mode, rounds, toolEvents, finishReason };
  }

  let nativeTools = false;
  try {
    nativeTools = typeof nativeToolProbe === "function" ? await nativeToolProbe() : false;
  } catch {
    nativeTools = false;
  }

  const userMessage = lastUserMessage(chatRequest.messages);

  // ---------- 原生 function calling 路径 ----------
  if (nativeTools) {
    /** @type {Array<{role, content, tool_calls?, tool_call_id?}>} */
    const conversation = (() => {
      const reference = toolRegistry.knowledgeIndex
        ? buildReferenceBlock(toolRegistry.knowledgeIndex, userMessage)
        : "";
      return [
        {
          role: "system",
          content: `${chatRequest.persona.systemPrompt}\n\n${TOOL_INSTRUCTION}${reference}`,
        },
        ...chatRequest.messages,
      ];
    })();

    try {
      while (rounds < AGENT_MAX_TOOL_ROUNDS) {
        rounds += 1;

        /** @type {Array<{id,name,arguments}>} */
        let pendingToolCalls = [];
        for await (const event of streamCompletion({
          chatRequest: { ...chatRequest, messages: conversation },
          env,
          fetchImpl,
          signal,
          timeouts,
          tools: toolRegistry.specs,
        })) {
          if (event.type === "delta") {
            emit({ type: "delta", content: event.content });
          } else if (event.type === "tool_calls") {
            pendingToolCalls = event.toolCalls;
          } else if (event.type === "finish") {
            finishReason = event.finishReason;
            if (metrics && typeof event.elapsedMs === "number") {
              metrics.recordUpstreamLatency(event.elapsedMs);
            }
          }
        }

        if (pendingToolCalls.length === 0) {
          break;
        }

        // 记录助手发起的工具调用，逐个执行后把观察结果回传上游。
        conversation.push({
          role: "assistant",
          content: null,
          tool_calls: pendingToolCalls.map((call) => ({
            id: call.id,
            type: "function",
            function: { name: call.name, arguments: call.arguments || "{}" },
          })),
        });

        for (const call of pendingToolCalls) {
          const { ok, result } = await toolRegistry.execute(call.name, call.arguments);
          metrics?.recordToolCall(call.name);
          logger?.agent?.({ requestId, round: rounds, tool: call.name });

          const toolEvent = {
            type: "tool",
            name: call.name,
            label: getToolLabel(call.name),
            argument: summarizeArguments(call.arguments),
            ok,
          };
          toolEvents.push(toolEvent);
          emit(toolEvent);

          conversation.push({
            role: "tool",
            tool_call_id: call.id,
            content: result,
          });
        }
      }
    } catch (error) {
      if (error instanceof ToolsUnsupportedError) {
        // 上游明确拒绝 tools 参数：转入提示词路径完成本次作答。
        mode = "retrieval";
        metrics?.recordAgentFallback();
      } else {
        throw error;
      }
    }

    if (mode === "retrieval") {
      const reference = toolRegistry.knowledgeIndex
        ? buildReferenceBlock(toolRegistry.knowledgeIndex, userMessage)
        : "";
      const persona = reference
        ? { ...chatRequest.persona, systemPrompt: `${chatRequest.persona.systemPrompt}${reference}` }
        : chatRequest.persona;
      await streamOnce({ messages: chatRequest.messages, tools: undefined, persona });
    }

    return { mode, rounds, toolEvents, finishReason };
  }

  // ---------- 提示词路径（上游不支持原生工具时的确定性降级） ----------
  mode = "retrieval";
  metrics?.recordAgentFallback();

  let reference = toolRegistry.knowledgeIndex
    ? buildReferenceBlock(toolRegistry.knowledgeIndex, userMessage)
    : "";
  const intent = toolRegistry.knowledgeIndex
    ? collectIntentInjections(toolRegistry.knowledgeIndex, userMessage)
    : { reference: "", toolEvents: [] };
  reference += intent.reference;
  for (const toolEvent of intent.toolEvents) {
    toolEvents.push(toolEvent);
    emit(toolEvent);
    metrics?.recordToolCall(toolEvent.name);
    logger?.agent?.({ requestId, round: 1, tool: toolEvent.name });
  }

  const persona = {
    ...chatRequest.persona,
    systemPrompt: `${chatRequest.persona.systemPrompt}\n\n${PROMPT_MODE_INSTRUCTION}${reference}`,
  };
  await streamOnce({
    messages: chatRequest.messages,
    tools: undefined,
    persona,
    // 小模型在长提示下易复读退化：客户端未显式给惩罚时由服务端兜底。
    requestOverrides: {
      frequencyPenalty: chatRequest.frequencyPenalty ?? 0.5,
      presencePenalty: chatRequest.presencePenalty ?? 0.3,
    },
  });

  return { mode, rounds: 1, toolEvents, finishReason };
}
