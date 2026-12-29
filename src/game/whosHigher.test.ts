/** WHO'S HIGHER? (whosHigher.ts, direct/eagleHarness.ts; ENG-W5G): 4-10 anew, gray, on the real engine. The page's list of what could go wrong under a child's thumb (bosses-3-4.md) is this file's */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EAGLE_ROW, EAGLE_SKY, EAGLE_TOY, eagleLayout } from './direct/eagleHarness.ts';
import { guardianFaults } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { SKY, type Sky, type SkyRound } from './whosHigher.ts';

const DT = 1 / 30, F = EAGLE_SKY.floor, BOTH = ['normal', 'easy'] as const;
type Pad = Parameters<ReturnType<typeof guardianToy>['sim']['frame']>[0];
const toy = (s: 'normal' | 'easy' = 'normal', from = 0) => {
  const q = guardianToy(EAGLE_TOY, eagleLayout, s), S = (q.q.g.rounds[0] as SkyRound).S as Sky, p = q.sim.p; if (from) q.q.resume((q.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]);
  const run = (secs: number, pad: Pad | (() => Pad) = {}, till?: () => boolean) => { let t = 0; for (; t < secs && !till?.(); t += DT) { q.glass(true); q.sim.frame(typeof pad === 'function' ? pad() : pad); } return t; };
  return { ...q, S, p, run, feet: () => F - p.y, to: (x: number) => (): Pad => (Math.abs(x - p.x) < 8 ? {} : x > p.x ? { right: true } : { left: true }) };
};
type T = ReturnType<typeof toy>;
/** her shadow is on him and has stopped */
const marked = (t: T) => { t.run(12, {}, () => t.S.log.includes('wake')); t.run(16, {}, () => !!t.S.mark?.fixed); assert.ok(t.S.mark?.fixed); };
/** he steps out of it, and she has been down there: her wind blows */
const wake = (t: T) => { marked(t); t.S.winds.length = 0; /* (the one she left at nobody) */ const x = t.S.mark!.x, to = x < 450 ? x + 150 : x - 150; t.run(3, t.to(to), () => t.S.winds.length > 0); assert.equal(t.S.winds.length, 1); };

test('the row has no faults; three people get home, on both settings, in 0:40 to 2:25, and Easy takes no heart', () => {
  assert.deepEqual(guardianFaults(EAGLE_ROW), []);
  for (const s of BOTH) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 8; seed++) { const r = guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS[w], seed }); assert.ok(r.won && r.t > 40 && r.t <= 145, `${s} ${w} ${seed}: ${r.won} ${r.t.toFixed(0)} s, ${r.rounds.map((q) => q.t.toFixed(0))}`); if (s === 'easy') assert.equal(r.hp, 5); }
});
test('her shadow stands still for 1.2 s before she is there (1.8 on Easy); who stays under it is hit, the first time for nothing; who steps out is not', () => {
  for (const s of BOTH) {
    const t = toy(s); marked(t); const still = t.S.mark!.x, secs = t.run(4, {}, () => t.S.mode === 'pulls'); assert.ok(secs >= (s === 'easy' ? 1.8 : 1.2), `${secs}`); assert.ok(Math.abs(still - t.p.x) < 30); assert.equal(t.q.g.count[0].misses, 1); assert.equal(t.p.hp, 5);
    t.run(8, {}, () => t.q.g.count[0].misses > 1); assert.equal(t.p.hp, s === 'easy' ? 5 : 4);
    const u = toy(s); wake(u); assert.equal(u.q.g.count[0].misses, 0);
  }
});
test('her very first dive is at nobody: beside him, and who only stands there is not touched', () => { for (const s of BOTH) { const t = toy(s); t.run(12, {}, () => t.S.log.includes('wake')); assert.ok(Math.abs(t.S.winds[0].x - t.p.x) > 180); assert.equal(t.q.g.count[0].misses, 0); } });
test('the wind takes only an open leaf, and takes it over her back with room to spare; the first two blow longer', () => {
  for (const s of BOTH) {
    const t = toy(s); wake(t); const w = t.S.winds[0], x = w.x; assert.ok(w.lasts >= t.S.n.wind * 1.5); t.run(2, t.to(x), () => Math.abs(t.p.x - x) < 20); let top = 0; t.sim.frame({ press: true, jump: true }); t.run(0.9, {}, () => { top = Math.max(top, t.feet()); return false; }); assert.ok(top < 130, `without the leaf ${top}`);
    const u = toy(s); wake(u); const y = u.S.winds[0].x; u.run(2, u.to(y), () => Math.abs(u.p.x - y) < 20); u.sim.frame({ press: true, jump: true }); let high = 0; u.run(3, { jump: true }, () => { high = Math.max(high, u.feet()); return false; }); assert.ok(high > u.S.h + 90, `${s}: ${high.toFixed(0)} over her ${u.S.h.toFixed(0)}`);
  }
});
test('HE SEES IT ON HER that he is higher: she looks up, stops where she is, and does nothing', () => {
  const t = toy(); t.run(1.2); t.p.x = t.S.x - 160; for (let i = 0; i < 40; i++) { t.p.y = F - t.S.h - 90; t.p.vy = 0; t.p.grounded = false; t.sim.frame({ jump: true }); } assert.ok(t.S.above && t.S.over > 0.95); const x = t.S.x; for (let i = 0; i < 90; i++) { t.p.y = F - t.S.h - 90; t.p.vy = 0; t.p.grounded = false; t.sim.frame({ jump: true }); assert.equal(t.S.mode, 'glides'); } assert.ok(Math.abs(t.S.x - x) < 2);
});
test('down on her back: it counts, she sinks a storey under him, and tips him off without a scratch', () => {
  for (const s of BOTH) for (const dx of [-60, 0, 60]) { const t = toy(s); t.run(1.2); Object.assign(t.p, { x: t.S.x + dx, y: F - t.S.h - 60, vy: 50, vx: 0, grounded: false }); const h = t.S.h; t.run(1.5, { jump: true }, () => !!t.S.rider); assert.ok(t.S.rider, `${dx}`); assert.equal(t.q.g.have, 1); t.run(SKY.rides, {}); assert.ok(Math.abs(t.feet() - t.S.h) < 2); t.run(2, {}, () => !t.S.rider && t.p.grounded); assert.ok(Math.abs(h - SKY.storey[0] - t.S.h) < 12, `${h} ${t.S.h}`); assert.equal(t.p.hp, 5); assert.equal(t.q.g.count[0].misses, 0); }
  const u = toy(); u.run(1.2); Object.assign(u.p, { x: u.S.x, y: F - u.S.h + 60, vy: -400, grounded: false }); u.run(0.2); assert.equal(u.S.rider, null, 'from below she is not to be had');
});
test('ROUND TWO: every wind is rung in first, 1.1 s before it blows (1.5 on Easy), and after his first landing two blow at once', () => {
  for (const s of BOTH) { const t = toy(s, 1); t.run(12, {}, () => !!t.S.rings); const k = t.S.rings!.lane, secs = t.run(3, {}, () => t.S.winds.length > 0); assert.ok(secs >= (s === 'easy' ? 1.4 : 1)); assert.equal(t.S.winds[0].lane, k); assert.equal(t.S.winds[0].x, EAGLE_SKY.lanes[k]); t.S.storeys = 1; t.S.winds.length = 0; t.run(12, {}, () => !!t.S.rings); t.run(3, {}, () => t.S.winds.length > 0); assert.equal(t.S.winds.length, 2); assert.equal(t.q.g.count[1].misses, 0); }
});
test('ROUND THREE: the egg rolls round the nest for 2 s first; who is under it has it; who is not loses nothing, she puts it back, and it tips again', () => {
  for (const s of BOTH) {
    const t = toy(s, 2); t.run(8, {}, () => t.S.egg.mode === 'rolls'); const rolls = t.run(4, {}, () => t.S.egg.mode === 'falls'); assert.ok(rolls >= 1.9); const at = t.S.eggAt(1); t.run(9, t.to(at), () => t.S.egg.mode !== 'falls'); assert.equal(t.S.egg.mode, 'his'); assert.equal(t.q.g.part, 'end');
    const u = toy(s, 2); u.run(20, u.to(u.S.eggAt(1) > 450 ? 100 : 800), () => u.S.egg.mode === 'hers'); assert.equal(u.S.egg.mode, 'hers'); u.run(6, {}, () => u.S.egg.mode === 'rolls'); assert.equal(u.S.egg.mode, 'rolls'); assert.equal(u.p.hp, 5);
  }
});
test('NO DEAD END: from every place on the floor, in each round, whoever then does what is right is on within 45 s', () => {
  for (const s of BOTH) for (const i of [0, 1, 2]) for (const x of [70, 300, 560, 830]) { let put = false; const r = guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS.ordinary, seed: x }, { from: i, one: true, most: 60, watch: (sim) => { if (!put) { put = true; sim.p.x = x; } } }); assert.ok(r.won && r.rounds[i].t <= 45, `${s} round ${i + 1} from ${x}: ${r.won} ${r.rounds[i].t.toFixed(0)} s`); }
});
test('A BLIND THUMB, held right with a pull up now and then, never gets past her on Normal; nor does one that rests', () => {
  for (const kind of ['right', 'rests']) for (let seed = 1; seed <= 3; seed++) { const t = toy(); let z = seed * 7919, next = 1.5, h = 0; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; let c = 0; t.run(150, () => { c += DT; const press = kind === 'right' && c >= next; if (press) { h = 8; next = c + 1.5 + rnd() * 2.5; } return { right: kind === 'right', press, jump: h-- > 0 }; }, () => t.q.g.i > 0); assert.equal(t.q.g.i, 0, `${kind} ${seed}`); }
});
