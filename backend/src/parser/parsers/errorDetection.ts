/**
 * Parser for Section III — error detection.
 *
 * Source format: numbered paragraphs where A/B/C/D label sub-clauses.
 * The user must identify which labelled segment contains the grammatical error.
 *
 *   1 A Of all the unusual customs... B anything is such a regular annoyance...
 *     C On an average day... D how much, at least once.
 *
 * We store each sub-clause as one of the four options, and the question text
 * is the reconstructed full paragraph (A+B+C+D joined).
 */

import type { ParsedQuestion } from '../types.js';

export function parseErrorDetectionSection(raw: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];

  // Strip leading section header line
  const body = raw.replace(/^.*In the following.*\n/im, '');

  // Each question starts with a lone number (possibly followed by "A")
  const questionBlocks = body.split(/(?=^\s*\d{1,2}\s+A\s)/m).filter(Boolean);

  for (const block of questionBlocks) {
    const numMatch = block.match(/^\s*(\d{1,2})\s+/);
    if (!numMatch) continue;
    const number = parseInt(numMatch[1], 10);

    // Remove the leading number
    const content = block.replace(/^\s*\d{1,2}\s+/, '').trim();

    // Split on label boundaries: A, B, C, D (case-insensitive, word boundary)
    const segments = content.split(/\b([A-Da-d])\s+/).filter(Boolean);

    const parts: Record<string, string> = {};
    for (let i = 0; i < segments.length - 1; i++) {
      const key = segments[i].trim().toUpperCase();
      if (/^[A-D]$/.test(key)) {
        parts[key] = segments[i + 1]
          .trim()
          .replace(/\s{2,}/g, ' ')
          .replace(/\n/g, ' ');
      }
    }

    if (!parts['A'] || !parts['B'] || !parts['C'] || !parts['D']) continue;

    // Full reconstructed paragraph as the question text
    const text = `A ${parts['A']} B ${parts['B']} C ${parts['C']} D ${parts['D']}`;

    questions.push({
      number,
      text: text.replace(/\s{2,}/g, ' ').trim(),
      options: {
        A: 'Part A',
        B: 'Part B',
        C: 'Part C',
        D: 'Part D',
      },
    });
  }

  return questions.sort((a, b) => a.number - b.number);
}
