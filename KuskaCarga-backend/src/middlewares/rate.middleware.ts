import rateLimit from 'express-rate-limit';
const base = { standardHeaders: true, legacyHeaders: false, message: { error: { code: 'RATE_LIMIT', message: 'Demasiadas solicitudes, intenta más tarde' } } };
export const globalLimit = rateLimit({ ...base, windowMs: 60000, limit: 180 });
export const authLimit = rateLimit({ ...base, windowMs: 15 * 60000, limit: 30 });
export const aiLimit = rateLimit({ ...base, windowMs: 60000, limit: 8 });
