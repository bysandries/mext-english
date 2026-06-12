import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import type { SessionResults } from '../types/index.js';
import ScoreReport from '../components/ScoreReport.js';

export default function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [results, setResults] = useState<SessionResults | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.sessions
      .results(parseInt(sessionId!, 10))
      .then(setResults)
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return <p className="text-slate-400 animate-pulse">Loading results…</p>;
  if (!results) return <p className="text-red-400">Results not found.</p>;

  const bySection: Record<string, { total: number; correct: number }> = {};
  for (const a of results.answers) {
    const label = a.question.section.label;
    bySection[label] ??= { total: 0, correct: 0 };
    bySection[label].total++;
    if (a.isCorrect) bySection[label].correct++;
  }

  return (
    <div className="max-w-lg mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-center">Your Results</h1>
      <ScoreReport
        percentage={results.score ?? 0}
        bySection={bySection}
        onHome={() => navigate('/')}
      />
    </div>
  );
}
