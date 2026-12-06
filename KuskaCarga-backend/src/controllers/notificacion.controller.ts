import { NotificacionService } from '../services/notificacion.service';
import { endpoint, listing, listingId } from './base.controller';
import { empty } from '../dtos/common.dto';
import { preferencesDto, recordatorioDto, recurrenteDto } from '../dtos/notificacion.dto';
const s = new NotificacionService();
export const controller = {
    get_notificaciones: listing((a, p) => s.list(a, p)),
    get_notificaciones_no_leidas: endpoint(empty, (a, b, id) => s.unread(a), 200),
    post_notificaciones_leer_todas: endpoint(empty, (a, b, id) => s.readAll(a), 200),
    post_notificaciones_id_leer: endpoint(empty, (a, b, id) => s.read(a, id), 200),
    get_notificaciones_preferencias: endpoint(empty, (a, b, id) => s.preferences(a), 200),
    put_notificaciones_preferencias: endpoint(preferencesDto, (a, b, id) => s.updatePrefs(a, b), 200),
    get_recordatorios: listing((a, p) => s.personalList(a, p)),
    post_recordatorios: endpoint(recordatorioDto, (a, b, id) => s.personal(a, b), 201),
    delete_recordatorios_id: endpoint(empty, (a, b, id) => s.cancelPersonal(a, id), 200),
    get_recordatorios_recurrentes: listing((a, p) => s.recurrentes(a, p)),
    post_recordatorios_recurrentes: endpoint(recurrenteDto, (a, b, id) => s.recurrente(a, b), 201),
    delete_recordatorios_recurrentes_id: endpoint(empty, (a, b, id) => s.cancelRecurrente(a, id), 200),
    get_admin_notificaciones_resumen: endpoint(empty, (a, b, id) => s.summary(), 200),
    get_admin_notificaciones_fallidas: listing((a, p) => s.failures(a, p)),
};
