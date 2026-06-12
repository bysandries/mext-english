import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import type { Exam, UserAnswers } from '../types/index.js';
import Timer from '../components/Timer.js';
import MultipleChoiceQuestion from '../components/MultipleChoiceQuestion.js';
import ErrorDetectionQuestion from '../components/ErrorDetectionQuestion.js';
import ClozeQuestion from '../components/ClozeQuestion.js';

const EXAM_DURATION = 60; // minutes

export default function TestPage() {
  const { examId } = useParams<{ examId: string }>();
  const [searchParams] = useSearchParams();
  const sessionId = parseInt(searchParams.get('session') ?? '0', 10);
  const navigate = useNavigate();

  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  useEffect(() => {
    api.exams.get(parseInt(examId!, 10))
      .then(setExam)
      .finally(() => setLoading(false));
  }, [examId]);

  const handleSelect = useCallback((questionId: number, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  }, []);

  const handleSubmit = async () => {
    if (!exam || submitting) return;
    setSubmitting(true);

    const payload = Object.entries(answers).map(([qId, selected]) => ({
      questionId: parseInt(qId, 10),
      selected,
    }));

    try {
      await api.sessions.submit(sessionId, payload);
      navigate(`/results/${sessionId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-slate-400 animate-pulse">Loading exam…</p>;
  if (!exam) return <p className="text-red-400">Exam not found.</p>;

  const section = exam.sections[activeSectionIdx];
  if (!section) return null;

  const totalQuestions = exam.sections.reduce((n, s) => n + s.questions.length, 0);
  const answered = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{exam.year} MEXT English</h1>
          <p className="text-sm text-slate-400">{answered}/{totalQuestions} answered</p>
        </div>
        <Timer durationMinutes={EXAM_DURATION} onExpire={handleSubmit} />
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {exam.sections.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setActiveSectionIdx(i)}
            className={[
              'px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              i === activeSectionIdx
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Section content */}
      <div className="space-y-8">
        {section.type === 'CLOZE' ? (
          <ClozeQuestion
            section={section}
            answers={answers}
            onSelect={handleSelect}
          />
        ) : (
          <>
            {section.passage && (
              <div className="bg-slate-800/40 rounded-xl p-5 leading-relaxed text-slate-200 whitespace-pre-wrap">
                {section.passage}
              </div>
            )}
            {section.questions.map((q) =>
              section.type === 'ERROR_DETECTION' ? (
                <ErrorDetectionQuestion
                  key={q.id}
                  question={q}
                  selected={answers[q.id]}
                  onSelect={handleSelect}
                />
              ) : (
                <MultipleChoiceQuestion
                  key={q.id}
                  question={q}
                  selected={answers[q.id]}
                  onSelect={handleSelect}
                />
              ),
            )}
          </>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4 border-t border-slate-800">
        <button
          disabled={activeSectionIdx === 0}
          onClick={() => setActiveSectionIdx((i) => i - 1)}
          className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 disabled:opacity-30 hover:border-slate-500 transition-colors"
        >
          ← Previous
        </button>

        {activeSectionIdx < exam.sections.length - 1 ? (
          <button
            onClick={() => setActiveSectionIdx((i) => i + 1)}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Test'}
          </button>
        )}
      </div>
    </div>
  );
}
