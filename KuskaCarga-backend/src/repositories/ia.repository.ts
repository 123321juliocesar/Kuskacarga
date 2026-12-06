import { rows, one, call } from './base.repository';
import { insert } from './entity.repository';
import { Actor, Page, admin } from '../utils/types';
export class IARepository {
    interpretacion(b: Record<string, unknown>) { return insert('interpretaciones_ia', b); }
    interpretaciones(a: Actor, p: Page) { return rows(`SELECT * FROM kuskacarga.interpretaciones_ia WHERE usuario_id=$1 ORDER BY creado_en DESC,id LIMIT $2 OFFSET $3`, [a.id, p.limit, p.offset]); }
    reject(a: Actor, id: string) { return one(`UPDATE kuskacarga.interpretaciones_ia SET estado='rechazada' WHERE id=$1 AND usuario_id=$2 AND estado='pendiente' RETURNING id,estado`, [id, a.id]); }
    indicadores(id: string) { return one(`SELECT m.*, (SELECT coalesce(sum(v.vendido_kg),0) FROM kuskacarga.v_ventas_diarias v WHERE v.producto_id=m.producto_id AND v.dia BETWEEN ((now() AT TIME ZONE 'America/Lima')::date-29) AND (now() AT TIME ZONE 'America/Lima')::date) vendido_30d_kg,(SELECT coalesce(sum(v.demanda_registrada_kg),0) FROM kuskacarga.v_demanda_diaria v WHERE v.producto_id=m.producto_id AND v.dia BETWEEN ((now() AT TIME ZONE 'America/Lima')::date-29) AND (now() AT TIME ZONE 'America/Lima')::date) demanda_30d_kg,((now() AT TIME ZONE 'America/Lima')::date-29)::text periodo_desde,(now() AT TIME ZONE 'America/Lima')::date::text periodo_hasta FROM kuskacarga.v_mercado_productos m WHERE producto_id=$1`, [id]); }
    recomendacion(b: Record<string, unknown>) { return insert('recomendaciones_ia', b); }
    recomendaciones(a: Actor, p: Page) { return rows(`SELECT * FROM kuskacarga.recomendaciones_ia WHERE ($1::boolean OR (publicada_en IS NOT NULL AND destinatario_rol=ANY($2::text[]))) ORDER BY creado_en DESC,id LIMIT $3 OFFSET $4`, [admin(a), a.roles, p.limit, p.offset]); }
    publish(a: Actor, id: string) { return call('publicar_recomendacion', [a.id, id]); }
}
