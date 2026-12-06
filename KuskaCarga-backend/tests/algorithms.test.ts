import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectLoads } from '../src/algorithms/consolidacion.algorithm';
import { matchCandidates } from '../src/algorithms/matching.algorithm';
test('consolidación encuentra combinación exacta sin exceder peso', () => { const c = [{ id: 'a', peso_kg: 700 }, { id: 'b', peso_kg: 600 }, { id: 'c', peso_kg: 400 }]; assert.deepEqual(selectLoads(c, 1000).sort(), ['b', 'c']); });
test('consolidación respeta volumen conocido y no duplica', () => { const c = [{ id: 'a', peso_kg: 700, volumen_m3: 6 }, { id: 'b', peso_kg: 600, volumen_m3: 2 }, { id: 'c', peso_kg: 400, volumen_m3: 2 }]; assert.deepEqual(selectLoads(c, 1000, 4).sort(), ['b', 'c']); });
test('fracciones de peso conservan gramos', () => assert.deepEqual(selectLoads([{ id: 'a', peso_kg: '0.100' }, { id: 'b', peso_kg: '0.200' }], '0.300').sort(), ['a', 'b']));
test('sin capacidad devuelve vacío', () => assert.deepEqual(selectLoads([{ id: 'a', peso_kg: 10 }], 0), []));
test('matching no excede oferta ni demanda', () => { const r = matchCandidates([{ oferta_id: 'o1', demanda_id: 'd1', oferta_libre: '500', demanda_libre: '400', precio_kg_pen: '2.00' }, { oferta_id: 'o1', demanda_id: 'd2', oferta_libre: '500', demanda_libre: '500', precio_kg_pen: '2.00' }, { oferta_id: 'o2', demanda_id: 'd1', oferta_libre: '500', demanda_libre: '400', precio_kg_pen: '2.00' }], 10); assert.deepEqual(r.map(x => x.peso_kg), [400, 100]); });
