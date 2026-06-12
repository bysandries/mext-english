import {
  extractYear,
  extractStudentType,
  splitIntoSections,
} from './extractSections.js';
import { parseVocabularySection } from './parsers/vocabulary.js';
import { parseErrorDetectionSection } from './parsers/errorDetection.js';
import { parseClozeSection } from './parsers/clozeTest.js';
import { parseReadingSection } from './parsers/reading.js';
import { isCollegeFormat, parseCollegeExam } from './parsers/college.js';
import type { ParsedExam, ParsedSection, SectionType } from './types.js';

export { type ParsedExam, type ParsedSection } from './types.js';

export function parseExamText(text: string): ParsedExam {
  if (isCollegeFormat(text)) return parseCollegeExam(text);

  const year = extractYear(text);
  const studentType = extractStudentType(text);
  const rawSections = splitIntoSections(text);

  const sections: ParsedSection[] = [];

  for (const { label, raw } of rawSections) {
    const type = labelToType(label);

    if (type === 'VOCABULARY' || type === 'GRAMMAR') {
      sections.push({ label, type, questions: parseVocabularySection(raw) });
    } else if (type === 'ERROR_DETECTION') {
      sections.push({ label, type, questions: parseErrorDetectionSection(raw) });
    } else if (type === 'CLOZE') {
      const { passage, questions } = parseClozeSection(raw);
      sections.push({ label, type, passage, questions });
    } else if (type === 'READING') {
      const { passage, questions } = parseReadingSection(raw);
      sections.push({ label, type, passage, questions });
    }
  }

  return { year, studentType, sections };
}

function labelToType(label: string): SectionType {
  if (label === 'I') return 'VOCABULARY';
  if (label === 'II') return 'GRAMMAR';
  if (label === 'III') return 'ERROR_DETECTION';
  if (label === 'IV') return 'CLOZE';
  return 'READING';
}
