import { RequestHandler } from 'express';
import { supabase } from '../config/supabase';
import { AuthRepository } from '../repositories/auth.repository';
import { Actor, Role } from '../utils/types';
import { AppError } from '../utils/errors';
declare global {
    namespace Express {
        interface Request {
            actor?: Actor;
            requestId?: string;
            rawBody?: Buffer;
        }
    }
}
const repo = new AuthRepository();
export const authenticate: RequestHandler = async (req, _res, next) => { try {
    const match = req.get('authorization')?.match(/^Bearer ([^\s]+)$/i);
    if (!match)
        throw new AppError(401, 'UNAUTHENTICATED', 'Inicia sesión');
    const { data, error } = await supabase().auth.getUser(match[1]);
    if (error || !data.user)
        throw new AppError(401, 'INVALID_TOKEN', 'Sesión inválida o vencida');
    const p = await repo.profile(data.user.id);
    if (p && !p.activo)
        throw new AppError(403, 'DISABLED', 'Cuenta inactiva');
    req.actor = { id: data.user.id, roles: p?.roles ?? [], perfil: !!p };
    next();
}
catch (e) {
    next(e);
} };
export const requireRoles = (...roles: Role[]): RequestHandler => (req, _res, next) => { if (!req.actor?.perfil)
    return next(new AppError(403, 'PROFILE_REQUIRED', 'Completa tu perfil')); if (roles.length && !roles.some(r => req.actor!.roles.includes(r)))
    return next(new AppError(403, 'FORBIDDEN', 'No tienes permiso para esta operación')); next(); };
