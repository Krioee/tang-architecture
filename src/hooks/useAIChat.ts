import { useState, useCallback, useEffect, useRef } from "react";
import {
  AIChatRequestError,
  requestAIChat,
  streamAIChat,
  type AIPersonaId,
  type AIStreamToolEvent,
  type AIChatMessage,
} from "@/lib/aiClient";
import { describeAIChatError, type AIChatErrorState } from "@/lib/aiErrorDisplay";

export type ChatMessage = AIChatMessage;

/** Agent 工具调用轨迹（如「查阅建筑志：斗拱」），用于对话中的过程可视化。 */
export interface AgentTrace {
  label: string;
  argument?: string;
  at: number;
}

export interface UseAIChatOptions {
  /** 服务端人格 id；不传时使用默认讲解员。 */
  persona?: AIPersonaId;
}

export function useAIChat(options: UseAIChatOptions = {}) {
  const persona = options.persona;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [agentTrace, setAgentTrace] = useState<AgentTrace | null>(null);
  const [error, setError] = useState<AIChatErrorState | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const requestControllerRef = useRef<AbortController | null>(null);
  const slowTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const cancelRequest = useCallback(() => {
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    if (slowTimerRef.current !== null) {
      window.clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => {
    mountedRef.current = false;
    cancelRequest();
  }, [cancelRequest]);

  const appendAssistantDelta = useCallback((chunk: string, fullContent: string) => {
    if (!mountedRef.current) {
      return;
    }
    setMessages((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last && last.role === "assistant") {
        next[next.length - 1] = { role: "assistant", content: fullContent };
      } else {
        next.push({ role: "assistant", content: fullContent });
      }
      messagesRef.current = next;
      return next;
    });
    void chunk;
  }, []);

  const handleToolEvent = useCallback((tool: AIStreamToolEvent) => {
    if (!mountedRef.current) {
      return;
    }
    setAgentTrace({ label: tool.label || tool.name, argument: tool.argument, at: Date.now() });
  }, []);

  const executeRequest = useCallback(async (content: string, appendUserMessage: boolean) => {
    cancelRequest();
    const controller = new AbortController();
    requestControllerRef.current = controller;
    const userMessage: ChatMessage = { role: "user", content };
    const history = appendUserMessage
      ? [...messagesRef.current, userMessage]
      : messagesRef.current;

    if (appendUserMessage) {
      messagesRef.current = history;
      setMessages(history);
    }
    setIsLoading(true);
    setIsSlow(false);
    setAgentTrace(null);
    setError(null);
    slowTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setIsSlow(true);
    }, 8_000);

    const finish = () => {
      if (slowTimerRef.current !== null) {
        window.clearTimeout(slowTimerRef.current);
        slowTimerRef.current = null;
      }
      if (mountedRef.current && requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setIsLoading(false);
        setIsSlow(false);
        setAgentTrace(null);
      }
    };

    try {
      // 首选 SSE 流式（服务端 Agent 可调用知识库工具）；
      // 未收到任何增量就失败时降级为非流式，保证旧服务端/弱网环境可用。
      try {
        const streamed = await streamAIChat(
          {
            persona,
            mode: "agent",
            messages: history.slice(-6),
            temperature: 0.7,
            maxTokens: 500,
          },
          {
            signal: controller.signal,
            onDelta: appendAssistantDelta,
            onTool: handleToolEvent,
          },
        );
        if (mountedRef.current && requestControllerRef.current === controller && streamed.trim().length > 0) {
          // 与流式增量做最终一致性同步（防止个别增量丢失）。
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === "assistant" && last.content === streamed) {
              return prev;
            }
            if (last && last.role === "assistant") {
              next[next.length - 1] = { role: "assistant", content: streamed };
            } else {
              next.push({ role: "assistant", content: streamed });
            }
            messagesRef.current = next;
            return next;
          });
        }
        return;
      } catch (streamError) {
        if (streamError instanceof AIChatRequestError && streamError.code === "REQUEST_CANCELLED") {
          throw streamError;
        }
        if (!(streamError instanceof AIChatRequestError)) {
          throw streamError;
        }
        // 仅当尚未输出任何增量时才值得降级重试。
        const lastMessage = messagesRef.current[messagesRef.current.length - 1];
        const streamedSomething = Boolean(lastMessage && lastMessage.role === "assistant" && lastMessage.content.length > 0);
        if (streamedSomething) {
          throw streamError;
        }
      }

      const assistantContent = await requestAIChat(
        {
          persona,
          messages: history.slice(-6),
          temperature: 0.7,
          maxTokens: 500,
        },
        { signal: controller.signal },
      );
      if (mountedRef.current && requestControllerRef.current === controller) {
        const assistantMessage: ChatMessage = { role: "assistant", content: assistantContent };
        setMessages((prev) => {
          const next = [...prev, assistantMessage];
          messagesRef.current = next;
          return next;
        });
      }
    } catch (requestError) {
      if (
        mountedRef.current &&
        requestControllerRef.current === controller &&
        !(requestError instanceof AIChatRequestError && requestError.code === "REQUEST_CANCELLED")
      ) {
        setError(describeAIChatError(requestError, content));
      }
    } finally {
      finish();
    }
  }, [appendAssistantDelta, cancelRequest, handleToolEvent, persona]);

  const sendMessage = useCallback((content: string) => executeRequest(content, true), [executeRequest]);
  const retryLastMessage = useCallback(() => {
    if (error) return executeRequest(error.question, false);
    return Promise.resolve();
  }, [error, executeRequest]);

  const clearMessages = useCallback(() => {
    cancelRequest();
    messagesRef.current = [];
    setMessages([]);
    setError(null);
    setIsLoading(false);
    setIsSlow(false);
    setAgentTrace(null);
  }, [cancelRequest]);

  return {
    messages,
    isLoading,
    isSlow,
    agentTrace,
    error,
    sendMessage,
    retryLastMessage,
    cancelRequest,
    clearMessages,
  };
}
