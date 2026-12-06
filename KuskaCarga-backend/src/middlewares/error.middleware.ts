import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => { if (err instanceof ZodError) {
    res.status(400).json({ error: { code: 'VALIDATION', message: 'Datos inválidos', details: err.issues.map(x => ({ path: x.path.join('.'), message: x.message })), requestId: req.requestId } });
    return;
} if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, requestId: req.requestId } });
    return;
} const pg = err?.original ?? err?.parent; const c = pg?.code; if (c === 'P0001') {
    const msg = String(pg.message);
    const forbidden = /no autorizado|solo administrador/i.test(msg);
    res.status(forbidden ? 403 : 409).json({ error: { code: 'BUSINESS_RULE', message: msg, requestId: req.requestId } });
    return;
} const statuses: Record<string, number> = { '23505': 409, '23503': 409, '23514': 400, '22003': 400, '22P02': 400, 'P0002': 404, '40001': 409, '40P01': 409 }; if (c && statuses[c]) {
    res.status(statuses[c]).json({ error: { code: 'DATABASE_RULE', message: 'La operación no cumple una restricción de datos o el recurso no existe.', requestId: req.requestId } });
    return;
} if (err?.status === 400 || err?.status === 413) {
    res.status(err.status).json({ error: { code: 'INVALID_BODY', message: 'Cuerpo inválido o demasiado grande', requestId: req.requestId } });
    return;
} console.error(JSON.stringify({ level: 'error', requestId: req.requestId, name: err?.name, code: c ?? err?.code ?? 'UNEXPECTED' })); res.status(500).json({ error: { code: 'INTERNAL', message: 'Error interno del servidor', requestId: req.requestId } }); };
