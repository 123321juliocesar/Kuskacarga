import { grams } from './consolidacion.algorithm';
export interface MatchCandidate {
    oferta_id: string;
    demanda_id: string;
    oferta_libre: string;
    demanda_libre: string;
    precio_kg_pen: string;
}
/** FIFO según orden de repositorio. Descuenta también propuestas pendientes para no saturar el mercado. */
export function matchCandidates(candidates: MatchCandidate[], limit: number) { const offers = new Map<string, number>(), demands = new Map<string, number>(); const result: {
    oferta_id: string;
    demanda_id: string;
    peso_kg: number;
    precio_kg_pen: string;
}[] = []; for (const c of candidates) {
    const o = offers.get(c.oferta_id) ?? grams(c.oferta_libre), d = demands.get(c.demanda_id) ?? grams(c.demanda_libre), w = Math.min(o, d);
    if (w <= 0)
        continue;
    result.push({ oferta_id: c.oferta_id, demanda_id: c.demanda_id, peso_kg: w / 1000, precio_kg_pen: c.precio_kg_pen });
    offers.set(c.oferta_id, o - w);
    demands.set(c.demanda_id, d - w);
    if (result.length >= limit)
        break;
} return result; }
