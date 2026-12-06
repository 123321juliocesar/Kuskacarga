import { env } from '../config/env';
import { db } from '../config/database';
import { NotificacionRepository } from '../repositories/notificacion.repository';
import { WhatsAppClient, WhatsAppFailure } from '../integrations/whatsapp.client';
import { ComercialService } from '../services/comercial.service';
const notices = new NotificacionRepository(), wa = new WhatsAppClient(), commercial = new ComercialService();
let stopped = false;
let lastMatch = 0;
let timer: NodeJS.Timeout | undefined;
let wake: (() => void) | undefined;
function sleep(ms: number) { return new Promise<void>(resolve => { wake = resolve; timer = setTimeout(resolve, ms); }); }
async function tick() { await notices.materialize(); if (Date.now() - lastMatch >= env.MATCH_INTERVAL_MS) {
    await commercial.generate(30);
    lastMatch = Date.now();
} if (!env.WHATSAPP_ENABLED)
    return; await notices.recover(); for (const n of await notices.claim()) {
    if (stopped)
        break;
    const current = await notices.authorized(n.id);
    if (!current) {
        await notices.cancelled(n.id);
        continue;
    }
    try {
        const id = await wa.send(current.whatsapp, current.titulo, current.mensaje ?? 'Consulta tu plataforma KuskaCarga.');
        await notices.sent(n.id, id);
    }
    catch (e) {
        await notices.failed(n.id, e instanceof WhatsAppFailure ? e.message : 'Resultado incierto; revisión manual', e instanceof WhatsAppFailure && e.retry);
    }
} }
async function main() { await db.authenticate(); console.log('Worker activo. WhatsApp: ' + (env.WHATSAPP_ENABLED ? 'habilitado' : 'desactivado')); while (!stopped) {
    try {
        await tick();
    }
    catch (e) {
        console.error('Error en ciclo worker', e instanceof Error ? e.name : 'unknown');
    }
    if (!stopped)
        await sleep(env.WORKER_INTERVAL_MS);
} await db.close(); }
for (const signal of ['SIGINT', 'SIGTERM'] as const)
    process.on(signal, () => { stopped = true; if (timer)
        clearTimeout(timer); wake?.(); });
main().catch(() => { console.error('No se pudo iniciar worker'); process.exitCode = 1; });
