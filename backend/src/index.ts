import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pool, waitForDatabase } from './db.js';
import { assessmentsRouter } from './routes/assessments.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((o) => o.trim()),
  })
);
app.use(express.json({ limit: '1mb' }));

app.use('/api', assessmentsRouter);

async function bootstrap() {
  await waitForDatabase();

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[backend] AquaScore API listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = async () => {
    console.log('[backend] Shutting down gracefully...');
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown());
  process.on('SIGINT', () => void shutdown());
}

bootstrap().catch((err) => {
  console.error('[backend] Failed to start:', err);
  process.exit(1);
});
