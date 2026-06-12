/**
 * Parser for Section IV — cloze (fill-in-the-blank) passage.
 *
 * Source format:
 *   - A prose passage with ( N ) numbered blanks
 *   - A Markdown table beneath with the options per blank:
 *       | 1 | A as if  | B even though | C whether | D while |
 */

import type { ParsedQuestion } from '../types.js';

export function parseClozeSection(raw: string): {
  passage: string;
  questions: ParsedQuestion[];
} {
  // Split passage from the options table.
  // The table starts with a row like "| 1 | A … | B … | C … | D … |"
  const tableStart = raw.search(/^\|\s*1\s*\|/m);

  let passage = tableStart > 0 ? raw.slice(0, tableStart) : raw;
  const tableText = tableStart > 0 ? raw.slice(tableStart) : '';

  // Strip the section header from the passage
  passage = passage
    .replace(/^.*Choose the most suitable.*\n/im, '')
    .replace(/\|\s*\S.*\|\n/g, '') // remove stray table rows
    .trim();

  const questions = parseOptionsTable(tableText);

  return { passage, questions };
}

function parseOptionsTable(tableText: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];

  for (const line of tableText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;

    const cells = trimmed.split('|').map((c) => c.trim()).filter(Boolean);
    if (cells.length < 5) continue;

    const numMatch = cells[0].match(/^(\d{1,2})$/);
    if (!numMatch) continue;

    const number = parseInt(numMatch[1], 10);
    const optionCells = cells.slice(1, 5).map(extractOptionText);

    if (optionCells.length < 4) continue;

    questions.push({
      number,
      text: `Fill in blank ( ${number} )`,
      options: {
        A: optionCells[0],
        B: optionCells[1],
        C: optionCells[2],
        D: optionCells[3],
      },
    });
  }

  return questions.sort((a, b) => a.number - b.number);
}

/** Strips the leading letter prefix "A ", "B ", etc. from an option cell. */
function extractOptionText(cell: string): string {
  return cell.replace(/^[A-D]\s+/, '').trim();
}
