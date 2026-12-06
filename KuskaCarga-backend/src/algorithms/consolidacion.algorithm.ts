export interface Candidate {
    id: string;
    peso_kg: string | number;
    volumen_m3?: string | number | null;
}
export const grams = (n: string | number) => Math.round(Number(n) * 1000);
/** Heurística de mochila acotada: maximiza peso sin exceder volumen, conserva alternativas por peso.
 * No garantiza óptimo global; SQL valida de nuevo la capacidad y compatibilidad. */
export function selectLoads(candidates: Candidate[], capacity: string | number, volume: string | number | null = null) {
    const max = grams(capacity), maxVol = volume == null ? Infinity : grams(volume);
    if (max <= 0)
        return [];
    const sorted = [...candidates].sort((a, b) => grams(b.peso_kg) - grams(a.peso_kg) || a.id.localeCompare(b.id)).slice(0, 100);
    let states = new Map<number, {
        ids: string[];
        vol: number;
    }>([[0, { ids: [], vol: 0 }]]);
    for (const c of sorted) {
        const w = grams(c.peso_kg), v = c.volumen_m3 == null ? 0 : grams(c.volumen_m3);
        if (w <= 0 || v < 0)
            continue;
        for (const [sum, s] of [...states]) {
            const total = sum + w, nextVol = s.vol + v;
            if (total > max || nextVol > maxVol)
                continue;
            const prev = states.get(total);
            if (!prev || prev.vol > nextVol)
                states.set(total, { ids: [...s.ids, c.id], vol: nextVol });
        }
        if (states.has(max))
            return states.get(max)!.ids;
        if (states.size > 5000) {
            states = new Map([...states].sort((a, b) => b[0] - a[0]).slice(0, 4999));
            states.set(0, { ids: [], vol: 0 });
        }
    }
    let best = 0;
    for (const k of states.keys())
        if (k > best)
            best = k;
    return states.get(best)!.ids;
}
