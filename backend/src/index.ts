import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { examRouter } from './routes/exams.js';
import { sessionRouter } from './routes/sessions.js';
import { questionRouter } from './routes/questions.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/exams', examRouter);
app.use('/api/sessions', sessionRouter);
app.use('/api/questions', questionRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(config.port, () => {
  console.log(`[backend] listening on port ${config.port} (${config.nodeEnv})`);
});
