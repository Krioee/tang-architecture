import { describe, expect, it } from "vitest";
import { getQuizAchievementId, scoreSubmittedAnswer } from "@/lib/quizScoring";

describe("综合问答计分", () => {
  it("正确答案只增加一次", () => {
    expect(scoreSubmittedAnswer(4, 1, 1)).toBe(5);
  });

  it("错误答案不增加分数", () => {
    expect(scoreSubmittedAnswer(4, 0, 1)).toBe(4);
  });

  it("满分映射到最高成就", () => {
    expect(getQuizAchievementId(5, 5)).toBe("quiz_expert");
    expect(getQuizAchievementId(4, 5)).toBe("quiz_advanced");
    expect(getQuizAchievementId(0, 5)).toBeNull();
  });
});
