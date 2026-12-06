import 'dotenv/config';
import { z } from 'zod';
const bool = z.enum(['true', 'false']).default('false').transform(v => v === 'true');
export const env = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3000), NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    CORS_ORIGINS: z.string().default('http://localhost:5173'), SUPABASE_URL: z.string().url(), SUPABASE_PUBLISHABLE_KEY: z.string().min(1), DATABASE_URL: z.string().min(1), DATABASE_CA_FILE: z.string().optional(), DATABASE_SSL: z.enum(['true', 'false']).default('true').transform(v => v === 'true'),
    AI_ENABLED: bool, OPENAI_API_KEY: z.string().optional(), OPENAI_MODEL: z.string().default('gpt-4.1-mini'),
    WHATSAPP_ENABLED: bool, WHATSAPP_ACCESS_TOKEN: z.string().optional(), WHATSAPP_PHONE_NUMBER_ID: z.string().optional(), WHATSAPP_GRAPH_VERSION: z.string().regex(/^v\d+\.\d+$/).default('v23.0'), WHATSAPP_TEMPLATE: z.string().default('kuskacarga_aviso'), WHATSAPP_LANGUAGE: z.string().default('es_PE'), WHATSAPP_APP_SECRET: z.string().optional(), WHATSAPP_VERIFY_TOKEN: z.string().optional(),
    WORKER_INTERVAL_MS: z.coerce.number().int().min(5000).default(30000), MATCH_INTERVAL_MS: z.coerce.number().int().min(30000).default(300000)
}).superRefine((e, c) => { if (!e.DATABASE_SSL && (e.NODE_ENV === 'production' || !['localhost', '127.0.0.1'].includes(new URL(e.DATABASE_URL).hostname)))
    c.addIssue({ code: 'custom', message: 'TLS obligatorio fuera de PostgreSQL local' }); if (e.AI_ENABLED && !e.OPENAI_API_KEY)
    c.addIssue({ code: 'custom', message: 'OPENAI_API_KEY requerido' }); if (e.WHATSAPP_ENABLED && (!e.WHATSAPP_ACCESS_TOKEN || !e.WHATSAPP_PHONE_NUMBER_ID || !e.WHATSAPP_APP_SECRET || !e.WHATSAPP_VERIFY_TOKEN))
    c.addIssue({ code: 'custom', message: 'Completa credenciales y webhook de WhatsApp' }); }).parse(process.env);
