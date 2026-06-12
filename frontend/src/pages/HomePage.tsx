import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import type { ExamSummary } from '../types/index.js';

const TYPE_LABELS: Record<string, string> = {
  'research': 'Research Students',
  'college-of-technology': 'College of Technology',
  'specialized-training': 'Specialized Training College',
};

export default function HomePage() {
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.exams.list()
      .then(setExams)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const startTest = async (examId: number) => {
    const session = await api.sessions.create(examId);
    navigate(`/test/${examId}?session=${session.id}`);
  };

  if (loading) return <p className="text-slate-400 animate-pulse">Loading exams…</p>;
  if (error) return <p className="text-red-400">{error}</p>;
  if (exams.length === 0)
    return (
      <div className="text-slate-400 space-y-2">
        <p>No exams found in the database.</p>
        <p className="text-sm">Run <code className="bg-slate-800 px-1 rounded">npm run db:seed</code> inside the backend container to import the exam files.</p>
      </div>
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Choose an Exam</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {exams.map((exam) => (
          <div
            key={exam.id}
            className="rounded-xl border border-slate-700 bg-slate-900 p-5 flex flex-col gap-4"
          >
            <div>
              <p className="text-xl font-semibold">{exam.year}</p>
              <p className="text-sm text-slate-400">{TYPE_LABELS[exam.studentType] ?? exam.studentType}</p>
            </div>
            <div className="flex gap-2 flex-wrap text-xs text-slate-500">
              {exam.sections.map((s) => (
                <span key={s.id} className="bg-slate-800 px-2 py-0.5 rounded">
                  {s.label}
                </span>
              ))}
            </div>
            <button
              onClick={() => startTest(exam.id)}
              className="mt-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Start Test
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
