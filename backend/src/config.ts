export const config = {
  port: parseInt(process.env.BACKEND_PORT ?? '4000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  examsDir: process.env.EXAMS_DIR ?? '/exams',
  answerKeysDir: process.env.ANSWER_KEYS_DIR ?? '/answer-keys',
} as const;
