import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import Drawing from './models/Drawing.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import createDrawingRouter from './routes/drawings.js';

export function createApp({ drawingModel = Drawing, clientOrigin = process.env.CLIENT_ORIGIN } = {}) {
  const app = express();
  const drawingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests, try again later.' }
  });
  app.use(cors({ origin: clientOrigin || 'http://127.0.0.1:5173' }));
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/drawings', drawingLimiter, createDrawingRouter(drawingModel));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
