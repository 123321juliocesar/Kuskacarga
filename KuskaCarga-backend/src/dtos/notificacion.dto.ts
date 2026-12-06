import { z } from 'zod';
import { text, future, uuid } from './common.dto';
export const preferencesDto = z.object({ whatsapp_comercial: z.boolean(), whatsapp_logistica: z.boolean(), whatsapp_verificacion: z.boolean(), whatsapp_mercado: z.boolean(), whatsapp_personal: z.boolean(), whatsapp_sistema: z.boolean() }).strict();
export const recordatorioDto = z.object({ titulo: text(120), mensaje: text(500), fecha: future, idempotencia: uuid }).strict();
export const recurrenteDto = z.object({ titulo: text(120), mensaje: text(500), frecuencia: z.enum(['diaria', 'semanal', 'mensual']), proxima_en: future }).strict();
