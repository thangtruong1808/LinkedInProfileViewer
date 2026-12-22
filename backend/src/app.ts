import cors from 'cors';
import express from 'express';

import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { healthRouter } from './routes/health.js';
import { profilesRouter } from './routes/profiles.js';

const app = express();
app.disable('x-powered-by');

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    exposedHeaders: ['X-Cache'],
  }),
);
app.use(express.json());

// Browser visits to the backend host should see a clear API landing response, not a 404.
app.get('/', (_req, res) => {
  res.status(200).json({
    name: 'LinkedIn Profile Viewer API',
    status: 'ok',
    health: '/api/health',
    profiles: '/api/profiles?url=',
  });
});

app.use('/api', healthRouter);
app.use('/api', profilesRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
