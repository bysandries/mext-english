export type SectionType =
  | 'VOCABULARY'
  | 'GRAMMAR'
  | 'ERROR_DETECTION'
  | 'CLOZE'
  | 'READING';

export interface StaticQuestion {
  id: string;        // "I_1", "II_5", etc.
  number: number;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string | null;
}

export interface StaticSection {
  label: string;
  type: SectionType;
  name?: string | null;
  passage: string | null;
  questions: StaticQuestion[];
}

export interface StaticExam {
  examId: string;    // "2014-research"
  year: number;
  studentType: string;
  sections: StaticSection[];
}

export type AnswerKey = Record<string, string>; // "I_1" → "B"

export type UserAnswers = Record<string, string>; // questionId → "A"|"B"|"C"|"D"

export interface SectionScore {
  total: number;
  correct: number;
}

export interface StoredResult {
  examId: string;
  year: number;
  studentType: string;
  score: number;
  bySection: Record<string, SectionScore>;
  answers: StoredAnswer[];
}

export interface StoredAnswer {
  questionId: string;
  sectionLabel: string;
  sectionType: SectionType;
  selected: string;
  correct: string | null;
  isCorrect: boolean;
}
