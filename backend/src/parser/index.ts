import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import {
  extractYear,
  extractStudentType,
  splitIntoSections,
} from './extractSections.js';
import { parseVocabularySection } from './parsers/vocabulary.js';
import { parseErrorDetectionSection } from './parsers/errorDetection.js';
import { parseClozeSection } from './parsers/clozeTest.js';
import { parseReadingSection } from './parsers/reading.js';
import type { ParsedExam, ParsedSection, SectionType } from './types.js';

export { type ParsedExam, type ParsedSection } from './types.js';

export async function parseExamFile(filePath: string): Promise<ParsedExam> {
  const text = await readFile(filePath, 'utf-8');
  return parseExamText(text);
}

export function parseExamText(text: string): ParsedExam {
  const year = extractYear(text);
  const studentType = extractStudentType(text);
  const rawSections = splitIntoSections(text);

  const sections: ParsedSection[] = [];

  for (const { label, raw } of rawSections) {
    const type = labelToType(label);

    if (type === 'VOCABULARY' || type === 'GRAMMAR') {
      sections.push({
        label,
        type,
        questions: parseVocabularySection(raw),
      });
    } else if (type === 'ERROR_DETECTION') {
      sections.push({
        label,
        type,
        questions: parseErrorDetectionSection(raw),
      });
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
  return 'READING'; // V_1, V_2
}

export async function parseAllExams(examsDir: string): Promise<ParsedExam[]> {
  const files = await readdir(examsDir);
  const mdFiles = files.filter((f) => extname(f) === '.md');

  const results = await Promise.allSettled(
    mdFiles.map((f) => parseExamFile(join(examsDir, f))),
  );

  const exams: ParsedExam[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      exams.push(result.value);
    } else {
      console.error('[parser] failed to parse file:', result.reason);
    }
  }

  return exams;
}
