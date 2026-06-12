import { Router } from 'express';
import { prisma } from '../db/client.js';
import { scoreSession } from '../scoring/index.js';

export const sessionRouter = Router();

// Start a new test session
sessionRouter.post('/', async (req, res) => {
  const { examId } = req.body as { examId: number };
  if (!examId) return res.status(400).json({ error: 'examId required' });

  const exam = await prisma.exam.findUnique({ where: { id: examId } });
  if (!exam) return res.status(404).json({ error: 'Exam not found' });

  const session = await prisma.session.create({ data: { examId } });
  res.status(201).json(session);
});

// Submit all answers for a session and compute score
sessionRouter.post('/:id/submit', async (req, res) => {
  const sessionId = parseInt(req.params.id, 10);
  const { answers } = req.body as {
    answers: { questionId: number; selected: string }[];
  };

  if (!Array.isArray(answers) || answers.length === 0)
    return res.status(400).json({ error: 'answers array required' });

  // Fetch correct answers for all submitted questions
  const questions = await prisma.question.findMany({
    where: { id: { in: answers.map((a) => a.questionId) } },
    select: { id: true, answer: true, sectionId: true },
  });

  const correctMap = new Map(questions.map((q) => [q.id, q.answer]));

  // Upsert each answer
  const answerData = answers.map((a) => {
    const correct = correctMap.get(a.questionId);
    return {
      sessionId,
      questionId: a.questionId,
      selected: a.selected.toUpperCase(),
      isCorrect: correct != null && correct === a.selected.toUpperCase(),
    };
  });

  await prisma.$transaction(
    answerData.map((d) =>
      prisma.answer.upsert({
        where: { sessionId_questionId: { sessionId: d.sessionId, questionId: d.questionId } },
        update: { selected: d.selected, isCorrect: d.isCorrect },
        create: d,
      }),
    ),
  );

  // Compute final score
  const savedAnswers = await prisma.answer.findMany({
    where: { sessionId },
    include: {
      question: {
        include: { section: { select: { label: true } } },
      },
    },
  });

  const score = scoreSession(savedAnswers as any);

  const updated = await prisma.session.update({
    where: { id: sessionId },
    data: { endedAt: new Date(), score: score.percentage },
  });

  res.json({ session: updated, score });
});

// Get session results
sessionRouter.get('/:id/results', async (req, res) => {
  const sessionId = parseInt(req.params.id, 10);

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      answers: {
        include: {
          question: {
            include: { section: { select: { label: true, type: true } } },
          },
        },
      },
    },
  });

  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});
