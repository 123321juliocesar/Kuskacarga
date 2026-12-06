import { z } from 'zod';
import { uuid, weight, price, locationDto, future, text, money } from './common.dto';
export const ofertaDto = z.object({ producto_id: uuid, ubicacion: locationDto, peso_kg: weight, precio_kg_pen: price, volumen_m3: weight.nullable().optional(), disponible_hasta: future.nullable().optional(), texto_original: text(3000).optional(), interpretacion_id: uuid.optional() }).strict();
export const updateOfertaDto = ofertaDto.omit({ texto_original: true, interpretacion_id: true });
export const demandaDto = z.object({ empresa_id: uuid, producto_id: uuid, peso_kg: weight, precio_max_kg_pen: price, necesita_antes: future.nullable().optional(), frecuencia: z.enum(['unica', 'semanal', 'mensual']).default('unica'), interpretacion_id: uuid.optional() }).strict();
export const matchingDto = z.object({ limite: z.number().int().min(1).max(100).default(30) }).strict();
export const ahorroDto = z.object({ costo_individual_estimado_pen: money.refine(v => v > 0) }).strict();
