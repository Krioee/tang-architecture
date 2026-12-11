export function scoreSubmittedAnswer(
  currentScore: number,
  selectedAnswer: number | undefined,
  correctAnswer: number,
): number {
  return currentScore + (selectedAnswer === correctAnswer ? 1 : 0);
}

export function getQuizAchievementId(
  score: number,
  totalQuestions: number,
): string | null {
  if (totalQuestions > 0 && score >= totalQuestions) return "quiz_expert";
  if (score === 4) return "quiz_advanced";
  if (score === 3) return "quiz_basic";
  if (score === 2) return "quiz_learner";
  if (score === 1) return "quiz_starter";
  return null;
}
