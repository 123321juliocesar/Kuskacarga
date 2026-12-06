import { app } from './app';
import { db } from './config/database';
import { env } from './config/env';
import { one } from './repositories/base.repository';
async function main() { await db.authenticate(); await one('SELECT 1 FROM kuskacarga.roles LIMIT 1'); const server = app.listen(env.PORT, '0.0.0.0', () => console.log(`KuskaCarga API puerto ${env.PORT}`)); let closing = false; for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.on(signal, () => { if (closing)
        return; closing = true; const timer = setTimeout(() => process.exit(1), 10000); timer.unref(); server.close(async () => { await db.close(); clearTimeout(timer); }); }); }
main().catch(e => { console.error('No se pudo iniciar. Comprueba DATABASE_URL, TLS y esquema kuskacarga.', e?.name); process.exitCode = 1; });
