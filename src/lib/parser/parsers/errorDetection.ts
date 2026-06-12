/**
 * Parser for Section III — error detection.
 *
 * Source format: numbered paragraphs where A/B/C/D label sub-clauses.
 * The user must identify which labelled segment contains the grammatical error.
 *
 *   1 A Of all the unusual customs... B anything is such a regular annoyance...
 *     C On an average day... D how much, at least once.
 *
 * Some paragraphs have unlabelled lead-in text before the first label:
 *   4 While A there is no denying... B new research...
 *
 * We store each sub-clause as one of the four options, and the question text
 * is the reconstructed full paragraph (lead-in + A+B+C+D joined).
 */

import type { ParsedQuestion } from '../types.js';

export function parseErrorDetectionSection(raw: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];

  // Strip leading section header line
  const body = raw.replace(/^.*In the following.*\n/im, '');

  // Each question starts with a lone number at the beginning of a line
  const questionBlocks = body.split(/(?=^\s*\d{1,2}[\.\)]?\s+\S)/m).filter(Boolean);

  for (const block of questionBlocks) {
    const numMatch = block.match(/^\s*(\d{1,2})[\.\)]?\s+/);
    if (!numMatch) continue;
    const number = parseInt(numMatch[1], 10);

    // Remove the leading number and collapse to a single line
    const content = block
      .replace(/^\s*\d{1,2}[\.\)]?\s+/, '')
      .replace(/\n/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();

    const parsed = segmentParagraph(content);
    if (!parsed) continue;

    const { preamble, parts } = parsed;
    const text = [
      preamble,
      `A ${parts.A}`,
      `B ${parts.B}`,
      `C ${parts.C}`,
      `D ${parts.D}`,
    ]
      .filter(Boolean)
      .join(' ');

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

/**
 * Scans for the labels A, B, C, D in order (first occurrence of each, with
 * every label found after the previous one). Text before the first label is
 * kept as an unlabelled preamble; stray capital letters inside a segment
 * (e.g. an "A" used as an article) stay part of that segment's text.
 */
function segmentParagraph(content: string): {
  preamble: string;
  parts: Record<'A' | 'B' | 'C' | 'D', string>;
} | null {
  const labels = ['A', 'B', 'C', 'D'] as const;
  const positions: number[] = [];
  let searchFrom = 0;

  for (const label of labels) {
    const re = new RegExp(`(?:^|\\s)${label}\\s+`, 'g');
    re.lastIndex = searchFrom;
    const m = re.exec(content);
    if (!m) return null;
    const labelStart = m.index + (m[0].startsWith(label) ? 0 : 1);
    positions.push(labelStart);
    searchFrom = labelStart + label.length;
  }

  const preamble = content.slice(0, positions[0]).trim();
  const parts = {} as Record<'A' | 'B' | 'C' | 'D', string>;

  for (let i = 0; i < labels.length; i++) {
    const start = positions[i] + 1; // skip the label letter itself
    const end = i + 1 < labels.length ? positions[i + 1] : content.length;
    parts[labels[i]] = content.slice(start, end).trim();
  }

  if (!parts.A || !parts.B || !parts.C || !parts.D) return null;
  return { preamble, parts };
}
