/**
 * Renders a Section III error-detection question.
 *
 * The question text is the full reconstructed paragraph.
 * We highlight each labeled segment (A/B/C/D) as a selectable chip.
 */

import type { Question } from '../types/index.js';

interface Props {
  question: Question;
  selected: string | undefined;
  onSelect: (questionId: number, option: string) => void;
  showAnswer?: boolean;
  correctAnswer?: string;
}

const LABELS = ['A', 'B', 'C', 'D'] as const;

function chipClass(
  key: string,
  selected: string | undefined,
  showAnswer?: boolean,
  correctAnswer?: string,
) {
  const isSelected = selected === key;
  const isCorrect = showAnswer && correctAnswer === key;
  const isWrong = showAnswer && isSelected && correctAnswer !== key;

  if (isCorrect) return 'border-emerald-500 bg-emerald-900/40 text-emerald-200';
  if (isWrong) return 'border-red-500 bg-red-900/40 text-red-200';
  if (isSelected) return 'border-indigo-500 bg-indigo-900/30 text-indigo-200';
  return 'border-slate-600 hover:border-slate-400 bg-slate-800/50';
}

export default function ErrorDetectionQuestion({
  question,
  selected,
  onSelect,
  showAnswer,
  correctAnswer,
}: Props) {
  // Split the stored paragraph back into labeled segments for display
  const segments = extractSegments(question.text);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        <span className="mr-2">{question.number}.</span>
        Identify the grammatically incorrect part:
      </p>
      <div className="leading-relaxed text-slate-200 bg-slate-800/40 rounded-lg p-4 space-y-1">
        {segments.map(({ label, text }) => (
          <span key={label} className="mr-1">
            <span className="text-xs font-bold text-slate-400 mr-1">[{label}]</span>
            {text}
          </span>
        ))}
      </div>
      <div className="flex gap-3">
        {LABELS.map((key) => (
          <button
            key={key}
            disabled={showAnswer}
            onClick={() => onSelect(question.id, key)}
            className={[
              'flex-1 rounded-lg border py-2 font-bold transition-colors',
              chipClass(key, selected, showAnswer, correctAnswer),
            ].join(' ')}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}

function extractSegments(text: string): { label: string; text: string }[] {
  const parts = text.split(/\b([A-D])\s+/);
  const result: { label: string; text: string }[] = [];
  for (let i = 1; i < parts.length - 1; i += 2) {
    result.push({ label: parts[i], text: parts[i + 1]?.trim() ?? '' });
  }
  return result;
}
