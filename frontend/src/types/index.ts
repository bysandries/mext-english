export type SectionType =
  | 'VOCABULARY'
  | 'GRAMMAR'
  | 'ERROR_DETECTION'
  | 'CLOZE'
  | 'READING';

export interface Question {
  id: number;
  number: number;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string | null;
}

export interface Section {
  id: number;
  label: string;
  type: SectionType;
  passage: string | null;
  questions: Question[];
}

export interface Exam {
  id: number;
  year: number;
  studentType: string;
  sections: Section[];
}

export interface ExamSummary {
  id: number;
  year: number;
  studentType: string;
  sections: { id: number; label: string; type: SectionType }[];
}

export interface Session {
  id: number;
  examId: number;
  startedAt: string;
  endedAt: string | null;
  score: number | null;
}

export interface AnswerResult {
  questionId: number;
  selected: string;
  isCorrect: boolean;
  question: Question & { section: { label: string; type: SectionType } };
}

export interface SessionResults {
  id: number;
  score: number | null;
  answers: AnswerResult[];
}

export type UserAnswers = Record<number, string>; // questionId → "A"|"B"|"C"|"D"
