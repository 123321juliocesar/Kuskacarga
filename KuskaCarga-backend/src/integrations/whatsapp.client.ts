import { env } from '../config/env';
export class WhatsAppFailure extends Error {
    constructor(message: string, public retry: boolean) { super(message); }
}
export class WhatsAppClient {
    async send(to: string, title: string, message: string): Promise<string> {
        const clean = (s: string) => s.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
        let response: Response;
        try {
            response = await fetch(`https://graph.facebook.com/${env.WHATSAPP_GRAPH_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: to.replace(/^\+/, ''), type: 'template', template: { name: env.WHATSAPP_TEMPLATE, language: { code: env.WHATSAPP_LANGUAGE }, components: [{ type: 'body', parameters: [{ type: 'text', text: clean(title).slice(0, 120) }, { type: 'text', text: clean(message).slice(0, 900) }] }] } }), signal: AbortSignal.timeout(15000) });
        }
        catch {
            throw new WhatsAppFailure('Resultado incierto (red/timeout). Revisar antes de reenviar.', false);
        }
        if (!response.ok)
            throw new WhatsAppFailure(`Meta HTTP ${response.status}`, response.status === 429);
        const body = await response.json().catch(() => null) as any;
        const id = body?.messages?.[0]?.id;
        if (typeof id !== 'string')
            throw new WhatsAppFailure('Respuesta sin identificador; resultado incierto', false);
        return id;
    }
}
