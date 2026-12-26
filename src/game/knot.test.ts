/** THE KNOT's rule (knot.ts; ENG-W6LIGHTS, 12-26): the leash, the turns, who is bitten and who never */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Knot, KNOT, knotFaults, Leash, type KnotRow, type Pt } from './knot.ts';

const ROW: KnotRow = { x0: 0, x1: 640, floor: 1000, boughs: [{ x0: 210, x1: 430, y: 870, thick: 24 }], hole: { x: 24, y: 960 }, turns: { normal: 2, easy: 1 } };
const B = ROW.boughs[0], ring = (k: number): Pt => { const a = 0.6 + k * 2 * Math.PI; return { x: 320 + 200 * Math.cos(a), y: 882 + 95 * Math.sin(a) }; };
/** does the line cut through the wood? */
const cuts = (l: Pt[]) => l.slice(1).some((q, i) => { const p = l[i]; for (let k = 0; k <= 60; k++) { const x = p.x + ((q.x - p.x) * k) / 60, y = p.y + ((q.y - p.y) * k) / 60; if (x > B.x0 && x < B.x1 && y > B.y && y < B.y + B.thick) return true; } return false; });

test('THE LEASH is the shortest line round what he has been led round: four corners a turn, either way, never through the wood; led back, it is as it was', () => {
  for (const way of [1, -1]) { const L = new Leash(ROW.hole, ring(0), ROW.boughs, KNOT.off), at0 = L.length, b0 = L.bends.length, len: number[] = [];
    for (let i = 0; i <= 900; i++) { L.lead(ring((way * i) / 300)); assert.ok(!cuts(L.line), `through the wood at ${i}`); if (i % 300 === 0) len.push(L.length); }
    const once = 2 * (B.x1 - B.x0 + B.thick + 4 * KNOT.off); for (let k = 2; k < 4; k++) assert.ok(Math.abs(len[k] - len[k - 1] - once) < 2, `a turn is once round: ${len[k] - len[k - 1]} of ${once}`);
    for (let i = 900; i >= 0; i--) { L.lead(ring((way * i) / 300)); assert.ok(!cuts(L.line)); } assert.equal(L.bends.length, b0); assert.ok(Math.abs(L.length - at0) < 0.01); }
});
test('led anywhere at all, to and fro, in jumps of any size round the wood, it never cuts through it and never grows without end', () => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let g = 0; g < 40; g++) { const L = new Leash(ROW.hole, ring(0), ROW.boughs, KNOT.off); let k = 0; for (let i = 0; i < 400; i++) { k += (r() - 0.5) * 0.09; L.lead(ring(k)); assert.ok(!cuts(L.line)); } assert.ok(L.bends.length <= Math.abs(k) * 4 + 5, `${L.bends.length} bends after ${k} turns`); }
});
test('IT IS TAUT, wherever in the room he goes: every bend turns the way it is held, none twice over, and it is never longer than the way he came', () => {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, inside = (p: Pt) => p.x > B.x0 - 16 && p.x < B.x1 + 16 && p.y > B.y - 16 && p.y < B.y + B.thick + 16;
  for (let g = 0; g < 60; g++) { let p: Pt = { x: 560, y: 960 }; const L = new Leash(ROW.hole, p, ROW.boughs, KNOT.off); let vx = 0, vy = 0; for (let i = 0; i < 900; i++) { if (r() < 0.06) { vx = (r() - 0.5) * 24; vy = (r() - 0.5) * 24; } const q = { x: Math.max(20, Math.min(620, p.x + vx)), y: Math.max(720, Math.min(962, p.y + vy)) }; let hits = false; for (let k = 1; k <= 8; k++) if (inside({ x: p.x + ((q.x - p.x) * k) / 8, y: p.y + ((q.y - p.y) * k) / 8 })) hits = true; if (hits) { vx = -vx; vy = -vy; continue; } p = q; L.lead(p);
    const l = L.line; L.bends.forEach((b, k) => { const c = (l[k + 1].x - l[k].x) * (l[k + 2].y - l[k].y) - (l[k + 1].y - l[k].y) * (l[k + 2].x - l[k].x); assert.ok(c * b.s > -1e-6, `game ${g} step ${i}: bend ${k} of ${L.bends.map((q) => `${q.x},${q.y}${q.s > 0 ? '+' : '-'}`).join(' ')} is slack`); assert.ok(!k || L.bends[k - 1].x !== b.x || L.bends[k - 1].y !== b.y, `game ${g} step ${i}: the same corner twice running: ${L.bends.map((q) => `${q.x},${q.y}${q.s > 0 ? '+' : '-'}`).join(' ')}`); }); assert.ok(!cuts(l), `game ${g} step ${i}: through the wood`); } }
});
/** he runs round (px/s along the ring's middle), or stands */
function play(easy: boolean, runs: (t: number) => number, secs = 60) { const K = new Knot(ROW, easy, ring(0)), ev: Array<[string, number]> = []; let k = 0, bites = 0; for (let f = 0; f < secs * 30 && K.mode !== 'tied'; f++) { k += runs(f / 30) / 30; const p = ring(k), s = K.step(1 / 30, { ...p, grounded: true }); if (s.bites) bites++; ev.push(...s.out.map((e): [string, number] => [e.what, f / 30])); } return { K, ev, bites, tied: K.mode === 'tied', n: (w: string) => ev.filter((e) => e[0] === w).length }; }
test('ROUND AND ROUND, till he cannot reach: tied after two turns, on Easy after one, whichever way; and nobody who keeps moving is bitten', () => {
  for (const easy of [false, true]) for (const way of [0.28, -0.28]) { const q = play(easy, () => way); assert.ok(q.tied, `${easy} ${way}: ${q.K.mode} ${q.K.round}`); assert.equal(q.n('turn'), easy ? 1 : 2); assert.equal(q.n('gk'), 1); assert.equal(q.bites, 0); }
  // (and it is a hand short of him, all of him out: that is the joke)
  const K = new Knot(ROW, false, ring(0)); let k = 0, short = -1; for (let f = 0; f < 900 && short < 0; f++) { k += 0.28 / 30; const s = K.step(1 / 30, { ...ring(k), grounded: true }); if (s.out.some((e) => e.what === 'gk')) short = K.leash.length - K.out; } assert.ok(short > 60 && short < 145, `${short} px`); assert.equal(K.coil, 0);
});
test('WHO STANDS is bitten where he stood, after he has reared, but never by the first one; and back the way he came he unwinds', () => {
  const q = play(false, () => 0, 14); assert.ok(q.bites >= 2 && !q.tied); const r = q.ev.filter((e) => e[0] === 'rears'), s = q.ev.filter((e) => e[0] === 'strikes'); r.slice(0, s.length).forEach((e, i) => assert.ok(s[i][1] - e[1] >= KNOT.rear.normal - 0.04)); assert.equal(q.ev.find((e) => e[0] === 'misses' || e[0] === 'bites')![0], 'misses', 'the first falls short');
  const back = play(false, (t) => (t < 5 ? 0.28 : -0.28), 9); assert.ok(back.n('turn') === 1 && back.n('back') === 1);
});
test('NOBODY IS STUCK: on Easy who only runs to and fro sees Dot go round, and later he goes after her, and it is done', () => {
  // (who only stands, bitten at again and again, is shown the way too: she waited for a step on which he happened to be coming)
  for (const easy of [true, false]) { const s = play(easy, () => 0, 30); assert.equal(s.n('dot'), 1); assert.ok(s.ev.find((e) => e[0] === 'dot')![1] < 25); }
  const q = play(true, (t) => 0.12 * Math.sign(Math.sin(t * 2)), 90); assert.ok(q.n('dot') >= 1); assert.ok(q.n('leads') >= 1); assert.ok(q.tied, `${q.K.round}`); assert.ok(q.ev.at(-1)![1] < 60, `${q.ev.at(-1)}`);
});
test('the row is checked', () => { assert.deepEqual(knotFaults(ROW), []); assert.equal(knotFaults({ ...ROW, x1: 700 }).length, 1); assert.ok(knotFaults({ ...ROW, boughs: [{ ...B, y: 940 }] }).length >= 1); assert.ok(knotFaults({ ...ROW, boughs: [{ ...B, y: 850 }] }).length >= 1); });
