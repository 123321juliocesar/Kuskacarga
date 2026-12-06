export type Role = 'PRODUCTOR' | 'COMPRADOR' | 'TRANSPORTISTA' | 'ADMIN';
export interface Actor {
    id: string;
    roles: Role[];
    perfil: boolean;
}
export const admin = (a: Actor) => a.roles.includes('ADMIN');
export type Page = {
    limit: number;
    offset: number;
};
// PostgreSQL NUMERIC se mantiene como string para preservar precisión monetaria.
export type Decimal = string;
