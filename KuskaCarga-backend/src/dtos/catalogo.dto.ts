import { z } from 'zod';
import { text, locationDto, weight, date } from './common.dto';
export const empresaDto = z.object({ razon_social: text(), ruc: z.string().regex(/^\d{11}$/).nullable().optional(), tipo: z.enum(['restaurante', 'fabrica', 'mercado', 'hotel', 'comerciante', 'otro']), ubicacion: locationDto }).strict();
export const transportistaDto = z.object({ dni: z.string().regex(/^\d{8}$/), licencia: text(50).nullable().optional() }).strict();
export const vehiculoDto = z.object({ placa: text(15).transform(v => v.toUpperCase()), tipo: text(60), marca: text(60).nullable().optional(), capacidad_kg: weight, capacidad_m3: weight.nullable().optional(), refrigerado: z.boolean().default(false) }).strict();
export const disponibilidadDto = z.object({ desde: date, hasta: date }).strict().refine(v => Date.parse(v.hasta) > Math.max(Date.parse(v.desde), Date.now()), 'Intervalo inválido');
export const productoDto = z.object({ nombre: text(100), categoria: text(60), grupo_compatibilidad: text(60), requiere_refrigeracion: z.boolean().default(false) }).strict();
