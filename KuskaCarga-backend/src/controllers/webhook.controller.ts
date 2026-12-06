import { createHmac, timingSafeEqual } from 'node:crypto';
import { RequestHandler } from 'express';
import { env } from '../config/env';
import { NotificacionRepository } from '../repositories/notificacion.repository';
export const verifyWebhook: RequestHandler = (req, res) => { if (env.WHATSAPP_ENABLED && req.query['hub.mode'] === 'subscribe' && req.query['hub.verify_token'] === env.WHATSAPP_VERIFY_TOKEN && typeof req.query['hub.challenge'] === 'string') {
    res.status(200).send(req.query['hub.challenge']);
    return;
} res.sendStatus(403); };
export const receiveWebhook: RequestHandler = async (req, res, next) => { try {
    if (!env.WHATSAPP_ENABLED || !req.rawBody) {
        res.sendStatus(403);
        return;
    }
    const expected = Buffer.from('sha256=' + createHmac('sha256', env.WHATSAPP_APP_SECRET!).update(req.rawBody).digest('hex'));
    const supplied = Buffer.from(req.get('x-hub-signature-256') ?? '');
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
        res.sendStatus(403);
        return;
    }
    const repo = new NotificacionRepository();
    for (const entry of req.body?.entry ?? [])
        for (const change of entry.changes ?? [])
            for (const status of change.value?.statuses ?? [])
                if (typeof status.id === 'string' && ['delivered', 'read', 'failed'].includes(status.status))
                    await repo.delivery(status.id, status.status);
    res.sendStatus(200);
}
catch (e) {
    next(e);
} };
