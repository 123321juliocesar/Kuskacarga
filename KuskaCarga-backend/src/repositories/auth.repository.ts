import { one, call, rows } from './base.repository';
import { Role } from '../utils/types';
export class AuthRepository {
    profile(id: string) { return one<{
        id: string;
        nombres: string;
        apellidos: string;
        whatsapp: string | null;
        whatsapp_opt_in: boolean;
        activo: boolean;
        roles: Role[];
    }>(`SELECT u.*,ARRAY(SELECT rol FROM kuskacarga.usuarios_roles WHERE usuario_id=u.id ORDER BY rol) roles FROM kuskacarga.usuarios u WHERE id=$1`, [id]); }
    register(id: string, b: {
        nombres: string;
        apellidos: string;
        rol: Role;
        whatsapp?: string | null;
        whatsapp_opt_in: boolean;
    }) { return call('registrar_perfil', [id, b.nombres, b.apellidos, b.rol, b.whatsapp ?? null, b.whatsapp_opt_in]); }
    contact(id: string, whatsapp: string | null, opt: boolean) { return one(`UPDATE kuskacarga.usuarios SET whatsapp=$2,whatsapp_opt_in=$3 WHERE id=$1 RETURNING id,nombres,apellidos,whatsapp,whatsapp_opt_in`, [id, whatsapp, opt]); }
}
