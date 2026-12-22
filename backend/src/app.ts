import cors from 'cors';
import express from 'express';

import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { healthRouter } from './routes/health.js';
import { profilesRouter } from './routes/profiles.js';

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    exposedHeaders: ['X-Cache'],
  }),
);
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api', profilesRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
