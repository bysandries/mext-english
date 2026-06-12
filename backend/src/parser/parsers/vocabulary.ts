/**
 * Parser for Sections I and II — multiple-choice vocabulary / grammar fill-in.
 *
 * Source format (Markdown table, PDF-converted):
 *   | 1 | The driver ( ) started up... |
 *   |   | A cautiously  B inevitably  C notoriously  D recklessly |
 *
 * Quirks handled:
 *  - Question number duplicated at the start of the text cell
 *  - Option row may be on the same row as the question or the next
 *  - Trailing punctuation / underscores inside option text
 */

import type { ParsedQuestion } from '../types.js';

export function parseVocabularySection(raw: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];

  // Extract all table cells (content between |…|)
  const cells: string[] = [];
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const parts = trimmed.split('|').map((c) => c.trim()).filter(Boolean);
    cells.push(...parts);
  }

  let i = 0;
  while (i < cells.length) {
    const cell = cells[i];

    // A cell whose entire content is a small integer is a question-number cell
    const numMatch = cell.match(/^(\d{1,2})$/);
    if (!numMatch) { i++; continue; }

    const questionNumber = parseInt(numMatch[1], 10);
    if (questionNumber < 1 || questionNumber > 20) { i++; continue; }

    // Next non-empty cell is the question text (may start with the number again)
    i++;
    if (i >= cells.length) break;
    let questionText = cells[i].replace(/^\d+\s+/, '').trim();

    // The cell(s) after the question text contain the A/B/C/D options.
    // They may be split across one or two cells.
    i++;
    let optionRaw = '';
    while (i < cells.length && !isNewQuestion(cells[i])) {
      optionRaw += ' ' + cells[i];
      i++;
      // Stop as soon as we've collected all four options
      if (countOptions(optionRaw) >= 4) break;
    }

    const options = extractOptions(optionRaw.trim());
    if (!options) continue;

    questions.push({
      number: questionNumber,
      text: cleanText(questionText),
      options,
    });
  }

  return questions.sort((a, b) => a.number - b.number);
}

function isNewQuestion(cell: string): boolean {
  return /^\d{1,2}$/.test(cell.trim());
}

function countOptions(text: string): number {
  return (text.match(/\b[A-D]\s+\S/g) ?? []).length;
}

/**
 * Extracts A/B/C/D options from a string like:
 *   "A cautiously B inevitably C notoriously D recklessly"
 * or the two-column format:
 *   "A beyond repair  C off the top of your head  B in the pink  D under the weather"
 */
function extractOptions(
  raw: string,
): { A: string; B: string; C: string; D?: string } | null {
  // Split on the option letters acting as delimiters
  const segments = raw.split(/\b([A-D])\s+/).filter(Boolean);

  const map: Record<string, string> = {};
  for (let j = 0; j < segments.length - 1; j++) {
    const key = segments[j].trim();
    if (/^[A-D]$/.test(key)) {
      map[key] = segments[j + 1].trim().replace(/[_\.]+$/, '');
    }
  }

  if (!map['A'] || !map['B'] || !map['C']) return null;
  return { A: map['A'], B: map['B'], C: map['C'], D: map['D'] };
}

function cleanText(text: string): string {
  return text
    .replace(/\s{2,}/g, ' ')
    .replace(/_+/g, '___')
    .trim();
}
