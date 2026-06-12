/**
 * Seeds the database by parsing all Markdown files from the exams directory.
 * Run via:  npm run db:seed
 */

import { prisma } from './client.js';
import { parseAllExams } from '../parser/index.js';
import { config } from '../config.js';

async function main() {
  console.log(`[seed] Scanning ${config.examsDir} for exam files…`);
  const exams = await parseAllExams(config.examsDir);
  console.log(`[seed] Found ${exams.length} exam(s)`);

  for (const exam of exams) {
    if (!exam.year) {
      console.warn('[seed] Skipping exam with unknown year');
      continue;
    }

    const created = await prisma.exam.upsert({
      where: { year_studentType: { year: exam.year, studentType: exam.studentType } },
      update: {},
      create: {
        year: exam.year,
        studentType: exam.studentType,
        sections: {
          create: exam.sections.map((section) => ({
            label: section.label,
            type: section.type,
            passage: section.passage ?? null,
            questions: {
              create: section.questions.map((q) => ({
                number: q.number,
                text: q.text,
                optionA: q.options.A,
                optionB: q.options.B,
                optionC: q.options.C,
                optionD: q.options.D ?? null,
                answer: null,
              })),
            },
          })),
        },
      },
    });

    console.log(
      `[seed] Upserted exam ${created.year} (${created.studentType}) — id ${created.id}`,
    );
  }

  console.log('[seed] Done.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
