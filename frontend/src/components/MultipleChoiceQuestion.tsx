import type { Question } from '../types/index.js';

interface Props {
  question: Question;
  selected: string | undefined;
  onSelect: (questionId: number, option: string) => void;
  showAnswer?: boolean;
  correctAnswer?: string;
}

const OPTS = ['A', 'B', 'C', 'D'] as const;

export default function MultipleChoiceQuestion({
  question,
  selected,
  onSelect,
  showAnswer,
  correctAnswer,
}: Props) {
  const optionText = (key: string) =>
    key === 'A' ? question.optionA
    : key === 'B' ? question.optionB
    : key === 'C' ? question.optionC
    : question.optionD ?? '';

  return (
    <div className="space-y-3">
      <p className="font-medium leading-relaxed">
        <span className="text-slate-500 mr-2">{question.number}.</span>
        {question.text}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {OPTS.filter((k) => optionText(k)).map((key) => {
          const text = optionText(key);
          const isSelected = selected === key;
          const isCorrect = showAnswer && correctAnswer === key;
          const isWrong = showAnswer && isSelected && correctAnswer !== key;

          return (
            <button
              key={key}
              disabled={showAnswer}
              onClick={() => onSelect(question.id, key)}
              className={[
                'flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                isCorrect
                  ? 'border-emerald-500 bg-emerald-900/30 text-emerald-200'
                  : isWrong
                  ? 'border-red-500 bg-red-900/30 text-red-200'
                  : isSelected
                  ? 'border-indigo-500 bg-indigo-900/30 text-indigo-200'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-500',
              ].join(' ')}
            >
              <span className="font-bold shrink-0 text-slate-400">{key}</span>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
