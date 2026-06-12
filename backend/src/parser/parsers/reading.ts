/**
 * Parser for Section V — reading comprehension.
 *
 * Source format:
 *   - A prose passage (one or two paragraphs)
 *   - 5 numbered questions, each followed by A / B / C / D options
 *
 * The passage ends when the numbered questions begin.
 */

import type { ParsedQuestion } from '../types.js';

export function parseReadingSection(raw: string): {
  passage: string;
  questions: ParsedQuestion[];
} {
  // Remove the section header line
  const body = raw.replace(/^.*Read the following.*\n/im, '').trim();

  // Numbered questions look like:  "1 What is NOT mentioned..."
  // Find where they begin (first standalone digit line)
  const questionBlockStart = body.search(/^\s*1\s+\w/m);

  const passage =
    questionBlockStart > 0 ? body.slice(0, questionBlockStart).trim() : '';
  const questionBlock =
    questionBlockStart > 0 ? body.slice(questionBlockStart) : body;

  const questions = parseQuestionBlock(questionBlock);

  return { passage, questions };
}

function parseQuestionBlock(text: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];

  // Split on lines that begin a new question: standalone number followed by text
  const blocks = text.split(/(?=^\s*\d{1,2}\s+\w)/m).filter(Boolean);

  for (const block of blocks) {
    const numMatch = block.match(/^\s*(\d{1,2})\s+([\s\S]+)/);
    if (!numMatch) continue;

    const number = parseInt(numMatch[1], 10);
    const rest = numMatch[2].trim();

    // Separate question text from option lines.
    // Options start with a line beginning with "  A ", "  B ", etc.
    const optionStart = rest.search(/^\s{0,4}[A-D]\s+/m);
    const questionText =
      optionStart > 0 ? rest.slice(0, optionStart).trim() : rest;
    const optionBlock = optionStart > 0 ? rest.slice(optionStart) : '';

    const options = extractOptions(optionBlock);
    if (!options) continue;

    questions.push({ number, text: questionText, options });
  }

  return questions.sort((a, b) => a.number - b.number);
}

function extractOptions(
  raw: string,
): { A: string; B: string; C: string; D?: string } | null {
  const map: Record<string, string> = {};

  // Each option is a line starting with a letter: "  A some text"
  for (const line of raw.split('\n')) {
    const m = line.match(/^\s*([A-D])\s+(.+)/);
    if (m) map[m[1]] = m[2].trim();
  }

  if (!map['A'] || !map['B'] || !map['C']) return null;
  return { A: map['A'], B: map['B'], C: map['C'], D: map['D'] };
}
