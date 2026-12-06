import { z } from 'zod';
import { Actor, Page, admin } from '../utils/types';
import { ComercialRepository } from '../repositories/comercial.repository';
import { CatalogoRepository } from '../repositories/catalogo.repository';
import { transaction } from '../config/database';
import { lock } from '../repositories/base.repository';
import { ensure, requireFound } from '../utils/errors';
import { ofertaDto, updateOfertaDto, demandaDto, ahorroDto } from '../dtos/comercial.dto';
import { matchCandidates } from '../algorithms/matching.algorithm';
export class ComercialService {
    constructor(private r = new ComercialRepository(), private catalogo = new CatalogoRepository()) { }
    ofertas(a: Actor, p: Page) { return this.r.ofertas(a, p); }
    demandas(a: Actor, p: Page) { return this.r.demandas(a, p); }
    coincidencias(a: Actor, p: Page) { return this.r.coincidencias(a, p); }
    pedidos(a: Actor, p: Page) { return this.r.pedidos(a, p); }
    ahorro(a: Actor, p: Page) { return this.r.ahorro(a, p); }
    createOferta(a: Actor, b: z.output<typeof ofertaDto>) { return transaction(async (t) => { await lock(t); const { ubicacion, interpretacion_id, ...data } = b; const product = requireFound(await this.catalogo.producto(b.producto_id, t)); ensure(product.activo, 'Producto inactivo'); const u = await this.catalogo.location(ubicacion, t); const o = await this.r.createOferta({ ...data, productor_id: a.id, ubicacion_id: u.id }, t); if (interpretacion_id)
        requireFound(await this.r.linkInterpretation(a, interpretacion_id, 'oferta', o.id, t), 'Interpretación no disponible'); return o; }); }
    updateOferta(a: Actor, id: string, b: z.output<typeof updateOfertaDto>) { return transaction(async (t) => { await lock(t); const { ubicacion, ...data } = b; const product = requireFound(await this.catalogo.producto(b.producto_id, t)); ensure(product.activo, 'Producto inactivo'); const u = await this.catalogo.location(ubicacion, t); return requireFound(await this.r.updateOferta(a, id, { ...data, ubicacion_id: u.id }, t), 'Oferta no editable: verifica que esté publicada, sin propuestas activas ni pedidos no cancelados; el producto no puede cambiar si ya tiene coincidencias'); }); }
    createDemanda(a: Actor, b: z.output<typeof demandaDto>) { return transaction(async (t) => { await lock(t); const { interpretacion_id, ...data } = b; const e = requireFound(await this.catalogo.empresa(b.empresa_id, t)); ensure(e.usuario_id === a.id, 'Empresa ajena', 403); ensure(e.aprobada, 'La empresa debe estar aprobada'); ensure(requireFound(await this.catalogo.producto(b.producto_id, t)).activo, 'Producto inactivo'); const d = await this.r.createDemanda(data, t); if (interpretacion_id)
        requireFound(await this.r.linkInterpretation(a, interpretacion_id, 'demanda', d.id, t), 'Interpretación no disponible'); return d; }); }
    async accept(a: Actor, id: string) { return { pedido_id: await this.r.accept(a, id) }; }
    reject(a: Actor, id: string) { return transaction(async (t) => { await lock(t); const c = requireFound(await this.r.reject(a, id, t), 'Propuesta no disponible'); await this.r.avisarRechazo(c, t); return { id, estado: 'rechazada' }; }); }
    async cancelPedido(a: Actor, id: string) { await this.r.cancelPedido(a, id); return { id, estado: 'cancelado' }; }
    cancelOffer(a: Actor, id: string) { return transaction(async (t) => { await lock(t); return requireFound(await this.r.cancelOffer(a, id, t), 'Oferta no disponible o con pedidos reservados'); }); }
    cancelDemand(a: Actor, id: string) { return transaction(async (t) => { await lock(t); return requireFound(await this.r.cancelDemand(a, id, t), 'Demanda no disponible o con pedidos reservados'); }); }
    async costo(a: Actor, id: string, b: z.output<typeof ahorroDto>) { return requireFound(await this.r.costo(a, id, b.costo_individual_estimado_pen)); }
    // La ruta exige ADMIN; el worker de confianza también usa este método sin actor externo.
    generate(limit = 30) { return transaction(async (t) => { await lock(t); await this.r.expire(t); const proposals = matchCandidates(await this.r.candidates(t), limit); const created = []; for (const p of proposals)
        created.push(await this.r.createMatch(p, t)); return created; }); }
}
