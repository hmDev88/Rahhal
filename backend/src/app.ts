import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import type { PrismaClient } from '@prisma/client';
import { createApiRouter } from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { prisma } from './database/prisma';

export function createApp(client: PrismaClient = prisma) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'rahhal-backend' });
  });

  app.use('/api/v1', createApiRouter(client));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
