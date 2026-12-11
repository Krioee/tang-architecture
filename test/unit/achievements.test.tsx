import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useQuizAchievements } from "@/hooks/useQuizAchievements";
import { createListenerRegistry } from "@/lib/listenerRegistry";

vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { info: vi.fn() }) }));

beforeEach(() => localStorage.clear());

describe("成就去重与监听清理", () => {
  it("已解锁问答成就不重复返回动画对象", async () => {
    const { result } = renderHook(() => useQuizAchievements());
    let first: ReturnType<typeof result.current.checkAndUnlockAchievement>;
    act(() => {
      first = result.current.checkAndUnlockAchievement(5, 5);
    });
    expect(first?.id).toBe("quiz_expert");
    await waitFor(() => expect(result.current.achievements.find((item) => item.id === "quiz_expert")?.unlocked).toBe(true));

    let second: ReturnType<typeof result.current.checkAndUnlockAchievement>;
    act(() => {
      second = result.current.checkAndUnlockAchievement(5, 5);
    });
    expect(second).toBeNull();
  });

  it("监听注销后不再接收事件", () => {
    const registry = createListenerRegistry<string>();
    const listener = vi.fn();
    const unsubscribe = registry.subscribe(listener);
    registry.emit("first");
    unsubscribe();
    registry.emit("second");

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith("first");
    expect(registry.size).toBe(0);
  });
});
