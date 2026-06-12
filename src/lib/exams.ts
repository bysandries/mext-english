import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseExamText } from './parser/index.js';
import type { StaticExam, AnswerKey } from '../types/index.js';

export interface ExamEntry {
  exam: StaticExam;
  answerKey: AnswerKey | null;
}

export function loadAllExams(): ExamEntry[] {
  const examsDir = join(process.cwd(), 'Examples');
  const keysDir  = join(process.cwd(), 'answer-keys');
  const files = readdirSync(examsDir).filter((f) => f.endsWith('.md')).sort();

  return files.map((file) => {
    const text   = readFileSync(join(examsDir, file), 'utf-8');
    const parsed = parseExamText(text);
    const examId = `${parsed.year}-${parsed.studentType}`;

    let answerKey: AnswerKey | null = null;
    for (const name of [`${examId}.json`, `${examId}.example.json`]) {
      const p = join(keysDir, name);
      if (existsSync(p)) {
        answerKey = JSON.parse(readFileSync(p, 'utf-8')).answers ?? null;
        break;
      }
    }

    const exam: StaticExam = {
      examId,
      year: parsed.year,
      studentType: parsed.studentType,
      sections: parsed.sections.map((s) => ({
        label: s.label,
        type: s.type,
        name: s.name ?? null,
        passage: s.passage ?? null,
        questions: s.questions.map((q) => ({
          id: `${s.label}_${q.number}`,
          number: q.number,
          text: q.text,
          optionA: q.options.A,
          optionB: q.options.B,
          optionC: q.options.C,
          optionD: q.options.D ?? null,
        })),
      })),
    };

    return { exam, answerKey };
  });
}

export function getStaticExamPaths() {
  return loadAllExams().map(({ exam, answerKey }) => ({
    params: { examId: exam.examId },
    props:  { exam, answerKey },
  }));
}
