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
test('HE STRIKES WHERE POKEY STOOD: who stands till he rears, and then goes 150 px, is not bitten, and the strike lands on the old place; who stays there is bitten, by the same strike', () => {
  for (const easy of [false, true]) for (const way of [-1, 1]) for (const waits of [0.05, 0.3, 0.6]) { const seen = [true, false].map((goes) => {
    const K = new Knot(ROW, easy, { x: 480, y: 960 }), old = { x: 480, y: 960 }; let x = old.x, n = 0, t = 0, bites = 0, lands: Pt | null = null;
    for (let f = 0; f < 30 * 20 && !lands; f++) { const was = K.mode, s = K.step(1 / 30, { x, y: 960, grounded: true }); if (s.bites) bites++; if (was !== 'rears' && K.mode === 'rears') { n++; t = 0; } else t += 1 / 30;
      /* (the first strike of all falls short by itself: the second is the one looked at) */ if (n === 2 && was !== 'strikes' && K.mode === 'strikes') { lands = { ...K.aim }; for (let i = 0; i < 12; i++) if (K.step(1 / 30, { x, y: 960, grounded: true }).bites) bites++; }
      if (goes && n === 2 && K.mode === 'rears' && t >= waits) x = old.x + way * Math.min(150, Math.abs(x - old.x) + 285 / 30); }
    assert.ok(lands, 'he never struck'); assert.ok(Math.abs(x - old.x) === (goes ? 150 : 0), `he was ${x - old.x} away`); assert.ok(Math.hypot(lands!.x - old.x, lands!.y - old.y) < 8, `${easy} ${way} ${waits}: he struck ${JSON.stringify(lands)}, Pokey had stood at ${JSON.stringify(old)}`); return bites; });
    assert.deepEqual(seen, [0, 1], `${easy} ${way} ${waits}: bites for who went, for who stayed`); }
});
test('NOBODY IS STUCK: on Easy who only runs to and fro sees Dot go round, and later he goes after her, and it is done', () => {
  // (who only stands, bitten at again and again, is shown the way too: she waited for a step on which he happened to be coming)
  for (const easy of [true, false]) { const s = play(easy, () => 0, 30); const dots = s.ev.filter((e) => e[0] === 'dot').map((e) => e[1]), hurt = s.ev.find((e) => e[0] === 'bites')![1]; assert.ok(dots.length >= 2, `${dots}`); assert.ok(dots[0] < hurt, `first shown at ${dots[0]}, first bitten at ${hurt}: her flight comes before it (the lead, 12-30)`); }
  const q = play(true, (t) => 0.12 * Math.sign(Math.sin(t * 2)), 90); assert.ok(q.n('dot') >= 1); assert.ok(q.n('leads') >= 1); assert.ok(q.tied, `${q.K.round}`); assert.ok(q.ev.at(-1)![1] < 60, `${q.ev.at(-1)}`);
});
test('ON NORMAL TOO nobody is stuck who tries: who gets most of the way round and back, over and over, is helped home; who only hops at the wall, or stands, never is (the blind thumb does not win by waiting)', () => {
  const q = play(false, (t) => (t % 6 < 3 ? 0.28 : -0.28), 200); assert.ok(q.tied, `${q.K.mode} ${q.K.round}`); assert.ok(q.n('leads') >= 1); assert.ok(q.ev.at(-1)![1] > KNOT.leads.normal && q.ev.at(-1)![1] < 80, `${q.ev.at(-1)}`); assert.equal(play(false, () => 0, 300).n('leads'), 0);
  const K = new Knot(ROW, false, { x: 621, y: 898 }); let leads = 0; for (let f = 0; f < 300 * 30; f++) { const u = (f % 75) / 21; const s = K.step(1 / 30, { x: 621, y: 898 - (u < 1 ? 97 * 4 * u * (1 - u) : 0), grounded: u >= 1 }); leads += s.out.filter((e) => e.what === 'leads').length; } assert.equal(leads, 0); assert.notEqual(K.mode, 'tied');
});
test('WHAT IS COUNTED IS WHAT HE IS WOUND: Pokey hops through the wood from below; his line goes round the nearer end instead, never through; hopping there and falling back is no turn, and the turns told are always there to be seen', () => {
  // (hop after hop under the bough, through it and down again, walking to and fro under it: 12-29 this was counted as round and round, and he hung there straight as a stick)
  const K = new Knot(ROW, false, { x: 500, y: 960 }); let x = 500, d = -1; /* (before Dot comes and leads him round, which is a turn) */ for (let f = 0; f < (KNOT.leads.normal - 1) * 30; f++) { if (x < 230 || x > 410 && d > 0) d = -d; x += (d * 285) / 30; const u = (f % 28) / 21; K.step(1 / 30, { x, y: 960 - (u < 1 ? 97 * 4 * u * (1 - u) : 0), grounded: u >= 1 }); assert.ok(!cuts(K.leash.line), `through the wood at ${f}`); } assert.ok(Math.abs(K.round) < 0.6 && K.mode !== 'tied', `${K.round}`);
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let g = 0; g < 40; g++) { const Q = new Knot(ROW, false, { x: 560, y: 960 }), q = { x: 560, y: 960 }; let vx = 0, vy = 0; for (let f = 0; f < 900 && Q.mode !== 'gk'; f++) { if (r() < 0.07) { vx = (r() - 0.5) * 24; vy = (r() - 0.5) * 24; } q.x = Math.max(60, Math.min(620, q.x + vx)); q.y = Math.max(720, Math.min(962, q.y + vy)); Q.step(1 / 30, { ...q, grounded: true }); if (Q.dot >= 0) continue; assert.ok(!cuts(Q.leash.line), `game ${g} step ${f}`); assert.ok(Math.abs(Q.leash.bends.length / 4 - Math.abs(Q.round)) < 0.9, `game ${g} step ${f}: ${Q.leash.bends.length} corners, told ${Q.round}`); } }
});
test('who hops up at one end again and again and falls short every time is trying, and is helped on Normal too (12-29, by touch: 99 s and nobody came)', () => {
  const q = play(false, (t) => (t % 3 < 1.5 ? 0.3 : -0.3), 200); assert.ok(q.tied && q.n('leads') >= 1, `${q.K.round}`); assert.ok(q.ev.at(-1)![1] < 120, `${q.ev.at(-1)}`);
});
test('the row is checked', () => { assert.deepEqual(knotFaults(ROW), []); assert.equal(knotFaults({ ...ROW, x1: 700 }).length, 1); assert.ok(knotFaults({ ...ROW, boughs: [{ ...B, y: 940 }] }).length >= 1); assert.ok(knotFaults({ ...ROW, boughs: [{ ...B, y: 850 }] }).length >= 1); });
test('NO LENGTH LEFT, NO BITE: he is led round for the last time while he rears, strikes or is on his way back, from every distance and at every moment of it: it is his "gk!", and nobody is bitten (one was, as he won: DIRECT-65, 12-30)', () => {
  const b = ROW.boughs[0], ends = Array.from({ length: 9 }, (_, i) => ({ x: b.x0 - 50 - i * 11, y: ROW.floor - 40 })); let wound = 0, short = 0;
  for (const easy of [false, true]) for (const end of ends) for (const mode of ['rears', 'strikes', 'back'] as const) for (const since of [0, 0.05, 0.1, 0.12, 0.3, 0.6, 1.1, 1.19]) for (const before of [0, 40, 110]) {
    let at = { x: b.x0 - 165, y: ROW.floor - 40 }, bites = 0, gk = false; const K = new Knot(ROW, easy, at), way = [{ x: b.x1 + 60, y: ROW.floor - 40 }, { x: b.x1 + 50, y: b.y - 60 }, { x: b.x0 - 40, y: b.y - 60 }, end];
    const step = () => { const s = K.step(1 / 30, { ...at, grounded: true }); if (Math.abs(K.round) >= K.turns) { if (s.bites) bites++; gk ||= s.out.some((e) => e.what === 'gk'); } };
    const goes = (to: { x: number; y: number }, till = 0.5) => { for (let d = 9e9; (d = Math.hypot(to.x - at.x, to.y - at.y)) > till; ) { const k = Math.min(1, 9.5 / d); at = { x: at.x + (to.x - at.x) * k, y: at.y + (to.y - at.y) * k }; step(); } };
    for (let lap = 1; lap < K.turns; lap++) for (const w of way) goes(w); for (const w of way.slice(0, 3)) goes(w); goes(end, Math.max(1, before)); if (Math.abs(K.round) >= K.turns) { short++; continue; }
    // (on the last stretch, before it is closed, he is in the middle of it)
    Object.assign(K, { mode, since, strikes: 3, aim: { ...end } }); goes(end); for (let i = 0; i < 120 && (K.mode as string) !== 'tied'; i++) step(); if (Math.abs(K.round) < K.turns) continue; wound++; assert.ok(gk, `${easy} ${end.x} ${mode} ${since} ${before}: he is wound and does not say so`); assert.equal(bites, 0, `${easy} ${end.x} ${mode} ${since} ${before}: bitten as he won`);
  }
  assert.ok(wound > 600, `${wound} were wound in the middle of it, ${short} before`);
});
