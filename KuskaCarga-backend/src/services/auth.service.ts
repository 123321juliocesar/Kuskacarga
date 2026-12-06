import { perfilResponse } from '../dtos/response.dto';
import { z } from 'zod';
import { Actor } from '../utils/types';
import { AuthRepository } from '../repositories/auth.repository';
import { profileDto, credentialsDto, refreshDto, contactDto } from '../dtos/auth.dto';
import { ensure, requireFound, AppError } from '../utils/errors';
import { supabase } from '../config/supabase';
export class AuthService {
    constructor(private repo = new AuthRepository()) { }
    async signup(b: z.output<typeof credentialsDto>) { const { data, error } = await supabase().auth.signUp(b); if (error)
        throw new AppError(400, 'AUTH_SIGNUP', 'No se pudo registrar. Revisa los datos o confirma tu correo.'); return { usuario_id: data.user?.id ?? null, session: data.session, confirmacion_requerida: !data.session }; }
    async login(b: z.output<typeof credentialsDto>) { const { data, error } = await supabase().auth.signInWithPassword(b); if (error)
        throw new AppError(401, 'AUTH_LOGIN', 'Credenciales incorrectas o correo pendiente de confirmación'); return { session: data.session, usuario_id: data.user.id }; }
    async refresh(b: z.output<typeof refreshDto>) { const { data, error } = await supabase().auth.refreshSession(b); if (error)
        throw new AppError(401, 'AUTH_REFRESH', 'Sesión vencida'); return { session: data.session }; }
    async register(a: Actor, b: z.output<typeof profileDto>) { ensure(!a.perfil, 'Ya tienes un perfil'); await this.repo.register(a.id, b); return perfilResponse(await this.repo.profile(a.id)); }
    async me(a: Actor) { return { id: a.id, perfil: perfilResponse(await this.repo.profile(a.id)) }; }
    async contact(a: Actor, b: z.output<typeof contactDto>) { return requireFound(await this.repo.contact(a.id, b.whatsapp, b.whatsapp_opt_in)); }
}
