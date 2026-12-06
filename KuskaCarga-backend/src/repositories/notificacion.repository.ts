import { rows, one, call, exec } from './base.repository';
import { insert } from './entity.repository';
import { Page } from '../utils/types';
export class NotificacionRepository {
    list(id: string, p: Page) { return rows(`SELECT * FROM kuskacarga.v_bandeja_notificaciones WHERE usuario_id=$1 ORDER BY programada_en DESC,id LIMIT $2 OFFSET $3`, [id, p.limit, p.offset]); }
    unread(id: string) { return one(`SELECT count(*)::integer total FROM kuskacarga.v_bandeja_notificaciones WHERE usuario_id=$1 AND no_leida`, [id]); }
    read(id: string, notice: string) { return call('marcar_aviso_leido', [id, notice]); }
    readAll(id: string) { return call('marcar_todos_avisos_leidos', [id]); }
    preferences(id: string) { return one('SELECT * FROM kuskacarga.preferencias_notificacion WHERE usuario_id=$1', [id]); }
    updatePrefs(id: string, b: Record<string, boolean>) { return one(`UPDATE kuskacarga.preferencias_notificacion SET whatsapp_comercial=$2,whatsapp_logistica=$3,whatsapp_verificacion=$4,whatsapp_mercado=$5,whatsapp_personal=$6,whatsapp_sistema=$7 WHERE usuario_id=$1 RETURNING *`, [id, b.whatsapp_comercial, b.whatsapp_logistica, b.whatsapp_verificacion, b.whatsapp_mercado, b.whatsapp_personal, b.whatsapp_sistema]); }
    personal(id: string, b: {
        titulo: string;
        mensaje: string;
        fecha: string;
        idempotencia: string;
    }) { return call('crear_recordatorio_personal', [id, b.titulo, b.mensaje, b.fecha, b.idempotencia]); }
    personalList(id: string, p: Page) { return rows(`SELECT id,titulo,mensaje,programada_en,estado,clave_evento FROM kuskacarga.notificaciones WHERE usuario_id=$1 AND tipo='recordatorio_personal' AND canal='app' ORDER BY programada_en DESC,id LIMIT $2 OFFSET $3`, [id, p.limit, p.offset]); }
    cancelPersonal(id: string, notice: string) { return rows(`UPDATE kuskacarga.notificaciones n SET estado='cancelada' WHERE n.usuario_id=$1 AND n.tipo='recordatorio_personal' AND n.programada_en>now() AND n.estado IN ('pendiente','fallida') AND n.clave_evento=(SELECT clave_evento FROM kuskacarga.notificaciones WHERE id=$2 AND usuario_id=$1 AND tipo='recordatorio_personal') RETURNING n.id`, [id, notice]); }
    recurrentes(id: string, p: Page) { return rows('SELECT * FROM kuskacarga.recordatorios_recurrentes WHERE usuario_id=$1 ORDER BY proxima_en,id LIMIT $2 OFFSET $3', [id, p.limit, p.offset]); }
    recurrente(id: string, b: Record<string, unknown>) { return insert('recordatorios_recurrentes', { ...b, usuario_id: id }); }
    cancelRecurrente(id: string, rec: string) { return one('UPDATE kuskacarga.recordatorios_recurrentes SET activo=false WHERE id=$2 AND usuario_id=$1 RETURNING id,activo', [id, rec]); }
    async materialize() { return call('materializar_recordatorios', [100]); }
    claim() { return rows('SELECT * FROM kuskacarga.reclamar_whatsapp(25)'); }
    authorized(id: string) { return one(`SELECT n.id,n.titulo,n.mensaje,n.intentos,u.whatsapp FROM kuskacarga.notificaciones n JOIN kuskacarga.usuarios u ON u.id=n.usuario_id WHERE n.id=$1 AND n.estado='procesando' AND kuskacarga.whatsapp_habilitado(n.usuario_id,n.categoria) AND NOT EXISTS(SELECT 1 FROM kuskacarga.viajes v WHERE v.id=n.viaje_id AND v.estado='cancelado' AND n.tipo<>'cancelacion')`, [id]); }
    sent(id: string, provider: string) { return exec(`UPDATE kuskacarga.notificaciones SET estado='enviada',proveedor_id=$2,enviado_en=now(),ultimo_error=NULL WHERE id=$1 AND estado='procesando'`, [id, provider]); }
    failed(id: string, message: string, retry: boolean) { return exec(`UPDATE kuskacarga.notificaciones SET estado='fallida',ultimo_error=$2,siguiente_intento_en=CASE WHEN $3::boolean THEN now()+make_interval(secs=>60*power(2,intentos)::integer) ELSE NULL END,intentos=CASE WHEN $3::boolean THEN intentos ELSE 5 END WHERE id=$1 AND estado='procesando'`, [id, message, retry]); }
    cancelled(id: string) { return exec(`UPDATE kuskacarga.notificaciones SET estado='cancelada' WHERE id=$1 AND estado='procesando'`, [id]); }
    recover() { return exec(`UPDATE kuskacarga.notificaciones SET estado='fallida',intentos=5,ultimo_error='Envío incierto: revisar manualmente antes de reintentar' WHERE canal='whatsapp' AND estado='procesando' AND reclamada_en<now()-interval '15 minutes'`); }
    summary() { return rows('SELECT * FROM kuskacarga.v_notificaciones_pendientes_admin'); }
    failures(p: Page) { return rows(`SELECT id,tipo,categoria,estado,intentos,ultimo_error,programada_en,proveedor_id FROM kuskacarga.notificaciones WHERE canal='whatsapp' AND estado='fallida' ORDER BY programada_en DESC,id LIMIT $1 OFFSET $2`, [p.limit, p.offset]); }
    // El estado 'read' de Meta es entrega, no lectura de bandeja app.
    delivery(provider: string, status: string) { return exec(`UPDATE kuskacarga.notificaciones SET estado=CASE WHEN $2 IN ('delivered','read') THEN 'entregada' WHEN $2='failed' AND estado='enviada' THEN 'fallida' ELSE estado END,ultimo_error=CASE WHEN $2='failed' AND estado='enviada' THEN 'Proveedor reportó fallo de entrega' ELSE ultimo_error END,intentos=CASE WHEN $2='failed' AND estado='enviada' THEN 5 ELSE intentos END WHERE proveedor_id=$1 AND estado IN ('enviada','entregada','fallida')`, [provider, status]); }
}
