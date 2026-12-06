export type Role = 'PRODUCTOR'|'COMPRADOR'|'TRANSPORTISTA'|'ADMIN';
export type Row = Record<string, any>;
export interface Profile {id:string;nombres:string;apellidos:string;roles:Role[];activo:boolean;whatsapp:string|null;whatsapp_opt_in:boolean}
export interface Session {access_token:string;refresh_token:string;expires_at?:number}
export interface Me {id:string;perfil:Profile|null}
export const roleNames:Record<Role,string>={PRODUCTOR:'Productor',COMPRADOR:'Comprador',TRANSPORTISTA:'Transportista',ADMIN:'Administrador'};
