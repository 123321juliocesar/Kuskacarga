import { QueryTypes, Transaction } from 'sequelize';
import { db } from '../config/database';
export type Row = Record<string, any>;
export type Bind = unknown[];
export async function rows<T extends object = Row>(sql: string, bind: Bind = [], t?: Transaction): Promise<T[]> { return db.query<T>(sql, { bind, type: QueryTypes.SELECT, transaction: t }); }
export async function one<T extends object = Row>(sql: string, bind: Bind = [], t?: Transaction): Promise<T | null> { return (await rows<T>(sql, bind, t))[0] ?? null; }
export async function exec(sql: string, bind: Bind = [], t?: Transaction): Promise<void> { await db.query(sql, { bind, transaction: t }); }
export async function lock(t: Transaction) { await rows('SELECT pg_advisory_xact_lock(4271001)', [], t); }
// Nombres de funciones cerrados: nunca se toma un identificador desde HTTP.
const functions = { registrar_perfil: 6, aceptar_coincidencia: 2, crear_viaje: 6, asignar_pedido: 3, programar_viaje: 6, confirmar_recojo: 2, cancelar_pedido: 2, cambiar_viaje: 3, marcar_aviso_leido: 2, marcar_todos_avisos_leidos: 1, crear_recordatorio_personal: 5, publicar_recomendacion: 2, materializar_recordatorios: 1, crear_aviso: 7 } as const;
export async function call(name: keyof typeof functions, args: Bind, t?: Transaction): Promise<any> { if (args.length !== functions[name])
    throw Error('Argumentos SQL incorrectos'); return (await one(`SELECT kuskacarga.${name}(${args.map((_, i) => '$' + (i + 1)).join(',')}) AS resultado`, args, t))?.resultado ?? null; }
