import { Router } from 'express';
import { prisma } from '../db/client.js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { config } from '../config.js';
import type { AnswerKey } from '../parser/types.js';

export const questionRouter = Router();

// Import an answer key JSON file
questionRouter.post('/answer-keys', async (req, res) => {
  const { filename } = req.body as { filename: string };
  if (!filename) return res.status(400).json({ error: 'filename required' });

  let key: AnswerKey;
  try {
    const raw = await readFile(join(config.answerKeysDir, filename), 'utf-8');
    key = JSON.parse(raw) as AnswerKey;
  } catch {
    return res.status(404).json({ error: `Answer key file "${filename}" not found` });
  }

  const exam = await prisma.exam.findUnique({
    where: { year_studentType: { year: key.year, studentType: key.studentType } },
    include: { sections: { include: { questions: true } } },
  });

  if (!exam) return res.status(404).json({ error: 'Exam not found in database' });

  let updated = 0;
  for (const [ref, answer] of Object.entries(key.answers)) {
    // ref format: "I_1", "III_5", "V_1_3"  (sectionLabel_questionNumber)
    const parts = ref.split('_');
    const questionNumber = parseInt(parts.pop() ?? '0', 10);
    const sectionLabel = parts.join('_');

    const section = exam.sections.find((s) => s.label === sectionLabel);
    if (!section) continue;

    const question = section.questions.find((q) => q.number === questionNumber);
    if (!question) continue;

    await prisma.question.update({
      where: { id: question.id },
      data: { answer: answer.toUpperCase() },
    });
    updated++;
  }

  res.json({ message: `Updated ${updated} answers` });
});
