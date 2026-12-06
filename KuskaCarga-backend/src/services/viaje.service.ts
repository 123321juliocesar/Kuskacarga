import { z } from 'zod';
import { ViajeRepository } from '../repositories/viaje.repository';
import { Actor, Page } from '../utils/types';
import { requireFound, ensure } from '../utils/errors';
import { viajeDto, programarDto, estadoViajeDto } from '../dtos/viaje.dto';
import { transaction } from '../config/database';
import { lock } from '../repositories/base.repository';
import { selectLoads } from '../algorithms/consolidacion.algorithm';
export class ViajeService {
    constructor(private r = new ViajeRepository()) { }
    list(a: Actor, p: Page) { return this.r.list(a, p); }
    async detail(a: Actor, id: string) { const v = requireFound(await this.r.detail(a, id)); return { ...v, cargas: await this.r.loads(a, id), eventos: await this.r.events(id) }; }
    async create(a: Actor, b: z.output<typeof viajeDto>) { return { id: await this.r.create(a, b) }; }
    async assign(a: Actor, id: string, pedido: string) { return { id: await this.r.assign(a, id, pedido) }; }
    fill(a: Actor, id: string) { return transaction(async (t) => { await lock(t); const v = requireFound(await this.r.capacity(id, t)); ensure(v.estado === 'consolidando', 'Viaje no está consolidando'); const ids = selectLoads(await this.r.candidates(id, t), v.peso_libre, v.volumen_libre); const cargas = []; for (const p of ids)
        cargas.push(await this.r.assign(a, id, p, t)); return { cargas, pedidos: ids }; }); }
    async program(a: Actor, id: string, b: z.output<typeof programarDto>) { ensure(Date.parse(b.salida) >= Date.now() + 7 * 86400000, 'El recojo debe avisarse con al menos 7 días de anticipación'); await this.r.program(a, id, b); return { id, estado: 'programado' }; }
    async change(a: Actor, id: string, b: z.output<typeof estadoViajeDto>) { await this.r.change(a, id, b.estado); return { id, estado: b.estado }; }
    async pickup(a: Actor, id: string) { await this.r.pickup(a, id); return { id, estado: 'recogida' }; }
}
