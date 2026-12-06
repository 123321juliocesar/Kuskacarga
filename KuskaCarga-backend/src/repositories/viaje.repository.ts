import { Transaction } from 'sequelize';
import { rows, one, call } from './base.repository';
import { Actor, Page, admin } from '../utils/types';
import { Candidate } from '../algorithms/consolidacion.algorithm';
const visible = `($1::boolean OR EXISTS(SELECT 1 FROM kuskacarga.vehiculos vh WHERE vh.id=v.vehiculo_id AND vh.transportista_id=$2) OR EXISTS(SELECT 1 FROM kuskacarga.empresas e WHERE e.id=v.empresa_id AND e.usuario_id=$2) OR EXISTS(SELECT 1 FROM kuskacarga.cargas_viaje cv JOIN kuskacarga.pedidos p ON p.id=cv.pedido_id JOIN kuskacarga.coincidencias c ON c.id=p.coincidencia_id JOIN kuskacarga.ofertas o ON o.id=c.oferta_id WHERE cv.viaje_id=v.id AND o.productor_id=$2 AND cv.estado<>'cancelada'))`;
export class ViajeRepository {
    list(a: Actor, p: Page) { return rows(`SELECT v.*,vh.placa,e.razon_social FROM kuskacarga.v_ocupacion_viajes v JOIN kuskacarga.vehiculos vh ON vh.id=v.vehiculo_id JOIN kuskacarga.empresas e ON e.id=v.empresa_id WHERE ${visible} ORDER BY v.creado_en DESC,v.id LIMIT $3 OFFSET $4`, [admin(a), a.id, p.limit, p.offset]); }
    detail(a: Actor, id: string) { return one(`SELECT v.*,vh.placa,e.razon_social,CASE WHEN $1::boolean OR vh.transportista_id=$2 OR e.usuario_id=$2 THEN dest.direccion ELSE NULL END direccion_entrega,dest.departamento departamento_entrega,dest.provincia provincia_entrega,dest.distrito distrito_entrega FROM kuskacarga.v_ocupacion_viajes v JOIN kuskacarga.vehiculos vh ON vh.id=v.vehiculo_id JOIN kuskacarga.empresas e ON e.id=v.empresa_id JOIN kuskacarga.ubicaciones dest ON dest.id=e.ubicacion_id WHERE ${visible} AND v.id=$3`, [admin(a), a.id, id]); }
    // Productores ven exclusivamente su carga; compradores y transportistas ven las cargas de su viaje.
    loads(a: Actor, id: string) { return rows(`SELECT cv.*,pr.nombre producto,u.departamento,u.provincia,u.distrito,CASE WHEN $1::boolean OR o.productor_id=$2 OR vh.transportista_id=$2 THEN u.direccion ELSE NULL END direccion FROM kuskacarga.cargas_viaje cv JOIN kuskacarga.viajes v ON v.id=cv.viaje_id JOIN kuskacarga.pedidos p ON p.id=cv.pedido_id JOIN kuskacarga.coincidencias c ON c.id=p.coincidencia_id JOIN kuskacarga.ofertas o ON o.id=c.oferta_id JOIN kuskacarga.productos pr ON pr.id=o.producto_id JOIN kuskacarga.ubicaciones u ON u.id=o.ubicacion_id JOIN kuskacarga.vehiculos vh ON vh.id=v.vehiculo_id JOIN kuskacarga.empresas e ON e.id=v.empresa_id WHERE v.id=$3 AND ($1::boolean OR o.productor_id=$2 OR vh.transportista_id=$2 OR e.usuario_id=$2) ORDER BY cv.id`, [admin(a), a.id, id]); }
    events(id: string) { return rows('SELECT id,estado,ocurrido_en FROM kuskacarga.eventos_viaje WHERE viaje_id=$1 ORDER BY ocurrido_en,id', [id]); }
    create(a: Actor, b: {
        vehiculo_id: string;
        empresa_id: string;
        zona_id: string;
        modo_carga: string;
        grupo_compatibilidad: string;
    }) { return call('crear_viaje', [a.id, b.vehiculo_id, b.empresa_id, b.zona_id, b.modo_carga, b.grupo_compatibilidad]); }
    assign(a: Actor, id: string, pedido: string, t?: Transaction) { return call('asignar_pedido', [a.id, id, pedido], t); }
    program(a: Actor, id: string, b: {
        salida: string;
        llegada: string;
        espacio_verificado: true;
        costo_transporte_pen: number;
    }) { return call('programar_viaje', [a.id, id, b.salida, b.llegada, b.espacio_verificado, b.costo_transporte_pen]); }
    change(a: Actor, id: string, state: string) { return call('cambiar_viaje', [a.id, id, state]); }
    pickup(a: Actor, id: string) { return call('confirmar_recojo', [a.id, id]); }
    capacity(id: string, t: Transaction) { return one(`SELECT v.*,v.capacidad_kg-coalesce((SELECT sum(peso_kg) FROM kuskacarga.cargas_viaje WHERE viaje_id=v.id AND estado<>'cancelada'),0) peso_libre, v.capacidad_m3-coalesce((SELECT sum(volumen_m3) FROM kuskacarga.cargas_viaje WHERE viaje_id=v.id AND estado<>'cancelada'),0) volumen_libre FROM kuskacarga.viajes v WHERE id=$1 FOR UPDATE`, [id], t); }
    candidates(id: string, t: Transaction) { return rows<Candidate>(`SELECT p.id,p.peso_kg,round(o.volumen_m3*p.peso_kg/o.peso_kg,3) volumen_m3 FROM kuskacarga.viajes v JOIN kuskacarga.demandas d ON d.empresa_id=v.empresa_id JOIN kuskacarga.coincidencias c ON c.demanda_id=d.id JOIN kuskacarga.pedidos p ON p.coincidencia_id=c.id JOIN kuskacarga.ofertas o ON o.id=c.oferta_id JOIN kuskacarga.ubicaciones u ON u.id=o.ubicacion_id JOIN kuskacarga.productos pr ON pr.id=o.producto_id WHERE v.id=$1 AND p.estado='reservado' AND o.estado='publicada' AND d.estado='publicada' AND (o.disponible_hasta IS NULL OR o.disponible_hasta>=now()+interval '7 days') AND (d.necesita_antes IS NULL OR d.necesita_antes>now()+interval '7 days') AND (u.departamento,u.provincia,u.distrito)=(v.zona_departamento,v.zona_provincia,v.zona_distrito) AND pr.grupo_compatibilidad=v.grupo_compatibilidad AND (NOT pr.requiere_refrigeracion OR v.modo_carga='refrigerado') AND NOT EXISTS(SELECT 1 FROM kuskacarga.cargas_viaje cv WHERE cv.pedido_id=p.id AND (cv.estado<>'cancelada' OR cv.viaje_id=v.id)) ORDER BY p.creado_en,p.id LIMIT 100`, [id], t); }
}
