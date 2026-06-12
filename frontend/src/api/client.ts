import type { Exam, ExamSummary, Session, SessionResults } from '../types/index.js';

const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export const api = {
  exams: {
    list: () => get<ExamSummary[]>('/exams'),
    get: (id: number) => get<Exam>(`/exams/${id}`),
  },
  sessions: {
    create: (examId: number) => post<Session>('/sessions', { examId }),
    submit: (
      sessionId: number,
      answers: { questionId: number; selected: string }[],
    ) => post<{ session: Session; score: { percentage: number; bySection: Record<string, { total: number; correct: number }> } }>(`/sessions/${sessionId}/submit`, { answers }),
    results: (sessionId: number) => get<SessionResults>(`/sessions/${sessionId}/results`),
  },
};
