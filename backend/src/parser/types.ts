export type SectionType =
  | 'VOCABULARY'
  | 'GRAMMAR'
  | 'ERROR_DETECTION'
  | 'CLOZE'
  | 'READING';

export interface ParsedOption {
  A: string;
  B: string;
  C: string;
  D?: string;
}

export interface ParsedQuestion {
  number: number;
  text: string;
  options: ParsedOption;
}

export interface ParsedSection {
  label: string;
  type: SectionType;
  passage?: string;
  questions: ParsedQuestion[];
}

export interface ParsedExam {
  year: number;
  studentType: string;
  sections: ParsedSection[];
}

export interface AnswerKey {
  year: number;
  studentType: string;
  answers: Record<string, string>; // "I_1": "B", "III_5": "C", etc.
}
