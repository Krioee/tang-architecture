import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AIChatRequestError, requestAIChat, streamAIChat } from "@/lib/aiClient";
import { useAIChat } from "@/hooks/useAIChat";

const payload = { messages: [{ role: "user" as const, content: "什么是斗拱？" }] };

afterEach(() => vi.unstubAllGlobals());

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function sseResponse(text: string) {
  return new Response(text, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

describe("AI 客户端", () => {
  it("返回真实服务内容", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ content: "斗拱用于承托屋檐。" })));
    await expect(requestAIChat(payload)).resolves.toBe("斗拱用于承托屋檐。");
  });

  it.each([
    [503, "AI_NOT_CONFIGURED"],
    [504, "UPSTREAM_TIMEOUT"],
  ])("保留 %s 错误分类", async (status, code) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ error: { code, message: "失败" } }, status)));
    await expect(requestAIChat(payload)).rejects.toMatchObject({ code });
  });

  it("区分本地服务断开", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));
    await expect(requestAIChat(payload)).rejects.toMatchObject({ code: "AI_LOCAL_SERVICE_UNAVAILABLE" });
  });

  it("支持主动取消", async () => {
    vi.stubGlobal("fetch", vi.fn((_url, options: RequestInit) => new Promise((_resolve, reject) => {
      options.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    })));
    const controller = new AbortController();
    const request = requestAIChat(payload, { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toEqual(expect.objectContaining<Partial<AIChatRequestError>>({ code: "REQUEST_CANCELLED" }));
  });

  it("流式客户端逐字解析 SSE 并上报工具轨迹", async () => {
    const sseText = [
      ":connected",
      "",
      "event: meta",
      `data: ${JSON.stringify({ requestId: "r1", persona: "minju", mode: "agent" })}`,
      "",
      "event: tool",
      `data: ${JSON.stringify({ name: "search_buildings", label: "查阅建筑志", argument: "斗拱", ok: true })}`,
      "",
      "event: delta",
      `data: ${JSON.stringify({ content: "斗拱" })}`,
      "",
      "event: delta",
      `data: ${JSON.stringify({ content: "用于承重。" })}`,
      "",
      "event: done",
      `data: ${JSON.stringify({ mode: "agent", rounds: 1 })}`,
      "",
    ].join("\n");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(sseResponse(sseText)));

    const onMeta = vi.fn();
    const onDelta = vi.fn();
    const onTool = vi.fn();
    const content = await streamAIChat(payload, { onMeta, onDelta, onTool });

    expect(content).toBe("斗拱用于承重。");
    expect(onMeta).toHaveBeenCalledWith(expect.objectContaining({ mode: "agent" }));
    expect(onTool).toHaveBeenCalledWith(expect.objectContaining({ label: "查阅建筑志" }));
    expect(onDelta.mock.calls.map(([, full]) => full)).toEqual(["斗拱", "斗拱用于承重。"]);
  });

  it("流式端点的 SSE 错误事件转换为请求异常", async () => {
    const sseText = [
      "event: error",
      `data: ${JSON.stringify({ code: "RATE_LIMITED", message: "提问太频繁，请稍候再试。" })}`,
      "",
    ].join("\n");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(sseResponse(sseText)));

    await expect(streamAIChat(payload)).rejects.toMatchObject({ code: "RATE_LIMITED" });
  });

  it("重试沿用原问题且不重复追加用户消息", async () => {
    // 流式端点始终不可用（模拟旧服务端），对话走非流式：首次 502，重试成功。
    let chatCalls = 0;
    const fetchMock = vi.fn((url: unknown) => {
      if (String(url).includes("/api/ai/chat/stream")) {
        return Promise.resolve(jsonResponse({ error: { code: "UPSTREAM_REQUEST_FAILED", message: "失败" } }, 502));
      }
      chatCalls += 1;
      if (chatCalls === 1) {
        return Promise.resolve(jsonResponse({ error: { code: "UPSTREAM_REQUEST_FAILED", message: "失败" } }, 502));
      }
      return Promise.resolve(jsonResponse({ content: "重试成功" }));
    });
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useAIChat());

    await act(() => result.current.sendMessage("原问题"));
    await waitFor(() => expect(result.current.error?.question).toBe("原问题"));
    await act(() => result.current.retryLastMessage());
    await waitFor(() => expect(result.current.messages.at(-1)?.content).toBe("重试成功"));

    expect(result.current.messages.filter((message) => message.role === "user")).toHaveLength(1);
    expect(chatCalls).toBe(2);
  });
});
