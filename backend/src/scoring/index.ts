import type { Answer, Question } from '../db/generated/index.js';

export interface ScoreResult {
  total: number;
  correct: number;
  percentage: number;
  bySection: Record<string, { total: number; correct: number }>;
}

export function scoreSession(
  answers: (Answer & { question: Question & { section: { label: string } } })[],
): ScoreResult {
  const bySection: Record<string, { total: number; correct: number }> = {};
  let correct = 0;

  for (const answer of answers) {
    const label = answer.question.section.label;
    bySection[label] ??= { total: 0, correct: 0 };
    bySection[label].total++;
    if (answer.isCorrect) {
      bySection[label].correct++;
      correct++;
    }
  }

  return {
    total: answers.length,
    correct,
    percentage: answers.length ? Math.round((correct / answers.length) * 100) : 0,
    bySection,
  };
}
