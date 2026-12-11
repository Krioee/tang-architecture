import { describe, expect, it } from "vitest";
import {
  LOCAL_STORAGE_KEYS,
  SESSION_STORAGE_KEYS,
  mergeStoredRecords,
  readStoredArray,
  readStoredStringIds,
  resetDemoState,
  writeStoredValue,
} from "@/lib/demoStorage";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe("演示存储", () => {
  it("读取旧版数组并过滤非法、重复元素", () => {
    const storage = new MemoryStorage();
    storage.setItem(LOCAL_STORAGE_KEYS.favorites, JSON.stringify(["minju", 3, "minju", ""]));
    expect(readStoredStringIds(storage, LOCAL_STORAGE_KEYS.favorites)).toEqual(["minju"]);
  });

  it("非法 JSON 与错误结构安全回落", () => {
    const storage = new MemoryStorage();
    storage.setItem("broken", "{not-json");
    expect(readStoredArray(storage, "broken", (value): value is string => typeof value === "string")).toBeNull();
    storage.setItem("broken", JSON.stringify({ version: 2, data: { id: "x" } }));
    expect(readStoredArray(storage, "broken", (value): value is string => typeof value === "string")).toBeNull();
    storage.setItem("broken", JSON.stringify({ version: 999, data: ["x"] }));
    expect(readStoredArray(storage, "broken", (value): value is string => typeof value === "string")).toBeNull();
  });

  it("按 ID 合并旧状态并补回缺失默认项", () => {
    const defaults = [{ id: "a", unlocked: false }, { id: "b", unlocked: false }];
    expect(mergeStoredRecords(defaults, [{ id: "b", unlocked: true }])).toEqual([
      { id: "a", unlocked: false },
      { id: "b", unlocked: true },
    ]);
  });

  it("写入带版本的数据并可再次读取", () => {
    const storage = new MemoryStorage();
    writeStoredValue(storage, "items", ["a"]);
    expect(readStoredStringIds(storage, "items")).toEqual(["a"]);
    expect(JSON.parse(storage.getItem("items") ?? "{}").version).toBe(2);
  });

  it("重置只清除本项目键", () => {
    const local = new MemoryStorage();
    const session = new MemoryStorage();
    local.setItem(LOCAL_STORAGE_KEYS.favorites, "[]");
    local.setItem("quiz_hint_shown_minju", "true");
    local.setItem("other_site", "keep");
    session.setItem("quiz_seen_minju", "true");
    session.setItem("minju-current-topic", "topic");
    session.setItem(SESSION_STORAGE_KEYS.demoMode, "1");
    session.setItem("other_session", "keep");

    resetDemoState(local, session);

    expect(local.getItem(LOCAL_STORAGE_KEYS.favorites)).toBeNull();
    expect(local.getItem("quiz_hint_shown_minju")).toBeNull();
    expect(local.getItem("other_site")).toBe("keep");
    expect(session.getItem("quiz_seen_minju")).toBeNull();
    expect(session.getItem("minju-current-topic")).toBeNull();
    expect(session.getItem(SESSION_STORAGE_KEYS.demoMode)).toBe("1");
    expect(session.getItem("other_session")).toBe("keep");
  });
});
