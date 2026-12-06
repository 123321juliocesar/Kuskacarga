import { z } from 'zod';
import { text, phone } from './common.dto';
export const profileDto = z.object({ nombres: text(100), apellidos: text(100), rol: z.enum(['PRODUCTOR', 'COMPRADOR', 'TRANSPORTISTA']), whatsapp: phone.nullable().optional(), whatsapp_opt_in: z.boolean().default(false) }).strict().refine(v => !v.whatsapp_opt_in || !!v.whatsapp, 'WhatsApp requerido para consentimiento');
export const contactDto = z.object({ whatsapp: phone.nullable(), whatsapp_opt_in: z.boolean() }).strict().refine(v => !v.whatsapp_opt_in || !!v.whatsapp, 'WhatsApp requerido');
export const credentialsDto = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128) }).strict();
export const refreshDto = z.object({ refresh_token: z.string().min(1).max(4096) }).strict();
