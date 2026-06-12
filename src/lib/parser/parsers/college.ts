/**
 * Parser for the College of Technology / Specialized Training exams.
 *
 * These exams have a different shape from the Research exams:
 *   - Two 15-question multiple-choice sections (I, II)
 *   - Two word-bank cloze sections (IIIa, IIIb): a passage with [A]–[J]
 *     blanks plus a shared word list — shown read-only
 *   - Two reading sections (IV, V) with 5 multiple-choice questions each
 *   - A True/False section (VI) with 10 statements
 *
 * To reuse the existing A–D multiple-choice UI, the source markdown is
 * authored with A/B/C/D option labels (see Examples/2019 - College … .md).
 * Word-bank cloze sections become read-only READING passages; True/False
 * statements become two-option (True/False) questions.
 */

import type { ParsedExam, ParsedSection, ParsedQuestion } from '../types.js';
import { extractYear, extractStudentType } from '../extractSections.js';
import { parseVocabularySection } from './vocabulary.js';
import { parseReadingSection } from './reading.js';

/** Distinguishes the college-format exams from the research-format ones. */
export function isCollegeFormat(text: string): boolean {
  return /Select the word or phrase that best completes each sentence/i.test(text);
}

type RawSection = { label: string; raw: string };

const HEADER_RE = /^(I{1,3}[ab]?|IV|VI?|V)\s+(Select|Read)\b.*$/gim;

export function parseCollegeExam(text: string): ParsedExam {
  const year = extractYear(text);
  const studentType = extractStudentType(text);

  const sections = splitCollege(text)
    .map(buildSection)
    .filter((s): s is ParsedSection => s !== null);

  return { year, studentType, sections };
}

function splitCollege(text: string): RawSection[] {
  const matches = [...text.matchAll(HEADER_RE)];
  const out: RawSection[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index ?? 0;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? text.length) : text.length;
    out.push({ label: matches[i][1], raw: text.slice(start, end) });
  }
  return out;
}

function buildSection({ label, raw }: RawSection): ParsedSection | null {
  const body = stripHeader(raw);

  switch (label) {
    case 'I':
      return { label, type: 'VOCABULARY', questions: parseVocabularySection(raw) };
    case 'II':
      return { label, type: 'GRAMMAR', questions: parseVocabularySection(raw) };

    case 'IIIa':
      return { label, type: 'READING', name: 'Word Bank — Quotes', passage: body, questions: [] };
    case 'IIIb':
      return { label, type: 'READING', name: 'Word Bank — Passage', passage: body, questions: [] };

    case 'IV': {
      const { passage, questions } = parseReadingSection(raw);
      return { label, type: 'READING', name: 'Reading I', passage, questions };
    }
    case 'V': {
      const { passage, questions } = parseReadingSection(raw);
      return { label, type: 'READING', name: 'Reading II', passage, questions };
    }
    case 'VI': {
      const { passage, table } = splitPassageTable(body);
      return { label, type: 'READING', name: 'True / False', passage, questions: parseTrueFalse(table) };
    }
    default:
      return null;
  }
}

/** Remove the section's header line, keep the rest. */
function stripHeader(raw: string): string {
  return raw.replace(/^.*\n/, '').trim();
}

/** Split a reading section body into the passage and its question table. */
function splitPassageTable(body: string): { passage: string; table: string } {
  const tableStart = body.search(/^\|\s*1\s*\|/m);
  if (tableStart < 0) return { passage: body.trim(), table: '' };
  return {
    passage: body.slice(0, tableStart).trim(),
    table: body.slice(tableStart),
  };
}

/** Parse a True/False table: each "| N | statement |" becomes a 2-option question. */
function parseTrueFalse(table: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];
  for (const line of table.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = trimmed.split('|').map((c) => c.trim()).filter(Boolean);
    const numMatch = cells[0]?.match(/^(\d{1,2})$/);
    if (numMatch && cells[1]) {
      questions.push({
        number: parseInt(numMatch[1], 10),
        text: cells[1],
        // C is empty so only the True/False buttons render (QuestionBlock
        // filters out options with no text).
        options: { A: 'True', B: 'False', C: '' },
      });
    }
  }
  return questions.sort((a, b) => a.number - b.number);
}
