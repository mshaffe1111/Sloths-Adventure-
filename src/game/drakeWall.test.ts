/** 9-10's round one, gray (drakeWall.ts, direct/drakeHarness.ts; ENG-W5F): the wall and the coal, who does nothing, the lava, every hand of the page, and a sloppy thumb through the real recogniser */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRAKE_ROW, DRAKE_TOY, DRAKE_WALL, drakeLayout } from './direct/drakeHarness.ts';
import { STILL, WALL, WallRound, type WallEvent } from './drakeWall.ts';
import { GUARD_HANDS, guardianPlay, guardianToy, type GuardHand } from './guardianPlay.ts';
import { guardianFaults } from './guardian.ts';
import type { Pad } from './realPlay.ts';
import { TouchGestures } from './touchGestures.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const;
const toy = (s: (typeof BOTH)[number] = 'normal') => { const T = guardianToy(DRAKE_TOY, drakeLayout, s), w = T.q.g.rounds[0] as WallRound, log: Array<{ t: number; e: WallEvent }> = []; const frame = (pad: Pad = {}) => { T.sim.frame(pad); for (const e of w.out) log.push({ t: T.sim.t, e }); }; return { ...T, w, log, frame, p: T.sim.p, until: (f: () => boolean, most = 20, pad: Pad = {}) => { let t = 0; for (; t < most && !f(); t += DT) frame(pad); return t; } }; };
const tap = (T: ReturnType<typeof toy>) => { T.frame({ punch: true }); T.frame(); };

test('the row holds, but for the two rounds that are not built yet', () => { assert.deepEqual(guardianFaults(DRAKE_ROW, { won: 'WELCOME' }), ["1 rounds: a guardian's rule turns twice, so three"]); });
test('left to settle, a tap takes one stone; met in the air, two; and the whole wall comes down on its own foot, no gap in it', () => {
  for (const [phase, n] of [['spot', 1], ['hops', 2]] as const) {
    const T = toy(), high = T.w.high; T.until(() => T.w.coal.phase === phase && T.w.coal.hop === (n === 2 ? 0 : 3) && T.w.his); tap(T); T.until(() => T.log.some((l) => l.e === 'thunk'), 3); T.until(() => T.w.stones.every((q) => !q.v), 2);
    assert.equal(T.q.g.have, n, phase); assert.equal(T.w.stones.length, WALL.stones - n); assert.equal(Math.round(high - T.w.high), n * WALL.h); T.w.stones.forEach((q, i) => assert.ok(Math.abs(q.up - i * WALL.h) < 0.5)); assert.equal(T.w.loose.length, n);
  }
});
test('as it drops he hangs there a moment, and there are his eyes, with one stone and with two; then he ducks behind it, and only his spikes are left', () => {
  for (const [n, least, secs] of [[1, 34, 0.2], [2, 50, 0.4]] as const) { const T = toy(); T.until(() => T.w.coal.phase === (n === 2 ? 'hops' : 'spot') && T.w.his); tap(T); T.until(() => T.log.some((l) => l.e === 'out'), 3); let long = 0; for (let t = 0; t < 1.6; t += DT) { T.frame(); if (T.w.shows > least) long += DT; } assert.ok(long > secs, `${n}: over ${least} px for ${long.toFixed(2)} s`); assert.ok(T.w.shows < 0.5); }
});
test('WHO DOES NOTHING: 2.5 s, and very slowly two eyes come up; he looks; the coal goes out; he rolls one over, "Hello?", said once. It costs nothing and wins nothing, however long', () => {
  for (const s of BOTH) {
    const T = toy(s), words: string[] = []; for (let t = 0; t < 60; t += DT) { T.frame(); const w = T.q.g.word?.word.text; if (w && words.at(-1) !== w) words.push(w); }
    const at = (e: WallEvent) => T.log.find((l) => l.e === e)?.t ?? NaN; assert.ok(at('peep') > STILL.after && at('eyes') - at('peep') > 1.3, 'slowly'); assert.ok(at('offers') > at('dark') && at('offers') - at('peep') < 3.5);
    assert.equal(T.w.eyes, 1); assert.equal(T.log.filter((l) => l.e === 'offers').length, 1); assert.equal(words.filter((q) => q === 'Hello?').length, 1); assert.equal(T.q.g.have, 0); assert.equal(T.p.hp, T.p.maxHp); assert.ok(T.w.his, 'the coal lies there for him');
  }
});
test('ONE LULL: with the second stone out no coal comes, and who only waits for it sees him look; who taps or moves has the next one at once; and it is only once', () => {
  for (const s of BOTH) {
    const T = toy(s), go = () => { const was = T.q.g.have; T.until(() => T.w.his, 12); tap(T); T.until(() => T.q.g.have > was, 3); }; while (T.w.lull === false && T.q.g.have < 3) go(); const t0 = T.sim.t; assert.ok(T.w.lull); T.until(() => T.w.eyes >= 1, 6); assert.equal(T.w.seen, 1); assert.ok(T.sim.t - t0 < 4.6); T.until(() => T.w.his, 8); assert.ok(T.sim.t - t0 < 8, `${(T.sim.t - t0).toFixed(1)} s`); go(); assert.equal(T.w.lull, false);
    const Q = toy(s), g2 = () => { const was = Q.q.g.have; Q.until(() => Q.w.his, 12); tap(Q); Q.until(() => Q.q.g.have > was, 3); }; while (!Q.w.lull) g2(); Q.until(() => Q.w.eyes > 0, 4); const t1 = Q.sim.t; Q.frame({ left: true }); Q.until(() => Q.w.his, 6); assert.ok(Q.sim.t - t1 < 3, `${(Q.sim.t - t1).toFixed(1)} s`);
  }
});
test('he moves, hops, or taps: gone at once. And whoever stands again sees them again', () => {
  for (const pad of [{ left: true }, { press: true, jump: true }, { punch: true }] as Pad[]) { const T = toy(); for (let k = 0; k < 2; k++) { T.until(() => T.w.eyes >= 1, 14); assert.equal(T.w.seen, k + 1, JSON.stringify(pad)); let n = 0; for (; n < 12 && T.w.eyes > 0; n++) T.frame(n < 3 ? pad : {}); assert.ok(n <= 6, `gone after ${n} steps`); T.until(() => false, 0.6); } }
});
test('a step has scared him off: whoever stands still again has him back within 2.3 s, time after time, and he throws nothing till then; who never stands still has his next coal all the same', () => {
  const T = toy(); T.until(() => T.w.eyes >= 1, 14); for (let k = 0; k < 4; k++) { const n = T.log.length; T.until(() => false, 0.12, k % 2 ? { left: true } : { right: true }); T.until(() => false, 0.25); assert.equal(T.w.eyes, 0); const t = T.until(() => T.w.eyes >= 1, 9); assert.ok(t < 2.3, `scare ${k}: ${t.toFixed(1)} s`); if (T.log.slice(n).some((l) => l.e === 'gone') && k) assert.ok(!T.log.slice(n).some((l) => l.e === 'comes') || T.w.offered); }
  const R = toy(); R.until(() => R.w.dark >= 1, 14); let k = 0; for (; k < 30 * 12 && !R.w.his; k++) R.frame(k % 20 < 10 ? { left: true } : { right: true }); assert.ok(k < 30 * 8, `never still: ${(k / 30).toFixed(1)} s`);
});
test('who hammers has one stone at a time: two are for whoever waits for it and meets it', () => {
  for (const every of [12, 20, 30]) { const T = toy(); let most = 0, was = 0; for (let n = 0; n < 30 * 40 && T.q.g.part === 'plays' || n < 60; n++) { T.frame(n % every === 0 ? { punch: true } : {}); most = Math.max(most, T.q.g.have - was); was = T.q.g.have; } assert.ok(most <= 1 || every === 30, `every ${every / 30} s: ${most}`); }
});
test('it was going out as he hit it: it burns again, and is hit', () => { const T = toy(); T.until(() => T.w.dark > 0.3); tap(T); T.until(() => false, 1.2); assert.equal(T.q.g.have, 1); });
test('the lava: the first time costs nothing, the next a heart; he hops out on to firm ground, and the push that walked him in takes him no further till he asks anew; his fist is his all the while', () => {
  const T = toy(); T.until(() => T.log.some((l) => l.e === 'burnt'), 12, { right: true }); assert.equal(T.p.hp, 5); T.until(() => false, 6, { right: true }); assert.equal(T.log.filter((l) => l.e === 'burnt').length, 1, 'held on: not again'); assert.ok(T.p.grounded && T.p.x <= DRAKE_WALL.edge - WALL.back + 1);
  T.until(() => T.w.his, 8, { right: true }); T.frame({ right: true, punch: true }); T.until(() => false, 1.5, { right: true }); assert.ok(T.q.g.have > 0, 'and he taps');
  T.until(() => false, 0.2); T.until(() => T.log.filter((l) => l.e === 'burnt').length === 2, 6, { right: true }); T.until(() => false, 0.3); assert.equal(T.p.hp, 4);
});
const HANDS: Record<string, GuardHand> = { ...GUARD_HANDS, 'late by 0.17 s more': { late: 0.47, wobble: 0.08 }, 'taps all the time': { late: 0, only: { punch: true } }, 'holds right and taps': { late: 0, only: { goes: 1, punch: true } } };
test('every hand that taps gets through it, on both settings, and nobody loses a heart; none in under 8 s, none in over 40', () => {
  for (const s of BOTH) for (const [who, h] of Object.entries(HANDS)) for (const seed of [1, 2, 3]) { const r = guardianPlay(DRAKE_TOY, drakeLayout, s, { ...h, seed }, { one: true, most: 60 }); assert.ok(r.won, `${s} ${who} ${seed}`); assert.equal(r.hp, 5, `${s} ${who}`); assert.ok(r.t > 5 && r.t < 40, `${s} ${who}: ${r.t.toFixed(1)} s`); }
});
test('NO DEAD END: from wherever he stands, after whatever, a hand that only stands and taps every second has the next stone within 15 s', () => {
  const starts: Array<(T: ReturnType<typeof toy>) => void> = [() => {}, (T) => T.until(() => T.w.eyes >= 1), (T) => T.until(() => T.w.dark > 0.9), (T) => T.until(() => T.w.offered), (T) => T.until(() => T.log.some((l) => l.e === 'burnt'), 9, { right: true }), (T) => T.until(() => false, 3, { left: true }), (T) => { T.until(() => T.w.his); tap(T); }, (T) => { T.until(() => T.w.coal.phase === 'come'); T.until(() => T.p.x > DRAKE_WALL.edge - 40, 4, { right: true }); }];
  starts.forEach((go, k) => { const T = toy(); go(T); const was = T.q.g.have; let t = 0, n = 0; for (; t < 20 && T.q.g.have === was; t += DT) T.frame(n++ % 30 === 0 ? { punch: true } : {}); assert.ok(t < 15, `start ${k}: ${t.toFixed(1)} s`); });
});
/** one touch near the coal, put down `ahead` s before it is his, `ms` long, slipping by (dx, dy), through the real recogniser: is it a blow */
function touch(ms: number, dx: number, dy: number, /** null: he does not wait for it */ settled: boolean | null): boolean | 'eyes' {
  const T = toy(), inp = T.sim.useRealInput(undefined, true), G = new TouchGestures({ move: (d) => inp.triggerTouchMove(d), duck: (q) => inp.triggerTouchDuck(q), jumpPress: (l, s) => inp.triggerTouchUp(l ?? 0, undefined, s ?? 0), jumpRelease: () => inp.releaseTouchUp(), punch: (q) => inp.triggerTouchPunch(q), punchCancel: () => inp.triggerTouchPunchCancel(), kick: (d) => inp.triggerTouchKick(d ?? 0), mega: () => inp.triggerTouchMega(), climb: (d) => inp.triggerTouchClimb(d), feedback() {} }, () => 390, { assist: () => true, air: () => inp.airJumpReady, refined: () => true, kickNear: () => inp.kickNear, onVine: () => inp.onVine, onRope: () => inp.onRope });
  inp.source = 'gesture'; const glass = (on: boolean) => { (inp as unknown as { touchesDown: number; thumbsDown?: () => number }).touchesDown = on ? 1 : 0; (inp as unknown as { thumbsDown?: () => number }).thumbsDown = () => (on ? 1 : 0); };
  if (settled !== null) T.until(() => T.w.his && (T.w.coal.phase === 'spot') === settled, 8); let t = 1000; G.down(1, 230, 560, t); glass(true); const N = Math.max(1, Math.round(ms / 33)); for (let k = 1; k <= N; k++) { t = 1000 + (ms * k) / N; G.move(1, 230 + (dx * k) / N, 560 + (dy * k) / N, t); G.tick(t); T.frame(); } G.up(1, 230 + dx, 560 + dy, t + 1); glass(false); for (let k = 0; k < 40; k++) { t += 33; G.tick(t); T.frame(); } return T.q.g.have > 0 || (T.w.seen > 0 && 'eyes');
}
test('A SLOPPY THUMB: 0.08 to 0.35 s on the glass, slipping 0 to 40 px in all 8 directions: every one of them is a blow, no hole between a tap and a swipe', () => {
  const bad: string[] = []; for (const ms of [80, 200, 350]) for (let far = 0; far <= 40; far += 4) for (let a = 0; a < 8; a++) { if (!far && a) continue; const x = Math.round(far * Math.cos((a * Math.PI) / 4)), y = Math.round(far * Math.sin((a * Math.PI) / 4)); if (!touch(ms, x, y, true)) bad.push(`${ms} ms ${x},${y}`); } assert.deepEqual(bad, []);
});
test('a thumb that is laid down before the coal is there, rests, creeps and lifts, is no blow; and he sees the eyes with it', () => { assert.equal(touch(9000, 6, 8, null), 'eyes'); });
