export const CHALLENGE_POINTS_PER_CORRECT_ANSWER = 100;
export const CHALLENGE_PERFECT_SCORE_BONUS = 100;
export const CHALLENGE_MAX_TIME_BONUS_RATE = 0.2;

export function calculateChallengePoints({
  correctAnswers,
  totalQuestions,
  remainingSeconds,
  durationSeconds,
}: {
  correctAnswers: number;
  totalQuestions: number;
  remainingSeconds: number;
  durationSeconds: number;
}) {
  const basePoints = correctAnswers * CHALLENGE_POINTS_PER_CORRECT_ANSWER;
  const accuracyBonus =
    totalQuestions > 0 && correctAnswers === totalQuestions
      ? CHALLENGE_PERFECT_SCORE_BONUS
      : 0;
  const normalizedRemainingSeconds = Math.max(
    0,
    Math.min(durationSeconds, remainingSeconds)
  );
  const timeBonus =
    durationSeconds > 0
      ? Math.floor(
          basePoints *
            CHALLENGE_MAX_TIME_BONUS_RATE *
            (normalizedRemainingSeconds / durationSeconds)
        )
      : 0;

  return {
    basePoints,
    accuracyBonus,
    timeBonus,
    totalPoints: basePoints + accuracyBonus + timeBonus,
  };
}
