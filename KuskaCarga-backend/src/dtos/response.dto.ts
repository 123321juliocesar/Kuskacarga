import { Role } from '../utils/types';
/** DTOs de salida públicos. No incluyen contraseñas, DNI de terceros ni campos internos de Auth. */
export interface PerfilResponse {
    id: string;
    nombres: string;
    apellidos: string;
    whatsapp: string | null;
    whatsapp_opt_in: boolean;
    activo: boolean;
    roles: Role[];
}
export function perfilResponse(row: PerfilResponse | null): PerfilResponse | null { if (!row)
    return null; const { id, nombres, apellidos, whatsapp, whatsapp_opt_in, activo, roles } = row; return { id, nombres, apellidos, whatsapp, whatsapp_opt_in, activo, roles }; }
export interface ApiResponse<T> {
    data: T;
}
export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
        requestId?: string;
        details?: unknown;
    };
}
