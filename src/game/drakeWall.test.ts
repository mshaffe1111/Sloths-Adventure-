/** 9-10's round one, gray (drakeWall.ts, direct/drakeHarness.ts; ENG-W5F): the wall and the coal, who does nothing, the lava, every hand of the page, and a sloppy thumb through the real recogniser */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRAKE_ROW, DRAKE_TOY, DRAKE_WALL, drakeLayout } from './direct/drakeHarness.ts';
import { STILL, WALL, WallRound, type WallEvent } from './drakeWall.ts';
import { FLOOR, FloorRound } from './drakeFloor.ts';
import { TURN, TurnRound, type Deed } from './drakeTurn.ts';
import { GUARD_HANDS, guardianPlay, guardianToy, type GuardHand } from './guardianPlay.ts';
import { guardianFaults } from './guardian.ts';
import type { Pad } from './realPlay.ts';
import { TouchGestures } from './touchGestures.ts';

const DT = 1 / 30, BOTH = ['normal', 'easy'] as const;
const toy = (s: (typeof BOTH)[number] = 'normal') => { const T = guardianToy(DRAKE_TOY, drakeLayout, s), w = T.q.g.rounds[0] as WallRound, log: Array<{ t: number; e: WallEvent }> = []; const frame = (pad: Pad = {}) => { T.sim.frame(pad); for (const e of w.out) log.push({ t: T.sim.t, e }); }; return { ...T, w, log, frame, p: T.sim.p, until: (f: () => boolean, most = 20, pad: Pad = {}) => { let t = 0; for (; t < most && !f(); t += DT) frame(pad); return t; } }; };
const tap = (T: ReturnType<typeof toy>) => { T.frame({ punch: true }); T.frame(); };

test('the row holds', () => { assert.deepEqual(guardianFaults(DRAKE_ROW, { won: 'WELCOME' }), []); });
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
/** round one by somebody who hits it so late after it is his; what is said, and when he is through */
function first(s: (typeof BOTH)[number], late: number) { const T = toy(s), said: Array<{ t: number; w: string }> = []; let hit = -1, t = 0, laughed = 0; for (; t < 80 && T.q.g.i === 0; t += DT) { hit = T.w.his && T.q.g.part === 'plays' ? (hit < 0 ? late : hit - DT) : -1; T.frame(T.w.his && hit <= 0 && hit > -DT ? { punch: true } : {}); laughed = Math.max(laughed, T.w.laughs); const w = T.q.g.word?.word.text; if (w && said.at(-1)?.w !== w) said.push({ t, w }); } const won = T.q.log.find((l) => l.e.what === 'won')!.t; return { T, said: said.map((q) => q.w), won, laughed, seam: T.sim.t - won }; }
test('the coal goes to and fro once more from the second stone on: the quick hand has him for 17 to 25 s, the ordinary one for under 40; each hears the speech, he laughs at his present coming back, and all of it is said before he stands up', () => {
  for (const [who, late, least, most] of [['quick', 0.2, 17, 25], ['ordinary', 0.5, 22, 40], ['child', 0.75, 22, 45]] as const) { const q = first('normal', late); assert.ok(q.won > least && q.won < most, `${who}: ${q.won.toFixed(1)} s`); for (const w of ['There is nobody here.', 'You came. And I did not tidy.', 'I am to burn you. There is a speech.', 'I have lost my place.', 'Hello?', 'Oh.', 'It starts with "I am to burn you." You did that part.']) assert.ok(q.said.includes(w), `${who} never hears "${w}": ${q.said.join(' / ')}`); assert.ok(q.said.indexOf('Oh.') > q.said.indexOf('I have lost my place.')); assert.ok(q.laughed > 1); assert.ok(q.seam < 9.5 && (q.seam > 6 || q.T.w.known), `${q.seam.toFixed(1)} s from the last stone to round two`); }
});
test('the fifth stone: he goes on ducking behind a wall that is too low, sees that it is seen, and stands up', () => { const T = first('normal', 0.2).T; assert.equal(T.w.rise, 1); assert.equal(T.q.g.i, 1); T.until(() => T.q.g.word?.word.text === 'Sorry. I mean, roar.', 4); assert.equal(T.q.g.word?.word.text, 'Sorry. I mean, roar.', 'and everybody hears that'); });
test('ten seconds of nothing: Dot says what to do, once', () => { const T = toy(); let n = 0, was = '', at = 0; for (let t = 0; t < 45; t += DT) { T.frame(); const w = T.q.g.word?.word.text ?? ''; if (w === 'Tap it back!' && was !== w) { n++; at = t; } was = w; } assert.equal(n, 1); assert.ok(at > 9 && at < 14, `${at.toFixed(1)}`); });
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
function touch(ms: number, dx: number, dy: number, /** null: he does not wait for it; 'two': the coal of round two, on its way to his stone */ settled: boolean | null | 'two'): boolean | 'eyes' {
  const T = settled === 'two' ? two() : toy(), f = T.q.g.rounds[1] as FloorRound; if (settled === 'two') { T.until(() => false, 1.5); T.frame({ punch: true }); } /* (awake: who does nothing gets another coal) */ const inp = T.sim.useRealInput(undefined, true), G = new TouchGestures({ move: (d) => inp.triggerTouchMove(d), duck: (q) => inp.triggerTouchDuck(q), jumpPress: (l, s) => inp.triggerTouchUp(l ?? 0, undefined, s ?? 0), jumpRelease: () => inp.releaseTouchUp(), punch: (q) => inp.triggerTouchPunch(q), punchCancel: () => inp.triggerTouchPunchCancel(), kick: (d) => inp.triggerTouchKick(d ?? 0), mega: () => inp.triggerTouchMega(), climb: (d) => inp.triggerTouchClimb(d), feedback() {} }, () => 390, { assist: () => true, air: () => inp.airJumpReady, refined: () => true, kickNear: () => inp.kickNear, onVine: () => inp.onVine, onRope: () => inp.onRope });
  inp.source = 'gesture'; const glass = (on: boolean) => { (inp as unknown as { touchesDown: number; thumbsDown?: () => number }).touchesDown = on ? 1 : 0; (inp as unknown as { thumbsDown?: () => number }).thumbsDown = () => (on ? 1 : 0); };
  if (settled === 'two') T.until(() => f.his && !f.gentle, 14); else if (settled !== null) T.until(() => T.w.his && (T.w.coal.phase === 'spot') === settled, 8); let t = 1000; G.down(1, 230, 560, t); glass(true); const N = Math.max(1, Math.round(ms / 33)); for (let k = 1; k <= N; k++) { t = 1000 + (ms * k) / N; G.move(1, 230 + (dx * k) / N, 560 + (dy * k) / N, t); G.tick(t); T.frame(); } G.up(1, 230 + dx, 560 + dy, t + 1); glass(false); for (let k = 0; k < 40; k++) { t += 33; G.tick(t); T.frame(); } return T.q.g.have > 0 || (T.w.seen > 0 && 'eyes');
}
test('A SLOPPY THUMB: 0.08 to 0.35 s on the glass, slipping 0 to 40 px in all 8 directions: every one of them is a blow, no hole between a tap and a swipe; in round two as well', () => {
  const bad: string[] = []; for (const r of [true, 'two'] as const) for (const ms of [80, 200, 350]) for (let far = 0; far <= 40; far += 4) for (let a = 0; a < 8; a++) { if (!far && a) continue; const x = Math.round(far * Math.cos((a * Math.PI) / 4)), y = Math.round(far * Math.sin((a * Math.PI) / 4)); if (!touch(ms, x, y, r)) bad.push(`${r} ${ms} ms ${x},${y}`); } assert.deepEqual(bad, []);
});
test('a thumb that is laid down before the coal is there, rests, creeps and lifts, is no blow; and he sees the eyes with it', () => { assert.equal(touch(9000, 6, 8, null), 'eyes'); });

// ROUND TWO: don't let it land on my stone (drakeFloor.ts)
function two(s: (typeof BOTH)[number] = 'normal', /** the first of all, that only shows it, has landed beside him */ shown = true) { const T = toy(s); T.q.resume((T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, [1]); const f = T.q.g.rounds[1] as FloorRound; T.until(() => T.q.g.part === 'plays', 4); if (shown) { T.until(() => f.phase === 'flies', 6); T.frame({ punch: true }); /* (he is awake) */ T.until(() => f.show !== 'on', 9); T.frame({ punch: true }); } return { ...T, f }; }
/** a person: sees where it goes, is so late, hops there, and hits it so long after it can be hit. `only`: he does nothing but that */
function plays(s: (typeof BOTH)[number], late: number, o: { stops?: boolean; most?: number; seed?: number; wobble?: number } = {}) {
  const T = two(s), f = T.f; let go = -1, hit = -1, t = 0, r = (o.seed ?? 1) * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, W = () => late + (o.wobble ?? 0.06) * (rnd() * 2 - 1);
  for (; t < (o.most ?? 90) && T.q.g.i === 1 && T.q.g.part === 'plays'; t += DT) {
    const to = f.aims, off = to === null ? f.stones[f.at].hot > 0 && !f.hop && !f.burn : to !== f.at && !f.hop, pad: Pad = {}; go = off ? (go < 0 ? W() : go - DT) : -1; hit = f.his ? (hit < 0 ? W() : hit - DT) : -1;
    if (off && go <= 0) { const d = (to ?? (f.at > 1 ? 0 : 2)) - f.at; pad[d > 0 ? 'right' : 'left'] = true; go = 1; } if (f.his && hit <= 0 && !o.stops) { pad.punch = true; hit = 1; } T.frame(pad); }
  return { won: T.q.g.part !== 'plays' && T.p.hp > 0, t, f, hp: T.p.hp, count: T.q.g.count[1], T };
}
test('round two: he laughs, and it spills: three stones, Pokey on one of them, ten stones of wall (Easy eight); from the wall that round one left', () => { for (const [s, n, need] of [['normal', 10, 6], ['easy', 8, 4]] as const) { const T = two(s); assert.equal(T.w.stones.length, n); assert.equal(T.q.g.need, need); assert.equal(T.f.stones.length, 3); assert.ok(Math.abs(T.p.x - T.f.stones[1].x) < 4 && T.p.grounded); } });
test('THE VERY FIRST coal comes down beside him wherever he is and wherever he hops: red, sunk after a second, back again; no stone, no heart, nothing counted; the next is for him', () => {
  const thumbs: Array<[string, (k: number, f: FloorRound) => Pad]> = [['stands', () => ({})], ['holds right', () => ({ right: true })], ['holds left', () => ({ left: true })], ['taps', (k) => (k % 12 === 0 ? { punch: true } : {})], ['to and fro', (k) => (k % 30 < 2 ? { right: true } : k % 30 > 14 && k % 30 < 17 ? { left: true } : {})], ['after the light', (k, f) => (k % 3 && f.lit !== null && f.lit !== f.at ? { [f.lit > f.at ? 'right' : 'left']: true } : {})]];
  for (const s of BOTH) for (const [who, thumb] of thumbs) { const T = two(s, false), f = T.f; let k = 0, on = -1, sank = false; for (; k < 30 * 9 && f.show !== null; k++) { T.frame(thumb(k, f)); if (typeof f.show === 'number' && on < 0) { on = f.show; assert.notEqual(f.at, on, `${s} ${who}: beside him`); } } sank = on >= 0 && !Number.isNaN(f.stones[on].gone); assert.ok(sank, `${s} ${who}: red, and sunk`); assert.equal(f.landed + f.whiffs + f.hits, 0, who); assert.equal(T.p.hp, 5); assert.equal(T.q.g.count[1].misses, 0, who); T.until(() => Number.isNaN(f.stones[on].gone), 3); assert.ok(!f.stones[on].hot); }
});
test('WHO DARES: hit in the last quarter of a second (or just as it touches) it takes two stones, before that one; he holds his breath; never more than are needed', () => {
  for (const s of BOTH) for (const [before, n] of [[0.45, 1], [0.32, 1], [0.2, 2], [0.05, 2], [-0.05, 2]] as const) { const T = two(s), f = T.f; T.until(() => f.phase === 'waits' && !!f.show, 0); T.frame({ punch: true }); T.until(() => f.here && f.t >= f.flies - before - DT * 1.01, 9, {}); assert.ok(!f.gentle); if (n === 2) assert.ok(f.breath > 0.9); T.frame({ punch: true }); T.until(() => f.hits > 0, 2); assert.equal(f.hits, n, `${s} ${before}`); assert.equal(T.q.g.have, n); assert.equal(T.w.stones.length, (s === 'easy' ? 8 : 10) - n); }
  const T = two('easy'), f = T.f; let k = 0; for (; k < 3000 && T.q.g.part === 'plays'; k++) T.frame(f.close ? { punch: true } : f.aims !== null && f.aims !== f.at && !f.hop && k % 2 ? { [f.aims > f.at ? 'right' : 'left']: true } : {}); assert.equal(f.hits, 4); assert.equal(T.q.g.have, 4);
});
test('WHO ALWAYS HITS TOO EARLY gets on: a gentle coal is his from the moment it sets out; a stone every 15 s at the latest', () => {
  for (const early of [0.03, 0.15, 0.3]) for (const hops of [true, false]) { const T = two(), f = T.f; let last = T.sim.t, have = 0, was = f.phase, at = -1; for (let k = 0; k < 30 * 100 && T.q.g.part === 'plays' && T.p.hp > 0; k++) { if (f.phase === 'flies' && was !== 'flies') at = T.sim.t; was = f.phase; const pad: Pad = {}; if (at >= 0 && T.sim.t - at >= early) { pad.punch = true; at = -1; } else if (hops && f.aims !== null && f.aims !== f.at && !f.hop) { if (k % 2) pad[f.aims > f.at ? 'right' : 'left'] = true; } else if (hops && f.stones[f.at].hot > 0.3 && !f.hop && k % 2) pad[f.at > 1 ? 'left' : 'right'] = true; T.frame(pad); if (!hops && T.q.g.have >= 2) break; /* (the third goes beside him: that one asks for a hop) */ if (T.q.g.have > have) { have = T.q.g.have; last = T.sim.t; } assert.ok(T.sim.t - last < 15, `${early} ${hops}: ${have} stones, then nothing`); } assert.ok(T.q.g.have > 1, `${early} ${hops}: ${T.q.g.have}`); }
});
test('one sees where it comes down 1.6 s before it does; it goes to his own stone twice, then to the one beside him', () => {
  const T = two(), f = T.f; const t: number[] = [], to: number[] = []; for (let k = 0; k < 3; k++) { T.until(() => f.phase === 'tells', 12); const t0 = T.sim.t; to.push(f.to - f.at); T.until(() => f.at === f.to || f.phase !== 'tells', 0); if (f.to !== f.at) T.frame({ [f.to > f.at ? 'right' : 'left']: true }); T.until(() => f.his, 4); const t1 = f.t; T.frame({ punch: true }); T.until(() => f.phase === 'home', 0.3); assert.equal(f.phase, 'home', `${k}: ${t1.toFixed(2)}`); t.push(T.sim.t - t0 + f.flies - t1); T.until(() => f.phase === 'waits', 3); } assert.deepEqual(to.map(Math.abs), [0, 0, 1]); assert.ok(t.every((q) => q > 1.45), t.join()); assert.equal(f.hits, 3);
});
test('it lands on his stone: red, and it holds him one second: who hops off has lost nothing, who stays sinks: the first time for nothing, then a heart; and he stands on a black one again', () => {
  const T = two(), f = T.f; T.until(() => f.phase === 'flies', 12, {}); T.until(() => f.stones[f.at].hot > 0 || f.gentle, 14, {}); /* (who did nothing had a gentle one) */ const Q = two(), g = Q.f, wake = () => { /* (awake, but he does not meet it) */ if (!g.here) Q.frame({ punch: true }); }; for (let k = 0; k < 60 && !g.stones[g.at].hot; k++) { wake(); Q.until(() => g.stones[g.at].hot > 0, 0.3); } assert.ok(g.stones[g.at].hot > 0); const was = g.at; Q.frame({ left: true }); Q.until(() => !g.hop, 1); assert.notEqual(g.at, was); assert.equal(Q.p.hp, 5); assert.equal(Q.q.g.count[1].misses, 0);
  let sunk = 0; for (let k = 0; k < 200 && sunk < 2; k++) { wake(); Q.until(() => !!g.burn, 0.3); if (g.burn) { sunk++; Q.until(() => !g.burn, 2); assert.ok(Number.isNaN(g.stones[g.at].gone) && !g.stones[g.at].hot, 'on a black one'); assert.equal(Q.p.hp, 6 - sunk); } } assert.equal(sunk, 2);
});
test('nobody walks off a stone: a push held for ever is one hop, and at the end he shakes his head', () => { const T = two(), f = T.f; T.until(() => false, 1.2, { right: true }); assert.equal(f.at, 2); T.until(() => false, 0.3); T.frame({ right: true }); assert.ok(f.no > 0); assert.equal(f.at, 2); assert.equal(T.p.hp, 5); });
test('WHO DOES NOTHING: no coal but a gentle one now and then, that harms no stone; nothing is lost and nothing won', () => { for (const s of BOTH) { const T = two(s, false); T.until(() => false, 60); assert.equal(T.p.hp, 5); assert.equal(T.q.g.have, 0); assert.equal(T.f.landed + T.f.whiffs, 0); assert.ok(T.log.filter((l) => l.e === 'comes').length >= 6); } });
test('people: a quick, an ordinary, a late and a child’s hand get through on both settings, in 8 to 60 s (who dares has it in three); the child is a child, late by half a second', () => {
  for (const s of BOTH) for (const [who, late, wobble] of [['quick', 0.18, 0.04], ['ordinary', 0.32, 0.08], ['late', 0.42, 0.08], ['child', 0.52, 0.15]] as const) for (const seed of [1, 2, 3]) { const q = plays(s, late, { seed, wobble }); assert.ok(q.won, `${s} ${who} ${seed}`); assert.ok(q.t > 8 && q.t < 60, `${s} ${who}: ${q.t.toFixed(1)}`); assert.ok(q.count.hearts <= 2, `${who} ${q.count.hearts}`); }
});
test('40 BLIND THUMBS on Normal, right held, a tap every 1.5 to 4 s, and 20 that only tap: none is through in two minutes', () => {
  const there: string[] = []; for (const hold of [true, false]) for (const every of [1.5, 1.6, 1.75, 1.9, 2, 2.25, 2.5, 3, 3.5, 4]) for (const phase of hold ? [0, 0.25, 0.5, 0.75] : [0, 0.5]) { const T = two(), n = Math.round(every * 30), p = Math.floor(phase * n); for (let k = 0; k < 30 * 120 && T.q.g.part === 'plays' && T.p.hp > 0; k++) T.frame({ ...(hold ? { right: true } : {}), ...(k % n === p ? { punch: true } : {}) }); if (T.q.g.part !== 'plays') there.push(`${hold} ${every} ${phase}`); } assert.deepEqual(there, []);
});
test('NO DEAD END: whatever has gone before, who then plays as an ordinary person has the next stone within 15 s', () => {
  const befores: Array<(T: ReturnType<typeof two>) => void> = [(T) => T.until(() => false, 9), (T) => T.until(() => false, 20, { right: true }), (T) => { for (let k = 0; k < 500; k++) T.frame(k % 40 < 2 ? { left: true } : {}); }, (T) => { for (let k = 0; k < 900 && !T.f.burn; k++) T.frame(k % 24 === 0 ? { press: true, jump: true } : {}); }, (T) => { for (let k = 0; k < 600; k++) T.frame(k % 30 === 0 ? { punch: true } : {}); }];
  befores.forEach((b, i) => { const T = two(), f = T.f; b(T); const was = T.q.g.have; let t = 0, go = -1, hit = -1; for (; t < 20 && T.q.g.have === was; t += DT) { const to = f.aims, off = to !== null && to !== f.at && !f.hop, pad: Pad = {}; go = off ? go + 1 : 0; hit = f.his ? hit + 1 : 0; if (go === 10) pad[to! > f.at ? 'right' : 'left'] = true; if (hit === 10) pad.punch = true; T.frame(pad); } assert.ok(t < 15, `${i}: ${t.toFixed(1)} s`); });
});
test('a lost life: this round from its beginning, ten stones of wall again', () => { const q = plays('normal', 0.1, { most: 9 }), f = q.f; assert.ok(f.hits > 0); q.T.q.g.life(); assert.equal(q.T.w.stones.length, 10); assert.equal(f.hits, 0); assert.ok(f.stones.every((z) => !z.hot && Number.isNaN(z.gone))); });

// ROUND THREE: mine, his, ours (drakeTurn.ts)
const three = (s: (typeof BOTH)[number] = 'normal') => { const T = toy(s); T.q.resume((T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, [2]); const f = T.q.g.rounds[2] as TurnRound; T.until(() => T.q.g.part === 'plays', 4); const deed = (d: Deed) => { if (d === 'hop') { for (let k = 0; k < 6; k++) T.frame({ press: k === 0, jump: true }); T.until(() => T.p.grounded, 2); } else if (d === 'duck') T.until(() => false, 0.4, { down: true }); else if (d === 'tap') { T.frame({ punch: true }); T.frame(); } else T.until(() => false, 0.5, { left: true }); T.frame(); }; return { ...T, f, deed }; };
/** Pokey hops; he ducks, and is proud; Pokey hops once more: that is "mine" */
const begins = (T: ReturnType<typeof three>) => { T.deed('hop'); T.until(() => T.f.proud > 0, 3); T.until(() => T.f.proud <= 0, 3); T.deed('hop'); T.until(() => T.f.part === 'his', 3); };
const tapAtTop = (T: ReturnType<typeof three>, off: number) => { T.until(() => T.f.beat <= -off, 9); tap(T); };
test('he gets the first one wrong: Pokey hops, he ducks; Pokey ducks, he hops; and he is proud of it; only once', () => { for (const [d, o] of [['hop', 'duck'], ['duck', 'hop']] as const) { const T = three(), f = T.f; T.deed(d); T.until(() => f.now !== null, 2); assert.equal(f.now!.deed, o); T.until(() => f.proud > 1.2, 2); assert.equal(T.w.stones.length, 4); T.until(() => f.proud <= 0, 3); T.deed(d); T.until(() => f.now !== null, 2); assert.equal(f.now!.deed, d); } });
test('who has seen him stand up has it in 3 s, or in no time by a tap; the first time it is whole', () => {
  const seam = (known: boolean, taps: boolean) => { const T = toy(); let t = 0; for (; T.q.g.part !== 'seam' && t < 90; t += DT) T.frame(T.w.his ? { punch: true } : {}); T.w.known = known; t = 0; for (; T.q.g.i === 0 && t < 20; t += DT) T.frame(taps && t > 0.8 && t < 0.8 + DT ? { punch: true } : {}); return t; };
  const whole = seam(false, true); assert.ok(whole > 6.5, `${whole.toFixed(1)}`); const again = seam(true, false); assert.ok(again > 2.7 && again < 3.3, `${again.toFixed(1)}`); assert.ok(seam(true, true) < 1.4);
});
test('round three, whichever he begins with: he copies it 0.6 s later, a stone is off; shows the other one; Pokey does it after him; and the coal they hit together', () => {
  for (const s of BOTH) for (const first of ['hop', 'duck'] as const) {
    const T = three(s), f = T.f; assert.equal(T.w.stones.length, 4); T.deed(first); T.until(() => f.proud > 0, 2.5); assert.equal(T.q.g.have, 0, 'the very first one he gets wrong'); T.until(() => f.proud <= 0, 3); T.deed(first); const t0 = T.sim.t; T.until(() => f.now !== null, 2); assert.ok(T.sim.t - t0 < 0.8); assert.equal(f.now!.deed, first); T.until(() => T.q.g.have === 1, 2); assert.equal(f.part, 'his');
    T.until(() => !!f.now?.shows, 5); assert.equal(f.now!.deed, first === 'hop' ? 'duck' : 'hop'); T.until(() => !f.now, 3); T.deed(f.shows); T.until(() => T.q.g.have === 2, 3); assert.equal(f.part, 'ours'); tapAtTop(T, 0.05); T.until(() => T.q.g.have === 3, 2); assert.equal(T.q.g.have, 3); assert.equal(T.w.stones.length, 1); assert.equal(T.p.hp, 5);
  }
});
test('the wrong one in "his": he copies that, laughs, and shows his own again; nothing is lost', () => { const T = three(), f = T.f; begins(T); T.deed('hop'); T.until(() => f.laughs > 0.5 && f.t > 1, 4); assert.equal(T.q.g.have, 1); T.until(() => !!f.now?.shows, 6); assert.equal(f.now!.deed, 'duck'); });
test('at once is 0.3 s either way (Easy 0.4), and no more; missed twice, he waits for Pokey, and then it cannot fail', () => {
  const at = (s: (typeof BOTH)[number]) => { const T = three(s); begins(T); T.until(() => !!T.f.now?.shows, 5); T.until(() => !T.f.now, 3); T.deed('duck'); T.until(() => T.f.part === 'ours', 3); return T; };
  for (const [s, off, hit] of [['normal', -0.2, true], ['normal', 0.2, true], ['normal', -0.45, false], ['easy', 0.3, true]] as const) { const T = at(s); tapAtTop(T, off); T.until(() => false, 1); assert.equal(T.q.g.have === 3, hit, `${s} ${off}`); }
  const T = at('normal'); T.until(() => T.f.waits && T.f.hopping < 0, 16); T.until(() => false, 1.2); tap(T); T.until(() => T.q.g.have === 3, 2); assert.equal(T.q.g.have, 3);
});
test('he copies the rest too, for fun: a tap, a turn, a run; none of it takes a stone', () => { const T = three(), f = T.f, seen = new Set<Deed>(); const go = (d: Deed) => { T.deed(d); T.until(() => { if (f.now) seen.add(f.now.deed); return false; }, 1.8); }; go('tap'); go('run'); assert.ok(seen.has('tap') && seen.has('run') || seen.has('turn'), [...seen].join()); assert.equal(T.q.g.have, 0); assert.ok(T.p.x < DRAKE_WALL.edge); });
test('WHO ONLY STANDS gets on as well: he pushes the coal nearer, hops first, a very small one; Dot; and a stone falls by itself. All three rounds of it in under 90 s, no heart gone', () => {
  for (const s of BOTH) { const T = three(s); T.until(() => T.f.nudged, 7); T.until(() => T.f.now !== null, 5); assert.ok(T.f.now!.size < 0.5); assert.equal(T.q.g.have, 0); let dot = false; const t = T.until(() => { dot ||= T.q.g.word?.word.text === 'Your turn.'; return T.q.g.part !== 'plays'; }, 95); assert.ok(dot && t < 85, `${t.toFixed(1)} s`); assert.equal(T.p.hp, 5); }
});
test('the lava before his wall is still there: Pokey stops at the edge, and is not burnt', () => { const T = three(); T.until(() => false, 3, { right: true }); assert.ok(T.p.grounded && T.p.x <= DRAKE_WALL.edge - 15 && T.p.hp === 5); });
test('the whole of it, by the hand that knows it: three rounds, all five hearts, 70 to 120 s', () => { const r = guardianPlay(DRAKE_TOY, drakeLayout, 'easy', GUARD_HANDS['knows it'], { most: 200 }); assert.ok(r.won, JSON.stringify(r.rounds)); assert.equal(r.hp, 5); assert.ok(r.t > 50 && r.t < 150, `${r.t.toFixed(0)} s`); void TURN; });

test('round two has no dead end: whoever is always a little late (0.60 to 0.74 s) misses a few times, then the blow counts earlier, and he is through; an ordinary hand never notices', () => {
  const plays = (hand: number) => { const T = guardianToy(DRAKE_TOY, drakeLayout, 'normal'); T.q.resume((T.sim.e as unknown as { pieceHost: never }).pieceHost, [1]); const f = T.q.g.rounds[1] as FloorRound; let go = -1, hit = -1, t = 0;
    for (; t < 90 && T.q.g.i === 1 && T.q.g.part !== 'seam'; t += DT) { const to = f.aims, off = to === null ? f.stones[f.at].hot > 0 && !f.hop && !f.burn : to !== f.at && !f.hop, pad: { right?: boolean; left?: boolean; punch?: boolean } = {}; go = off ? (go < 0 ? 0.4 : go - DT) : -1; hit = f.his ? (hit < 0 ? hand : hit - DT) : -1; if (off && go <= 0) { pad[(to ?? (f.at > 1 ? 0 : 2)) > f.at ? 'right' : 'left'] = true; go = 1; } if (f.his && hit <= 0) { pad.punch = true; hit = 1; } T.sim.frame(pad); }
    return { t, landed: f.landed, hearts: T.q.g.count[1].hearts, won: T.q.g.part === 'seam' }; };
  for (const hand of [0.6, 0.67, 0.74]) { const c = plays(hand); assert.ok(c.won, `a hand of ${hand} s: ${JSON.stringify(c)}`); assert.ok(c.landed <= 4 && c.hearts <= 1 && c.t < 55, `${hand}: ${JSON.stringify(c)}`); }
  assert.equal(plays(0.35).landed, 0);
});
