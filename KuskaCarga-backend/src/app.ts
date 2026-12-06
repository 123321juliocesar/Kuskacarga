import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { randomUUID } from 'node:crypto';
import { env } from './config/env';
import { api } from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { globalLimit } from './middlewares/rate.middleware';
import { AppError } from './utils/errors';
import { verifyWebhook, receiveWebhook } from './controllers/webhook.controller';
import { one } from './repositories/base.repository';
export const app = express();
app.disable('x-powered-by');
// En despliegue detrás de proxy, configurar trust proxy según la topología real (no confiar en cualquier X-Forwarded-For).
app.use(helmet());
app.use(cors({ origin: (origin, cb) => cb(null, !origin || env.CORS_ORIGINS.split(',').map(x => x.trim()).includes(origin)), methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use((req, res, next) => { req.requestId = randomUUID(); res.setHeader('X-Request-Id', req.requestId); res.setHeader('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '256kb', verify: (req, _res, buf) => { if (req.url?.startsWith('/webhooks/whatsapp'))
        (req as express.Request).rawBody = Buffer.from(buf); } }));
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'kuskacarga-api', version: '3.0.0' }));
app.get('/ready', async (_req, res) => { try {
    await one('SELECT 1 FROM kuskacarga.roles LIMIT 1');
    res.json({ status: 'ready' });
}
catch {
    res.status(503).json({ status: 'not_ready' });
} });
app.get('/webhooks/whatsapp', verifyWebhook);
app.post('/webhooks/whatsapp', receiveWebhook);
app.use('/api/v1', globalLimit, api);
app.use((_req, _res, next) => next(new AppError(404, 'ROUTE_NOT_FOUND', 'Ruta no encontrada')));
app.use(errorHandler);
