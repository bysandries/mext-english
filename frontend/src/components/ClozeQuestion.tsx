import type { Question, Section } from '../types/index.js';
import MultipleChoiceQuestion from './MultipleChoiceQuestion.js';

interface Props {
  section: Section;
  answers: Record<number, string>;
  onSelect: (questionId: number, option: string) => void;
  showAnswers?: boolean;
  correctAnswers?: Record<number, string>;
}

export default function ClozeQuestion({
  section,
  answers,
  onSelect,
  showAnswers,
  correctAnswers,
}: Props) {
  // Build a map number → option text so we can render the passage with fill-ins
  const filledPassage = fillPassage(section.passage ?? '', section.questions, answers);

  return (
    <div className="space-y-6">
      <div
        className="bg-slate-800/40 rounded-xl p-5 leading-relaxed text-slate-200 whitespace-pre-wrap"
        dangerouslySetInnerHTML={{ __html: filledPassage }}
      />
      <div className="space-y-6">
        {section.questions.map((q) => (
          <MultipleChoiceQuestion
            key={q.id}
            question={q}
            selected={answers[q.id]}
            onSelect={onSelect}
            showAnswer={showAnswers}
            correctAnswer={correctAnswers?.[q.id]}
          />
        ))}
      </div>
    </div>
  );
}

function fillPassage(
  passage: string,
  questions: Question[],
  answers: Record<number, string>,
): string {
  let result = passage;
  for (const q of questions) {
    const selected = answers[q.id];
    const fill = selected
      ? `<strong class="text-indigo-300 underline underline-offset-4">${optionText(q, selected)}</strong>`
      : `<span class="text-slate-500">(${q.number})</span>`;
    result = result.replace(new RegExp(`\\(\\s*${q.number}\\s*\\)`, 'g'), fill);
  }
  return result;
}

function optionText(q: Question, key: string): string {
  if (key === 'A') return q.optionA;
  if (key === 'B') return q.optionB;
  if (key === 'C') return q.optionC;
  return q.optionD ?? '';
}
