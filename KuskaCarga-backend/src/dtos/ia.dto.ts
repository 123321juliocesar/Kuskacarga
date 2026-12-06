import { z } from 'zod';
import { text, uuid } from './common.dto';
export const interpretarDto = z.object({ tipo: z.enum(['oferta', 'demanda', 'recordatorio']), texto: text(3000) }).strict();
// Contrato de salida del proveedor: solo sugerencias, nunca IDs ni permisos.
export const interpretacionDto = z.object({ producto: z.string().max(120).nullable(), peso_kg: z.number().positive().nullable(), precio_kg_pen: z.number().positive().nullable(), ubicacion: z.string().max(300).nullable(), fecha_limite: z.string().nullable(), titulo: z.string().max(120).nullable(), mensaje: z.string().max(500).nullable(), fecha_recordatorio: z.string().nullable(), campos_faltantes: z.array(z.string().max(80)).max(20) }).strict();
export const recomendacionDto = z.object({ producto_id: uuid, destinatario_rol: z.enum(['PRODUCTOR', 'COMPRADOR']) }).strict();
export const recomendacionSalidaDto = z.object({ titulo: text(120), mensaje: text(1000) }).strict();
