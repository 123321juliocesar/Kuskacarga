import { Transaction } from 'sequelize';
import { rows, one, call, exec } from './base.repository';
import { insert } from './entity.repository';
import { Actor, Page, admin } from '../utils/types';
export class CatalogoRepository {
    location(b: Record<string, unknown>, t: Transaction) { return insert('ubicaciones', b, t); }
    createEmpresa(b: Record<string, unknown>, t: Transaction) { return insert('empresas', b, t); }
    empresas(a: Actor, p: Page) { return rows(`SELECT e.*,u.departamento,u.provincia,u.distrito,u.direccion FROM kuskacarga.empresas e JOIN kuskacarga.ubicaciones u ON u.id=e.ubicacion_id WHERE ($1::boolean OR e.usuario_id=$2) ORDER BY e.id LIMIT $3 OFFSET $4`, [admin(a), a.id, p.limit, p.offset]); }
    empresa(id: string, t?: Transaction) { return one('SELECT * FROM kuskacarga.empresas WHERE id=$1', [id], t); }
    createTransportista(b: Record<string, unknown>, t: Transaction) { return insert('transportistas', b, t); }
    transportista(id: string, t?: Transaction) { return one('SELECT * FROM kuskacarga.transportistas WHERE usuario_id=$1', [id], t); }
    transportistas(a: Actor, p: Page) { return rows('SELECT * FROM kuskacarga.transportistas WHERE ($1::boolean OR usuario_id=$2) ORDER BY usuario_id LIMIT $3 OFFSET $4', [admin(a), a.id, p.limit, p.offset]); }
    createVehiculo(b: Record<string, unknown>, t: Transaction) { return insert('vehiculos', b, t); }
    vehiculo(id: string, t?: Transaction) { return one('SELECT * FROM kuskacarga.vehiculos WHERE id=$1', [id], t); }
    vehiculos(a: Actor, p: Page) { return rows('SELECT * FROM kuskacarga.vehiculos WHERE ($1::boolean OR transportista_id=$2) ORDER BY id LIMIT $3 OFFSET $4', [admin(a), a.id, p.limit, p.offset]); }
    disponibilidad(id: string, p: Page) { return rows('SELECT * FROM kuskacarga.disponibilidad_vehiculos WHERE vehiculo_id=$1 ORDER BY desde LIMIT $2 OFFSET $3', [id, p.limit, p.offset]); }
    createDisponibilidad(b: Record<string, unknown>, t: Transaction) { return insert('disponibilidad_vehiculos', b, t); }
    producto(id: string, t?: Transaction) { return one('SELECT * FROM kuskacarga.productos WHERE id=$1', [id], t); }
    productos(p: Page, all = false) { return rows('SELECT * FROM kuskacarga.productos WHERE ($1::boolean OR activo) ORDER BY nombre LIMIT $2 OFFSET $3', [all, p.limit, p.offset]); }
    createProducto(b: Record<string, unknown>) { return insert('productos', b); }
    approveEmpresa(id: string, t: Transaction) { return one('UPDATE kuskacarga.empresas SET aprobada=true WHERE id=$1 RETURNING *', [id], t); }
    approveTransportista(id: string, t: Transaction) { return one('UPDATE kuskacarga.transportistas SET aprobado=true WHERE usuario_id=$1 RETURNING *', [id], t); }
    approveVehiculo(id: string, t: Transaction) { return one('UPDATE kuskacarga.vehiculos SET aprobado=true WHERE id=$1 RETURNING *', [id], t); }
    async adminAviso(tipo: string, titulo: string, mensaje: string, key: string, t: Transaction) { const admins = await rows(`SELECT usuario_id FROM kuskacarga.usuarios_roles WHERE rol='ADMIN'`, [], t); for (const a of admins)
        await call('crear_aviso', [a.usuario_id, tipo, 'verificacion', titulo, mensaje, new Date(), key], t); }
}
