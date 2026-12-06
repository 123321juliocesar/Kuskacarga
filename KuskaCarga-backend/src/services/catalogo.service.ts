import { z } from 'zod';
import { transaction } from '../config/database';
import { CatalogoRepository } from '../repositories/catalogo.repository';
import { lock, call } from '../repositories/base.repository';
import { Actor, Page, admin } from '../utils/types';
import { ensure, requireFound } from '../utils/errors';
import { empresaDto, transportistaDto, vehiculoDto, disponibilidadDto, productoDto } from '../dtos/catalogo.dto';
export class CatalogoService {
    constructor(private r = new CatalogoRepository()) { }
    empresas(a: Actor, p: Page) { return this.r.empresas(a, p); }
    transportistas(a: Actor, p: Page) { return this.r.transportistas(a, p); }
    vehiculos(a: Actor, p: Page) { return this.r.vehiculos(a, p); }
    productos(a: Actor, p: Page) { return this.r.productos(p, admin(a)); }
    createEmpresa(a: Actor, b: z.output<typeof empresaDto>) { return transaction(async (t) => { const { ubicacion, ...data } = b; const u = await this.r.location(ubicacion, t); const e = await this.r.createEmpresa({ ...data, usuario_id: a.id, ubicacion_id: u.id }, t); await this.r.adminAviso('empresa_pendiente', 'Empresa pendiente', 'Revisa una empresa nueva.', 'empresa:' + e.id, t); return e; }); }
    createTransportista(a: Actor, b: z.output<typeof transportistaDto>) { return transaction(async (t) => { const v = await this.r.createTransportista({ ...b, usuario_id: a.id }, t); await this.r.adminAviso('transportista_pendiente', 'Transportista pendiente', 'Revisa un transportista nuevo.', 'transportista:' + a.id, t); return v; }); }
    createVehiculo(a: Actor, b: z.output<typeof vehiculoDto>) { return transaction(async (t) => { requireFound(await this.r.transportista(a.id, t), 'Registra primero tus datos de transportista'); return this.r.createVehiculo({ ...b, transportista_id: a.id }, t); }); }
    async disponibilidad(a: Actor, id: string, p: Page) { const v = requireFound(await this.r.vehiculo(id)); ensure(admin(a) || v.transportista_id === a.id, 'Vehículo ajeno', 403); return this.r.disponibilidad(id, p); }
    createDisponibilidad(a: Actor, id: string, b: z.output<typeof disponibilidadDto>) { return transaction(async (t) => { await lock(t); const v = requireFound(await this.r.vehiculo(id, t)); ensure(v.transportista_id === a.id, 'Vehículo ajeno', 403); return this.r.createDisponibilidad({ ...b, vehiculo_id: id }, t); }); }
    createProducto(_a: Actor, b: z.output<typeof productoDto>) { return this.r.createProducto(b); }
    approveEmpresa(_a: Actor, id: string) { return transaction(async (t) => { await lock(t); const e = requireFound(await this.r.approveEmpresa(id, t)); await call('crear_aviso', [e.usuario_id, 'empresa_aprobada', 'verificacion', 'Empresa aprobada', 'Ya puedes registrar necesidades de compra.', new Date(), 'empresa_aprobada:' + id], t); return e; }); }
    approveTransportista(_a: Actor, id: string) { return transaction(async (t) => { await lock(t); const e = requireFound(await this.r.approveTransportista(id, t)); await call('crear_aviso', [id, 'transportista_aprobado', 'verificacion', 'Transportista aprobado', 'Tu perfil fue aprobado.', new Date(), 'transportista_aprobado:' + id], t); return e; }); }
    approveVehiculo(_a: Actor, id: string) { return transaction(async (t) => { await lock(t); const v = requireFound(await this.r.vehiculo(id, t)); const tr = requireFound(await this.r.transportista(v.transportista_id, t)); ensure(tr.aprobado, 'Aprueba primero al transportista'); return requireFound(await this.r.approveVehiculo(id, t)); }); }
}
