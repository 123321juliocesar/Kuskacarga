import { env } from '../config/env';
import { AppError } from '../utils/errors';
export class OpenAIClient {
    async json(system: string, input: unknown): Promise<unknown> { if (!env.AI_ENABLED)
        throw new AppError(503, 'AI_DISABLED', 'Activa la IA en la configuración del servidor'); try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: env.OPENAI_MODEL, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(input) }], response_format: { type: 'json_object' }, temperature: 0, max_tokens: 1400 }), signal: AbortSignal.timeout(25000) });
        if (!res.ok)
            throw Error('HTTP ' + res.status);
        const data = await res.json() as any;
        return JSON.parse(data.choices[0].message.content);
    }
    catch {
        throw new AppError(502, 'AI_UNAVAILABLE', 'No se pudo obtener una respuesta válida de IA. Intenta nuevamente o usa el formulario manual.');
    } }
}
