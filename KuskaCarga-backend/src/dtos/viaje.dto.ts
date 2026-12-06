import { z } from 'zod';
import { uuid, text, future, money } from './common.dto';
export const viajeDto = z.object({ vehiculo_id: uuid, empresa_id: uuid, zona_id: uuid, modo_carga: z.enum(['ambiente', 'refrigerado']), grupo_compatibilidad: text(60) }).strict();
export const asignarDto = z.object({ pedido_id: uuid }).strict();
export const programarDto = z.object({ salida: future, llegada: future, espacio_verificado: z.literal(true), costo_transporte_pen: money }).strict().refine(v => Date.parse(v.llegada) > Date.parse(v.salida), 'Llegada posterior a salida');
export const estadoViajeDto = z.object({ estado: z.enum(['en_ruta', 'completado', 'cancelado']) }).strict();
