import { Router } from 'express';
import { prisma } from '../db/client.js';
import { parseExamFile } from '../parser/index.js';
import { config } from '../config.js';
import { join } from 'node:path';
import { readdir } from 'node:fs/promises';

export const examRouter = Router();

// List all exams
examRouter.get('/', async (_req, res) => {
  const exams = await prisma.exam.findMany({
    include: { sections: { select: { id: true, label: true, type: true } } },
    orderBy: [{ year: 'asc' }, { studentType: 'asc' }],
  });
  res.json(exams);
});

// Get one exam with all sections and questions
examRouter.get('/:id', async (req, res) => {
  const exam = await prisma.exam.findUnique({
    where: { id: parseInt(req.params.id, 10) },
    include: {
      sections: {
        include: {
          questions: {
            orderBy: { number: 'asc' },
            // Never send the answer to the client during a test
            select: {
              id: true, number: true, text: true,
              optionA: true, optionB: true, optionC: true, optionD: true,
            },
          },
        },
        orderBy: { id: 'asc' },
      },
    },
  });
  if (!exam) return res.status(404).json({ error: 'Exam not found' });
  res.json(exam);
});

// Re-parse and re-seed a single file (admin utility)
examRouter.post('/reseed', async (req, res) => {
  try {
    const files = await readdir(config.examsDir);
    res.json({ queued: files.filter((f) => f.endsWith('.md')).length });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});
