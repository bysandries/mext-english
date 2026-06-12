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
  /** Optional display name override (used by the college-format exams). */
  name?: string;
  passage?: string;
  questions: ParsedQuestion[];
}

export interface ParsedExam {
  year: number;
  studentType: string;
  sections: ParsedSection[];
}
