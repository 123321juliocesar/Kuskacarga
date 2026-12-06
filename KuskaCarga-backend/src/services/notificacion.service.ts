import { z } from 'zod';
import { NotificacionRepository } from '../repositories/notificacion.repository';
import { Actor, Page } from '../utils/types';
import { requireFound, ensure } from '../utils/errors';
import { preferencesDto, recordatorioDto, recurrenteDto } from '../dtos/notificacion.dto';
export class NotificacionService {
    constructor(private r = new NotificacionRepository()) { }
    list(a: Actor, p: Page) { return this.r.list(a.id, p); }
    unread(a: Actor) { return this.r.unread(a.id); }
    async read(a: Actor, id: string) { ensure(await this.r.read(a.id, id), 'Aviso no encontrado', 404); return { id, leida: true }; }
    async readAll(a: Actor) { return { actualizadas: await this.r.readAll(a.id) }; }
    preferences(a: Actor) { return this.r.preferences(a.id); }
    async updatePrefs(a: Actor, b: z.output<typeof preferencesDto>) { return requireFound(await this.r.updatePrefs(a.id, b)); }
    async personal(a: Actor, b: z.output<typeof recordatorioDto>) { await this.r.personal(a.id, b); return { idempotencia: b.idempotencia }; }
    personalList(a: Actor, p: Page) { return this.r.personalList(a.id, p); }
    async cancelPersonal(a: Actor, id: string) { ensure((await this.r.cancelPersonal(a.id, id)).length > 0, 'Recordatorio no disponible', 404); return { id, cancelado: true }; }
    recurrentes(a: Actor, p: Page) { return this.r.recurrentes(a.id, p); }
    recurrente(a: Actor, b: z.output<typeof recurrenteDto>) { return this.r.recurrente(a.id, b); }
    async cancelRecurrente(a: Actor, id: string) { return requireFound(await this.r.cancelRecurrente(a.id, id)); }
    summary() { return this.r.summary(); }
    failures(_a: Actor, p: Page) { return this.r.failures(p); }
}
