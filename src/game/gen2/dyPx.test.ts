// A drop in pixels (R-165.612, KIT-W3a-q/r 11-28): the lay scales a jump's `dy` by the roll's tempo (T.rise), so 3-1's declared drops
// built 30-40% long (a->b 220 vs 160-180, c->d 328 vs 230-250) and a puff shelf asked 230-250 built 311-330, past the 300 px sight.
// `dyPx: [min, max]` on a jump or double place lays the drop (+) or rise (-) exactly in that band, never scaled by the tempo (gapPx's
// twin); a band the lay cannot hold fails the section by name; a brick that declares none lays exactly as before (the lock).
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { layLocal, planBudget, rngFor } from './pipeline.ts';
import { w1World } from './worlds/w1.ts';
import { generateAllLevels } from '../worldsData.ts';
import type { SectionTemplate } from './types.ts';

const c = generateAllLevels().find((l) => l.id === '1-1')!;
const M = w1World().manifest;
const budget = planBudget(c, M, 'normal');
const tpl = (place: Record<string, unknown>): SectionTemplate => ({
  id: 'dypx-probe', name: 'one drop', archetypes: 'any', phases: ['sho'], difficulty: 3,
  pieces: [
    { key: 'a', shape: 'bank', w: [300, 300], place: { kind: 'start' } },
    { key: 'b', shape: 'bank', w: [300, 300], place: { after: 'a', ...place } as never },
  ],
  entry: { piece: 'a', kind: 'ground' }, exit: { piece: 'b', kind: 'ground' }, exitDy: 0, sockets: [], mirrorable: false,
});
type Tempo = { gap: number; gapMax: number; rise: number };
const lay = (t: SectionTemplate, k: number, tempo?: Tempo) => layLocal(t, budget, rngFor(31, k), false, { pitDepth: M.pitDepth, ...(tempo ? { tempo } : {}) });
const dropsOf = (t: SectionTemplate, tempo?: Tempo) =>
  Array.from({ length: 24 }, (_, k) => { const L = lay(t, k, tempo); const [a, b] = L.pieces; return Math.round(b.y - a.y); });
const FAST: Tempo = { gap: 1, gapMax: 1, rise: 1.35 }, SLOW: Tempo = { gap: 1, gapMax: 1, rise: 0.7 };

test('dyPx lays a drop inside its pixel band on every stream, whatever the roll tempo (planted: a fast-rise roll, 3-1 puff shelf 230-250)', () => {
  for (const place of [{ kind: 'jump', dyPx: [230, 250], share: [0.3, 0.3] }, { kind: 'jump', dyPx: [160, 180], gapPx: [40, 60] }, { kind: 'double', dyPx: [230, 250], gapPx: [120, 140] }]) {
    const [lo, hi] = place.dyPx as [number, number];
    for (const tempo of [undefined, FAST, SLOW]) {
      const d = dropsOf(tpl(place), tempo);
      assert.ok(d.every((x) => x >= lo && x <= hi), `${JSON.stringify(place)} tempo ${JSON.stringify(tempo)}: drops ${d.join(', ')} not all in ${lo}-${hi}`);
    }
  }
});
test('the same drop by dy moves with the roll tempo (the defect: why a dy band cannot hold the depth)', () => {
  const fast = dropsOf(tpl({ kind: 'jump', dy: [230, 250], share: [0.3, 0.3] }), FAST);
  assert.ok(fast.every((x) => x > 300), `dy 230-250 at rise 1.35 lays ${fast.join(', ')}: past the band (the 311-330 KIT-W3a-q saw)`);
});
test('dyPx draws once, as a dy band does: the stream after it, so the gap and every later roll, is the same as dy at tempo 1', () => {
  for (let k = 0; k < 12; k++) {
    const A = lay(tpl({ kind: 'jump', dyPx: [230, 250], share: [0.2, 0.6] }), k, { gap: 1, gapMax: 1, rise: 1 });
    const B = lay(tpl({ kind: 'jump', dy: [230, 250], share: [0.2, 0.6] }), k, { gap: 1, gapMax: 1, rise: 1 });
    assert.deepEqual(A.pieces.map((p) => [p.x, p.y, p.w]), B.pieces.map((p) => [p.x, p.y, p.w]), `stream ${k}`);
  }
});
test('a dyPx band the lay cannot hold fails the section by name, and dy with dyPx is refused', () => {
  assert.throws(() => dropsOf(tpl({ kind: 'jump', dyPx: [-600, -580] })), /dyPx -600--580 is past the jump's rise cap/);
  assert.throws(() => dropsOf(tpl({ kind: 'jump', dy: [200, 210], dyPx: [230, 250] })), /declares both dy and dyPx/);
});
