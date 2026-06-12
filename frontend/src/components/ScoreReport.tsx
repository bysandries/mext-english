interface SectionScore { total: number; correct: number }

interface Props {
  percentage: number;
  bySection: Record<string, SectionScore>;
  onRetry?: () => void;
  onHome?: () => void;
}

const SECTION_NAMES: Record<string, string> = {
  I: 'Section I — Vocabulary',
  II: 'Section II — Grammar',
  III: 'Section III — Error Detection',
  IV: 'Section IV — Cloze',
  V_1: 'Section V Part I — Reading',
  V_2: 'Section V Part II — Reading',
};

function grade(pct: number): { label: string; color: string } {
  if (pct >= 90) return { label: 'Excellent', color: 'text-emerald-400' };
  if (pct >= 70) return { label: 'Good', color: 'text-indigo-400' };
  if (pct >= 50) return { label: 'Fair', color: 'text-amber-400' };
  return { label: 'Needs Work', color: 'text-red-400' };
}

export default function ScoreReport({ percentage, bySection, onRetry, onHome }: Props) {
  const { label, color } = grade(percentage);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <p className="text-6xl font-bold tabular-nums">{percentage}%</p>
        <p className={`text-xl font-semibold ${color}`}>{label}</p>
      </div>

      <div className="space-y-3">
        {Object.entries(bySection).map(([label, { total, correct }]) => {
          const pct = total ? Math.round((correct / total) * 100) : 0;
          return (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">{SECTION_NAMES[label] ?? label}</span>
                <span className="tabular-nums text-slate-400">{correct}/{total}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 pt-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg transition-colors"
          >
            Try Again
          </button>
        )}
        {onHome && (
          <button
            onClick={onHome}
            className="flex-1 border border-slate-600 hover:border-slate-400 text-slate-300 font-medium py-2 rounded-lg transition-colors"
          >
            All Exams
          </button>
        )}
      </div>
    </div>
  );
}
