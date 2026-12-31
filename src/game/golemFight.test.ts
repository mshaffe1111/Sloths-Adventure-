// 7-10, the Golem: the minute that hurts nobody, and ring one (golemFight.ts, pieces/golemPiece.ts; DIRECT-65; reference/design/v2/w7-10-minutes.md)
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { COPY, CopyHand } from './copyHand.ts';
import { GolemFight, POKEY_SAYS, RUNE, type FightEvent, type Landed } from './golemFight.ts';
import { RING_ROW, GOLEM_RING_TOY, golemRingLayout } from './direct/golemRingHarness.ts';
import { chairToy } from './direct/chairsToy.ts';
import type { GolemPiece } from './pieces/golemPiece.ts';
import { padClear } from './padControl.ts';
import { GolemHoles, HOLES, type HoleLanded } from './golemHoles.ts';
import { freeStands, GolemSentence, SAID, shortWay, sidesOf, STANDS, type SaidHim } from './golemSentence.ts';
import { waves } from '../../tools/inspect/golemWave.ts';
import { HANDS, HANDS2, HANDS3, holesPlay, ringPlay, saidPlay, stubbornPlay } from '../../tools/inspect/golemRing.ts';
import { bossPanels } from './storyBosses.ts';

const R = RING_ROW, ROW = { side: -1 as const, high: 62, slab: { x0: 566, x1: 714 } }, AT = R.x0 + 34, DT = 1 / 30;
const punch = (at: number, o: Partial<Landed> = {}): Landed => ({ k: 'punch', x: AT, f: -1, hit: false, did: at - 2, at, ...o });
/** runs `s` seconds with him at x, his feet that high; what came of it */
const run = (f: GolemFight, s: number, x: number, feet = 0) => { const out: FightEvent[] = []; for (let t = 0; t < s; t += DT) out.push(...f.step(DT, [], { x, feet, safe: false })); return out; };
const land = (f: GolemFight, q: Landed, x = 760) => f.step(DT, [q], { x, feet: 0, safe: false }).map((e) => e.what);
const woken = (easy = false) => { const f = new GolemFight(ROW, R, easy); land(f, punch(2, { x: 600 })); land(f, punch(5, { x: 600 })); return f; };

test('the rune wakes when two things he did have come back, whatever they were; a knock before that is only a knock', () => {
  const f = new GolemFight(ROW, R, false);
  assert.deepEqual(land(f, punch(2)), []);
  assert.equal(f.awake, false);
  assert.deepEqual(land(f, { k: 'hop', x: 640, f: 1, hit: true, did: 1, at: 3 }), ['wakes'], 'one that landed on him counts too');
  assert.equal(f.part, 'game', 'and nothing has cracked');
  assert.deepEqual(land(f, punch(6)), ['crack']);
  assert.equal(f.part, 'one');
});
test('the first wave only rolls him over, and hearts can be lost when it has gone by, not before', () => {
  const f = woken();
  land(f, punch(8));
  assert.equal(f.hearts, false);
  const e = run(f, 3, 500).filter((q) => q.what === 'hurt');
  assert.deepEqual(e, [{ what: 'hurt', x: 500, free: true, by: 'wave' }]);
  assert.equal(f.hearts, true);
  assert.equal(f.slab, 'whole', 'and it leaves the slab');
});
test('the next wave goes by under the slab and takes it; the one after has to be hopped; the last knock sends none', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60);
  land(f, punch(12));
  assert.deepEqual(run(f, 3, 640, R.slab.h).map((q) => q.what), ['slab'], 'on the slab nothing touches him');
  land(f, punch(16));
  assert.deepEqual(run(f, 3, 640).map((q) => q.what), ['hurt'], 'where it stood he is hurt now');
  assert.equal(f.count.hearts, 1);
  assert.deepEqual(land(f, punch(20)), ['over']);
  assert.equal(f.waves.length, 0);
});
test('Easy: two knocks, a slower wave, and the slab stands to the end', () => {
  const f = woken(true);
  land(f, punch(8)); run(f, 4, 760, 60);
  land(f, punch(12));
  assert.equal(f.waves[0].v, RUNE.wave.v.easy);
  assert.deepEqual(run(f, 4, 640, R.slab.h), []);
  assert.deepEqual(land(f, punch(16)), ['over']);
});
test('one knock at a time: one made while another was on its way does not count; nor does one that lands on him, or away from the rune', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60);
  land(f, punch(12, { hit: true }));
  assert.deepEqual(land(f, punch(12.2, { did: 10.2 })), [], 'right behind the first');
  assert.equal(f.cracks, 0);
  assert.deepEqual(land(f, punch(16, { x: R.x0 + RUNE.reach + 4 })), []);
  assert.deepEqual(land(f, punch(17, { f: 1 })), []);
  assert.deepEqual(land(f, punch(20)), ['crack']);
});
test('hit twice running in one place, the third time costs nothing; and a knock that counts begins it anew', () => {
  const f = woken(), hit = (t: number) => f.step(DT, [punch(t, { hit: true })], { x: AT, feet: 0, safe: false }).filter((q) => q.what === 'hurt').map((q) => (q as { free: boolean }).free);
  land(f, punch(8)); run(f, 3, 760, 60);
  assert.deepEqual([hit(12), hit(15), hit(18), hit(21)], [[false], [false], [true], [false]]);
});
test('back at the flag the ring begins again with its slab, the game stays over, and nothing old lands on him', () => {
  const f = woken();
  land(f, punch(8)); run(f, 3, 760, 60); land(f, punch(12)); run(f, 3, 760, 60); land(f, punch(16));
  f.again();
  assert.deepEqual([f.part, f.cracks, f.slab, f.waves.length, f.hearts], ['one', 0, 'whole', 0, true]);
});
test('in the engine: the slab is walked up on and off, and neither that nor losing it under him is a hop', () => {
  assert.ok(R.slab.h > RUNE.wave.h + 4 && R.slab.h < COPY.drop, 'over the wave, under a fall the hand takes for a hop');
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece;
  let top = 0;
  for (let i = 0; i < 40; i++) { r.frame(i < 28 ? { right: true } : {}); top = Math.max(top, R.floor - r.p.y); }
  assert.ok(Math.abs(top - R.slab.h) < 1, `he got ${top.toFixed(0)} px up`);
  for (let i = 0; i < 30; i++) r.frame({ left: true });
  assert.ok(R.floor - r.p.y < 1, 'and down again');
  r.p.x = R.slab.x; r.p.y = R.floor - R.slab.h; for (let i = 0; i < 5; i++) r.frame({});
  for (const q of r.platforms) if (q.type === 'solid' && q.y < R.floor && q.y > R.floor - 60) q.broken = true;
  for (let i = 0; i < 30; i++) r.frame({});
  assert.ok(R.floor - r.p.y < 1, 'it went, and he stands on the floor');
  assert.equal(g.it.count.hops, 0);
});
test('played: every hand that goes away gets there; no heart before three copies and a wave; who stands and knocks never does, who never knocks loses none', () => {
  for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS)) for (const seed of [1, 2, 3]) {
    const never = HANDS[name].never, q = ringPlay(name, s, seed, never ? 40 : 150), at = `${s}, ${name}, ${seed}: ${q.told}`;
    assert.equal(q.home, !never, at);
    if (q.before) assert.ok(q.before.copies >= 3 && q.before.waves >= 1, at);
    if (never === 'knocks' || name === 'knows it') assert.equal(q.hearts, 0, at);
  }
});

// ── ring two (golemHoles.ts) ──
const U = R.under, hole = (easy = false) => new GolemHoles(U, easy), AWAY = { x: 0, down: false, safe: false };
const comes = (H: GolemHoles, q: Partial<HoleLanded> & { k: 'hop' | 'punch'; i: number }, him = AWAY, at = 10) => { const out = H.step(DT, [{ hit: false, down: true, did: at - 2, at, x: H.mid(q.i), ...q }], him); for (let t = 0; t < HOLES.fall + 0.1; t += DT) out.push(...H.step(DT, [], him)); return out.map((e) => e.what); };
test('ring two: where he hopped the slab goes and lies below; through a hole he reaches that place and one to each side, else he only knocks from above', () => {
  const H = hole();
  assert.deepEqual(comes(H, { k: 'punch', i: 2 }), ['tock', 'gives']);
  assert.deepEqual(comes(H, { k: 'punch', i: 3, down: false }, AWAY, 12), ['gives'], 'from above too a knock is answered, and opens nothing');
  assert.deepEqual(comes(H, { k: 'hop', i: 3, down: false }), ['slab', 'lies']);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => H.lit(i)), [false, false, true, true, true]);
  assert.deepEqual(comes(H, { k: 'punch', i: 2 }, AWAY, 20), ['place']);
  assert.deepEqual(comes(H, { k: 'punch', i: 4 }, AWAY, 21), ['place']);
  assert.deepEqual(comes(H, { k: 'hop', i: 0 }, AWAY, 22), ['slab', 'bursts'], 'a hop below opens the slab over it');
  assert.deepEqual(comes(H, { k: 'punch', i: 0 }, AWAY, 25), ['place', 'done'], 'one knock lights it, whatever fell there (the lead, 12-23)');
});
test('ring two: nothing costs a heart the first time it comes: the first hole, the first slab on him; and the third hit running in one place', () => {
  const H = hole(), hurts = (q: Parameters<typeof comes>[1], him = AWAY, at = 10) => { const was = { ...H.count }; comes(H, q, him, at); return [H.count.hearts - was.hearts, H.count.free - was.free]; };
  assert.deepEqual(hurts({ k: 'hop', i: 3, down: false, hit: true }), [0, 1], 'the first hop');
  assert.deepEqual(hurts({ k: 'hop', i: 1 }, { x: H.mid(1), down: true, safe: false }), [0, 1], 'the first slab that comes down on him');
  assert.deepEqual(hurts({ k: 'hop', i: 0 }, { x: H.mid(0), down: true, safe: false }), [1, 0], 'the next');
  assert.deepEqual([20, 30, 40, 50].map((at) => hurts({ k: 'punch', i: 2, hit: true }, AWAY, at)), [[1, 0], [1, 0], [0, 1], [1, 0]]);
});
test('ring two: from every floor he can have made there is a way out, by hops and knocks alone', () => {
  for (const easy of [false, true]) for (let holes = 0; holes < 32; holes++) for (let lies = 0; lies < 32; lies++) {
    if (lies & ~holes) continue;
    const H = hole(easy);
    for (let i = 0; i < 5; i++) { H.whole[i] = !(holes >> i & 1); H.lying[i] = !!(lies >> i & 1); }
    H.open = holes > 0;
    let at = 10;
    for (let k = 0; k < 12 && !H.done; k++) { const i = H.places.find((q) => !H.broken[q])!; comes(H, H.lit(i) ? { k: 'punch', i } : { k: 'hop', i: i ? i - 1 : 1 }, AWAY, at += 5); }
    assert.ok(H.done, `${easy ? 'Easy' : 'Normal'}, holes ${holes.toString(2)}, lying ${lies.toString(2)}`);
  }
});
test('a place that is lit stays lit, whatever comes down on it (READ-1, 12-23)', () => {
  const H = new GolemHoles(R.under, false);
  comes(H, { k: 'hop', i: 1 }, AWAY, 10); comes(H, { k: 'punch', i: 2 }, AWAY, 20); comes(H, { k: 'hop', i: 2 }, AWAY, 30); comes(H, { k: 'punch', i: 2 }, AWAY, 40);
  assert.deepEqual([H.broken[2], H.placeAt(H.mid(2))], [true, -1]);
});
test('ring two, played: the big wave sets him down by its flag; every hand that goes away gets there; who does nothing is never touched', () => {
  for (const s of ['normal', 'easy'] as const) for (const name of ['knows it', 'ordinary', 'child', 'does nothing']) for (const seed of [1, 2]) {
    const never = HANDS2[name].never, q = holesPlay(name, s, seed, never ? 15 : 120), at = `${s}, ${name}, ${seed}: ${q.told}`;
    assert.equal(q.home, !never, at);
    if (never || name === 'knows it') assert.equal(q.hearts, 0, at);
    if (q.before) assert.ok(q.before.copies >= 2, at);
  }
});
test('in the engine: a hole is a hole: he goes down it, walking or falling, and lands below', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, H = g.holes!;
  g.fight.awake = true; g.fight.part = 'broken';
  for (let i = 0; i < 130; i++) r.frame({});
  assert.equal(g.fight.part, 'two');
  assert.ok(Math.abs(r.p.x - (U.heap.x1 + 22)) < 3, `set down at ${r.p.x}`);
  assert.deepEqual({ ...(g as unknown as { rest: { x: number; away: number } }).rest, lit: 0 }, { x: U.heap.x1 + 22, away: 1, lit: 0 }, 'and his flag stands there, drawn by the piece, before the hall');
  H.whole[2] = false; H.open = true; for (const q of r.platforms) if (q.type === 'solid' && q.y === R.floor && Math.abs(q.x - (U.x + 2 * U.w)) < 1) q.broken = true;
  r.p.x = H.mid(3); r.p.y = R.floor;
  for (let i = 0; i < 40 && r.p.y < R.floor + 60; i++) r.frame({ left: true });
  for (let i = 0; i < 40; i++) r.frame({});
  assert.ok(Math.abs(r.p.y - (R.floor + U.deep)) < 1, `he stands ${(r.p.y - R.floor).toFixed(0)} px down`);
});

// ── ring three: let him finish (golemSentence.ts)
const calm = (x: number, up = 0, f: 1 | -1 = 1): SaidHim => ({ x, up, f, calm: true, moved: false, swung: false, rolled: false });
/** he walks there (or is there), knocks, and stands still at `to` till the giant is through, or so long */
const goes = (S: GolemSentence, x: number, up = 0) => S.step(DT, { ...calm(x, up), calm: false, moved: true }).map((e) => e.what);
const knocks = (S: GolemSentence, x: number, up = 0) => { goes(S, x, up); return S.step(DT, { ...calm(x, up), calm: false, swung: true }).map((e) => e.what); };
const waits = (S: GolemSentence, x: number, s: number, up = 0) => { const out: string[] = []; for (let t = 0; t < s; t += DT) out.push(...S.step(DT, calm(x, up)).map((e) => e.what)); return out; };
test('he says it only when Pokey stands still for a breath, and moving loses him nothing that was laid', () => {
  const S = new GolemSentence(false);
  assert.deepEqual(knocks(S, 30), ['knock']);
  for (let x = 30; x < 220; x += 8) goes(S, x);
  assert.deepEqual(waits(S, 220, SAID.breath - 0.2), [], 'not before');
  goes(S, 224);
  assert.deepEqual(waits(S, 220, SAID.breath + 0.1), ['speaks']);
  assert.deepEqual(goes(S, 224), ['moved']);
  assert.equal(S.knocks.length, 1);
  const e = waits(S, 220, 0.6 + SAID.breath + 1);
  assert.deepEqual([e.includes('knocks'), e.includes('sentence'), S.set, S.count.hearts], [true, true, 1, 0]);
});
test('a sentence is over with its last knock: he may move a moment after, and has lost nothing', () => {
  const S = new GolemSentence(false);
  knocks(S, 30); for (let x = 30; x < 220; x += 8) goes(S, x);
  const e = waits(S, 220, SAID.breath + 0.1 + SAID.knock + SAID.last + 0.1);
  assert.ok(e.includes('sentence'), e.join());
});
test('on his road he is walked over, and before that the eyes have told him so; beside it they run on', () => {
  const S = new GolemSentence(false);
  S.set = 2;
  knocks(S, 220, 258); knocks(S, 30); for (let x = 30; x < 410; x += 8) goes(S, x); knocks(S, 410); for (let x = 410; x > 220; x -= 8) goes(S, x);
  waits(S, 220, SAID.eyes.from + SAID.eyes.takes);
  assert.equal(S.eyes({ x: 220, up: 0 })?.on, true, 'he stands on it');
  assert.ok(waits(S, 220, 3).includes('walked'));
  const Q = new GolemSentence(false);
  knocks(Q, 30); for (let x = 30; x < 220; x += 8) goes(Q, x);
  waits(Q, 220, SAID.eyes.from + SAID.eyes.takes);
  assert.equal(Q.eyes({ x: 220, up: 0 })?.on, false);
});
test('who stands where a knock lands loses a heart, on Easy none; a place knocked on again is the new last word', () => {
  for (const easy of [false, true]) { const S = new GolemSentence(easy); knocks(S, 30); waits(S, 30, 4); assert.deepEqual([S.count.hearts, S.count.free], easy ? [0, 1] : [1, 0]); }
  const S = new GolemSentence(false); S.set = 2;
  knocks(S, 30); knocks(S, 410); knocks(S, 30);
  assert.deepEqual(S.knocks.map((k) => k.q), [2, 0]);
});
test('a stumble is no part of the road: one slip off the stairs, and the giant still goes by the way that got him there', () => {
  const S = new GolemSentence(false); S.set = 1;
  knocks(S, 402);
  for (const [x, up] of [[354, 0], [354, 86], [337, 86]]) goes(S, x, up);
  for (let x = 330; x > 200; x -= 8) goes(S, x, 0); // (off the stair, and across the plain stone)
  for (let x = 200; x < 354; x += 8) goes(S, x, 0);
  for (const [x, up] of [[354, 0], [354, 86], [337, 86], [337, 172], [298, 172], [298, 258], [220, 258]]) goes(S, x, up);
  knocks(S, 220, 258);
  assert.ok(S.road.slice(0, S.knocks[1].i + 1).every(([x, up]) => up > 80 || x > 330), JSON.stringify(S.road));
  for (const [x, up] of [[130, 258], [40, 0], [130, 0], [220, 0]]) goes(S, x, up);
  assert.ok(waits(S, 220, 5).includes('sentence'));
});
test('hit twice running by one place, the third time is for nothing, as in the first two rounds', () => {
  const S = new GolemSentence(false);
  for (const [hearts, free] of [[1, 0], [2, 0], [2, 1], [3, 1]]) { knocks(S, 30); waits(S, 30, 3.2); assert.deepEqual([S.count.hearts, S.count.free], [hearts, free]); }
});
test('a finger that taps twice taps once: the second loses nothing of what was laid; and any new order is laid by simply knocking it', () => {
  const S = new GolemSentence(false); S.set = 2;
  const at: ReadonlyArray<readonly [number, number]> = [[30, 0], [220, 258], [410, 0]], lay = (o: number[]) => { for (const q of o) for (let k = 0; k < 2; k++) knocks(S, ...at[q]); return S.knocks.map((k) => k.q); }, all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const a of all) for (const b of all) { S.again(); assert.deepEqual(lay(a), a); assert.deepEqual(lay(b), b); }
});
test('a thousand clumsy lines, every order, wherever he wandered between: at least two places stay free, and on each of them the sentence is said whole', () => {
  // (the room as a map: where he can be, and where he gets to from there)
  const N: Record<string, [x: number, up: number, to: string]> = { a: [30, 0, 'b'], b: [80, 0, 'acA'], c: [140, 0, 'bdA'], d: [220, 24, 'ce'], e: [300, 0, 'dfB'], f: [360, 0, 'egB'], g: [410, 0, 'f'], A: [90, 86, 'bcC'], B: [350, 86, 'feD'], C: [130, 172, 'AbE'], D: [310, 172, 'BfF'], E: [160, 258, 'CHab'], H: [220, 258, 'EF'], F: [280, 258, 'DHgf'] }, home = ['a', 'H', 'g'];
  let seed = 7, fewest = 99, short = 0, corners = 0, ways = 0;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296, orders = [[0, 1, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 0, 2], [1, 2, 0]];
  for (let n = 0; n < 1000; n++) {
    const S = new GolemSentence(false), order = orders[n % 6]; S.set = 2;
    let at = home[order[0]], pos: [number, number] = [N[at][0], N[at][1]];
    const walk = (to: string) => { const [x, up] = N[to], [a, b] = pos, k = Math.max(1, Math.ceil(Math.hypot(x - a, up - b) / 9)), dx = rnd() * 16 - 8; for (let i = 1; i <= k; i++) goes(S, a + (x + dx - a) * (i / k), b + (up - b) * (i / k)); pos = [x + dx, up]; at = to; };
    for (const q of order) {
      // (so many steps anywhere, and then he finds the way)
      for (let i = Math.floor(rnd() * 22); i > 0; i--) { const to = N[at][2]; walk(to[Math.floor(rnd() * to.length)]); }
      for (let i = 0; i < 4000 && at !== home[q]; i++) { const to = N[at][2]; walk(to[Math.floor(rnd() * to.length)]); }
      assert.equal(at, home[q]); knocks(S, ...pos);
    }
    assert.deepEqual(S.knocks.map((k) => k.q), order);
    const line = S.road.slice(0, S.knocks[2].i + 1), free = freeStands(line, S.knocks), what = `line ${n}, ${order}`;
    fewest = Math.min(fewest, free.length); if (line.length < 200) short++; corners += S.corners; ways += 2;
    assert.ok(free.length >= 2, `${what}: ${free.length} free`);
    for (const [x, up] of free) { const T = Object.assign(new GolemSentence(false), { set: 2, knocks: S.knocks.map((k) => ({ ...k })), road: line.map((q) => [...q]) }); const e = waits(T, x, 6, up); assert.ok(e.includes('done') && !T.count.hearts && !T.count.walked, `${what}, at ${x} up ${up}: ${e}`); }
  }
  assert.equal(fewest >= 2, true);
  // (and he goes by the stairs Pokey took, but where that leaves nowhere to stand)
  assert.ok(corners <= ways * 0.06, `${corners} of ${ways} ways by other stairs than his`);
});
test('he does what Pokey did: up on the right, and his line goes up on the right, however long he wandered first', () => {
  const S = new GolemSentence(false), lap = () => { for (let x = 30; x <= 410; x += 8) goes(S, x); for (let x = 410; x >= 30; x -= 8) goes(S, x); }; S.set = 2;
  // (up on the left, a look at the ledge, down again, across, and up on the right: READ-1's way, and longer)
  knocks(S, 30); lap(); for (const [x, up] of [[60, 86], [100, 172], [150, 258], [100, 172], [60, 86], [40, 0]]) goes(S, x, up); lap(); for (let x = 30; x < 380; x += 8) goes(S, x);
  for (const [x, up] of [[380, 86], [340, 172], [298, 258], [220, 258]]) goes(S, x, up); knocks(S, 220, 258);
  for (const [x, up] of [[298, 258], [340, 172], [380, 86], [410, 0]]) goes(S, x, up); knocks(S, 410);
  const line = S.road.slice(0, S.knocks[2].i + 1);
  assert.ok(line.some(([x, up]) => x > 330 && up > 80), 'by the right stairs');
  assert.ok(!line.some(([x, up]) => x < 200 && up > 80), 'and never by the left ones');
  assert.equal(S.corners, 0);
  assert.ok(freeStands(line, S.knocks).length >= 2);
  for (const [from, to] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 2], [2, 0]]) for (const up of [0, 2] as const) for (const down of [0, 2] as const) {
    const by = { up: from === 1 ? null : up, down: to === 1 ? null : down };
    if (from !== 1 && to !== 1 && up === down) continue;
    assert.deepEqual(sidesOf(shortWay(from, to, by), from, to), by, `${from} to ${to}`);
  }
});
test('what the eye sees is what counts: whoever stands in the ring where the fist comes down is hit, whoever is out of it is not, on both sides of it', () => {
  for (const f of [1, -1] as const) for (const off of [-70, -50, -40, 0, 40, 50, 70]) {
    const it = new CopyHand({ x0: 0, x1: 440, floor: 0, lies: 220 }, 1, () => 0); it.fists = true;
    const him = { x: 220, y: 0, facing: f, grounded: true, climbing: false, vy: 0, swings: 0 }; it.step(DT, him); it.step(DT, { ...him, swings: 1 });
    let hit = false; for (let i = 0; i < 40; i++) hit ||= it.step(DT, { ...him, x: 220 + f * COPY.fist + off, swings: 1 }).some((e) => e.what === 'landed' && e.hit);
    assert.equal(hit, Math.abs(off) < COPY.hits, `facing ${f}, ${off} off the ring's middle`);
  }
});
test('he stood wrong: from then a place is lit where nothing comes; there it is said, and the light goes', () => {
  const S = new GolemSentence(false); S.set = 2;
  knocks(S, 30); for (let x = 30; x < 410; x += 8) goes(S, x); knocks(S, 410); for (let x = 410; x > 350; x -= 8) goes(S, x);
  for (const [x, up] of [[354, 86], [310, 172], [280, 258]]) goes(S, x, up); knocks(S, 220, 258);
  for (const [x, up] of [[330, 170], [360, 0], [220, 24]]) goes(S, x, up);
  assert.equal(S.stand, null);
  assert.ok(waits(S, 220, 4, 24).some((q) => q === 'walked' || q === 'hit'));
  assert.ok(S.stand && STANDS.includes(S.stand));
  const [x, up] = (S as { stand: readonly [number, number] }).stand; goes(S, x, up);
  assert.ok(waits(S, x, 6, up).includes('done')); assert.equal(S.stand, null);
});
test('ring two: it counts where his fist is seen to land, not where Pokey stood', () => {
  for (const [off, ok] of [[40, true], [-40, true], [71, true], [-71, true], [73, false]] as const) { const H = hole(true); H.whole[3] = false; H.open = true; const e = H.step(DT, [{ k: 'punch', x: H.mid(4) + off - 28, at2: H.mid(4) + off, hit: false, down: true, did: 8, at: 10 }], AWAY).map((q) => q.what); assert.equal(e.includes('place'), ok, `fist ${off} off: ${e}`); }
});
test('he waits till all of it is laid: whoever thinks between two knocks, however long, loses nothing; he looks over to the place that is missing, and speaks a breath after the last', () => {
  for (const easy of [false, true]) {
    const S = new GolemSentence(easy); S.set = 1;
    knocks(S, 410); assert.equal(S.laid, false);
    assert.deepEqual(waits(S, 300, 30), [], 'half a minute, and not a word');
    assert.deepEqual(S.eyes({ x: 300, up: 0 }), { x: 220, on: false });
    knocks(S, 220, 258); assert.equal(S.laid, true);
    assert.ok(waits(S, 130, SAID.breath + 0.1).includes('speaks'));
  }
});
test('ring three, played: every hand that stands still gets there; who never does, or never knocks, loses nothing and stays', () => {
  for (const s of ['normal', 'easy'] as const) for (const name of Object.keys(HANDS3)) for (const seed of name === 'child' ? [1, 2, 12] : [1]) {
    const never = HANDS3[name].never, q = saidPlay(name, s, seed, never ? 20 : 150), at = `${s}, ${name}, ${seed}: ${q.told}`;
    assert.equal(q.home, !never, at);
    if (never || s === 'easy' || name === 'knows it') assert.equal(q.hearts, 0, at);
  }
});
const third = (s: 'normal' | 'easy' = 'normal') => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, s), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece;
  g.fight.awake = true; g.fight.part = 'broken';
  for (let i = 0; i < 200 && g.fight.part === ('broken' as string); i++) r.frame({});
  return { r, g };
};
test('in the engine: the third place lit, and within a breath the giant laughs and has him by the hand; then he stands in the middle on whole ground', () => {
  const { r, g } = third(), H = g.holes!;
  for (const i of [1, 3]) { H.whole[i] = false; H.open = true; }
  H.broken[0] = H.broken[2] = true; H.whole[4] = false; r.p.x = H.mid(3); r.p.y = R.floor + U.deep;
  for (let i = 0; i < 5; i++) r.frame({});
  g.it.awake = 1;
  g.it.todo.push({ k: 'punch', x: H.mid(4), y: R.floor + U.deep, f: 1, t: g.it.t - 2, at: g.it.t + DT });
  const ha: Array<[number, number]> = [], was = sound.stoneSays; sound.stoneSays = (say, beat = 0) => { if (say === 'ha') ha.push([beat, g.it.t]); };
  let sighed = 0; const sigh = sound.playStoneSigh; sound.playStoneSigh = () => { sighed++; };
  let done = -1, held = -1;
  for (let i = 0; i < 300 && g.fight.part !== 'three'; i++) { r.frame({}); if (done < 0 && g.fight.part === 'after') done = g.it.t; if (held < 0 && g.stops()) held = g.it.t; }
  assert.ok(done > 0 && held - done < SAID.breath, `lit at ${done}, by the hand at ${held}`);
  assert.ok(g.told.some((q) => q.what === 'he laughs'));
  sound.stoneSays = was; sound.playStoneSigh = sigh;
  assert.equal(sighed, 0, 'he does not sigh and laugh at once (heard on the page, 12-24)');
  assert.deepEqual(ha.map(([n]) => n), [0, 1, 2, 3, 4, 5], 'and he is heard laughing, every beat once');
  for (let i = 1; i < ha.length; i++) assert.ok(Math.abs(ha[i][1] - ha[i - 1][1] - (2 * Math.PI) / 15) < DT + 1e-6, 'on every second bob of his face');
  assert.deepEqual([g.fight.part, H.whole.every(Boolean)], ['three', true]);
  assert.ok(Math.abs(r.p.x - (R.x0 + 220)) < 4 && R.floor - r.p.y >= SAID.stone.h - 9, `at x ${r.p.x}, up ${R.floor - r.p.y}`);
});
test('in the engine: straight up from each stair he is on the next, both sides; and back at the flag what was said stays said', () => {
  const { r, g } = third();
  g.holes!.done = true; g.fight.part = 'after';
  for (let i = 0; i < 300 && g.fight.part !== ('three' as string); i++) r.frame({});
  for (const m of [(v: number) => v, (v: number) => 440 - v]) for (const [x, from, to] of [[354, 0, 86], [337, 86, 172], [298, 172, 258]]) {
    r.p.x = R.x0 + m(x); r.p.y = R.floor - from; r.p.vx = r.p.vy = 0; r.p.grounded = true;
    for (let i = 0; i < 3; i++) r.frame({});
    for (let i = 0; i < 40; i++) { r.frame({ jump: i < 7, press: i === 0 }); if (i > 5 && r.p.grounded) break; }
    assert.equal(Math.round(R.floor - r.p.y), to, `from ${from} at ${m(x)}`);
  }
  g.said!.set = 1; g.said!.knocks.push({ q: 1, i: 0, x: 220, up: 258 });
  g.respawn();
  assert.deepEqual([g.fight.part, g.said!.set, g.said!.knocks.length], ['three', 1, 0]);
});
test('the level opens on him asleep: his hand goes up to the itch in his sleep and falls back, twice; then, if nobody begins, he wakes, taps the floor twice and waits; whoever has done something is not asked', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, said = (w: string) => g.told.filter((q) => q.what === w).length, taps = () => said('taps');
  const S = g as unknown as { dozes: boolean; reach: number }, at = { x: g.it.hand.x, y: g.it.hand.y }; let most = 0;
  for (let i = 0; i < 30 * RUNE.asks.after - 6; i++) { r.frame({}); assert.ok(S.dozes); most = Math.max(most, S.reach); assert.deepEqual([g.it.hand.x, g.it.hand.y, g.it.awake], [at.x, at.y, 0], 'what the hand knows of itself is that it lies'); }
  assert.equal(taps(), 0); assert.equal(most, 1); assert.equal(said('gives his itch up in his sleep'), 2);
  // (seen once through after the start card is gone, 4.5 s)
  assert.ok(RUNE.dozes.first + RUNE.dozes.every > 4.5 && RUNE.dozes.first + RUNE.dozes.every + RUNE.dozes.goes + RUNE.dozes.strains + RUNE.dozes.falls <= RUNE.asks.after);
  for (let i = 0; i < 45; i++) r.frame({});
  assert.equal(taps(), 2); assert.equal(S.dozes, false); assert.equal(S.reach, 0);
  for (let i = 0; i < 20; i++) r.frame({ jump: i < 8, press: i === 0 });
  for (let i = 0; i < 30 * 16; i++) r.frame({});
  assert.equal(taps(), 2);
  assert.equal(g.it.hand.up, 0);
});
test('the first thing Pokey does wakes him, at once, wherever his hand is; it is back on the floor before it copies him', () => {
  for (const after of [20, 40, 70, 95]) {
    const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, S = g as unknown as { dozes: boolean; reach: number };
    for (let i = 0; i < after; i++) r.frame({});
    const heard: string[] = [], says = sound.stoneSays; sound.stoneSays = (say) => { heard.push(say); };
    for (let i = 0; i < 45 && S.dozes; i++) r.frame({ jump: i < 10, press: i === 0 });
    sound.stoneSays = says;
    assert.equal(S.dozes, false, `after ${after} frames`);
    assert.equal(g.told.filter((q) => q.what === 'his eyes open').length, 1);
    assert.deepEqual(heard, ['wakes'], 'one long breath as his eyes open');
    let n = 0; while (g.it.awake <= 0 && n++ < 90) r.frame({});
    assert.ok(g.it.awake > 0); assert.equal(S.reach, 0, `after ${after} frames: his hand is down again before it wakes`);
  }
});

test('between copies he tries for his itch and stops short of it; a new deed is copied in its place, to the frame', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece;
  const tries = () => g.told.filter((q) => q.what === 'he tries for his itch').length, hop = () => { for (let i = 0; i < 24; i++) r.frame({ right: i < 12, jump: i < 7, press: i === 0 }); };
  hop();
  for (let i = 0; i < 120 && !tries(); i++) r.frame({ right: i % 40 < 6, left: i % 40 > 20 && i % 40 < 27 });
  assert.equal(tries(), 1);
  for (let i = 0; i < 12; i++) r.frame({});
  hop();
  for (let i = 0; i < 40 && !g.it.todo.length; i++) r.frame({});
  const q = g.it.todo[0], n = g.it.count.copied; assert.ok(q, 'it is remembered');
  for (let i = 0; i < 90 && g.it.count.copied === n; i++) r.frame({});
  assert.ok(Math.abs(g.it.t - q.at) < 2 * DT && Math.abs(g.it.hand.x - q.x) < 2, `at ${g.it.t.toFixed(2)} for ${q.at.toFixed(2)}, x ${g.it.hand.x.toFixed(0)} for ${q.x.toFixed(0)}`);
});
test('on the buttons the floor stands over the top of Kick, on every phone', () => {
  for (const h of [568, 640, 720, 780, 844, 932]) { const b = Math.max(54, Math.min(80, 0.15 * h)), kick = h - 2.45 * b - (h > 700 ? 34 : 10); assert.ok(padClear(h) * h <= kick - 6 && padClear(h) > 0.55, `${h}: ${(padClear(h) * h).toFixed(0)} for ${kick.toFixed(0)}`); }
});

test('after it: the rune comes off, he says it, his open hand takes Pokey to what was behind it, and the level is won; the sentries lift their mosses a breath after a ring, and turn round at the end', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), e = r.e as unknown as { pieces: Array<{ kind: string }>; fightWon: boolean; boss: unknown; currentStage: { collectibles: Array<{ type: string }>; config: { goalWords?: string } } }, g = e.pieces.find((q) => q.kind === 'copyHand') as GolemPiece, men = (g as unknown as { men: Array<{ moss: number; turned?: boolean }> }).men;
  assert.equal(e.boss, null, 'nobody to strike');
  assert.equal(e.currentStage.config.goalWords, 'Find out what the big one wants');
  assert.ok(!e.currentStage.collectibles.some((c) => c.type === 'exit_totem'), 'no door, so no word about one');
  g.fight.awake = true; g.fight.part = 'three'; g.said!.set = 2; g.said!.tries[2] = 0;
  const S = g.said!;
  S.knocks = [0, 1, 2].map((q) => ({ q, i: q, x: 30, up: 0 })); S.road = [[30, 0], [30, 0], [30, 0]];
  r.p.x = R.x0 + 330; r.p.y = R.floor; for (const q of (g as unknown as { floors: Array<{ broken?: boolean }> }).floors) q.broken = false;
  let hats = -1, ended = -1;
  for (let i = 0; i < 30 * 26 && !e.fightWon; i++) { r.frame({}); if (ended < 0 && (g.fight.part as string) === 'end') ended = g.it.t; if (ended > 0 && hats < 0 && men[0].moss > 0.1) hats = g.it.t; }
  assert.ok(e.fightWon, g.told.map((q) => q.what).join(', '));
  const said = g.told.map((q) => q.what).filter((q) => ['the rune comes off', 'he says it', 'lifts him to it', 'won'].includes(q));
  assert.deepEqual(said, ['the rune comes off', 'he says it', 'lifts him to it', 'won']);
  assert.ok(Math.abs(hats - ended - SAID.breath) < 0.2, `mosses ${(hats - ended).toFixed(2)} s after the ring`);
  assert.ok(men.every((m) => m.turned), 'they look away');
  assert.ok(R.floor - r.p.y > 40, `he is up there: ${(R.floor - r.p.y).toFixed(0)}`);
});

test('the wave that has to be hopped is fair: the shared hand, 100 waves a time. An ordinary thumb that hops as it looks near loses few, on the glass and on the button (the lead: no more than 25)', () => {
  assert.ok(waves('ordinary', 'touch', 85, 100) <= 10, 'a flick'); assert.ok(waves('ordinary', 'touch', 100, 100) <= 10, 'a flick, earlier');
  assert.ok(waves('ordinary', 'pad', 85, 100) <= 25, 'the Jump button'); assert.ok(waves('sure', 'pad', 70, 100) <= 25, 'a sure thumb, late');
});

test('in the scenes after it he is no heap of stones: he sits there whole and big, behind Pokey, and does what the line asks', () => {
  const cards = bossPanels(7, 'defeat', 'Stone Idol Golem').filter((c) => c.speaker);
  assert.ok(cards.length === 8 && !cards.some((c) => /broken|beaten/.test(c.text ?? '')));
  for (const c of cards) {
    const who = c.scene.actors, him = who.findIndex((a) => a.kind === 'giant'), pokey = who.findIndex((a) => a.kind === 'milo');
    assert.ok(him === 0 && pokey > him, `${c.text}: he is drawn first, Pokey before him`);
    assert.ok(!who.some((a) => a.kind === 'boss'), `${c.text}: nobody has beaten him`);
    assert.equal(who[him].giant === 'listens', c.speaker === 'Pokey', c.text);
  }
  assert.equal(cards.find((c) => /photograph/.test(c.text ?? ''))?.scene.actors[0].giant, 'shows', 'he looks down at what he has kept');
  // (before a fight, and in every other world, the guardians stand as they stood)
  assert.ok(bossPanels(7, 'intro', 'Stone Idol Golem').every((c) => !c.scene.actors.some((a) => a.kind === 'giant')));
  assert.ok(bossPanels(10, 'defeat', 'General Iron-Claw').some((c) => c.scene.actors.some((a) => a.kind === 'boss' && a.beaten)));
});
// ── Pokey's two lines (golemFight.ts POKEY_SAYS)
const lines = (g: GolemPiece) => g.told.filter((q) => q.what.startsWith('Pokey: ')).map((q) => q.what.slice(7));
test('as round one begins Pokey says the one rule of it all, once; nothing before it, not in the harmless minute', () => {
  const r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece;
  for (let i = 0; i < 90; i++) r.frame({});
  assert.deepEqual(lines(g), []);
  g.fight.awake = true; g.fight.part = 'one';
  for (let i = 0; i < 30; i++) r.frame({});
  assert.deepEqual(lines(g), [], 'not while nothing can be lost yet');
  g.fight.hearts = true;
  for (let i = 0; i < 300; i++) r.frame({});
  assert.deepEqual(lines(g), [POKEY_SAYS.rule]);
});
test("round three: whoever finds it is told nothing; whoever says no sentence to its end for 12 s, or is hit twice, hears 'I'll stand still', once", () => {
  const to = () => { const q = third(); q.g.holes!.done = true; q.g.fight.part = 'after'; for (let i = 0; i < 300 && q.g.fight.part !== ('three' as string); i++) q.r.frame({}); assert.equal(q.g.fight.part, 'three'); return q; };
  { const { r, g } = to(); g.said!.count.said = 1; for (let i = 0; i < 30 * 30; i++) r.frame({}); assert.deepEqual(lines(g), []); }
  { const { r, g } = to(); for (let i = 0; i < 30 * (POKEY_SAYS.after - 1); i++) r.frame({}); assert.deepEqual(lines(g), []); for (let i = 0; i < 90; i++) r.frame({}); assert.deepEqual(lines(g), [POKEY_SAYS.still]); for (let i = 0; i < 900; i++) r.frame({}); assert.equal(lines(g).length, 1); }
  { const { r, g } = to(); g.said!.count.said = 1; g.said!.count.hearts = 1; for (let i = 0; i < 9; i++) r.frame({}); assert.deepEqual(lines(g), []); g.said!.count.free = 1; for (let i = 0; i < 9; i++) r.frame({}); assert.deepEqual(lines(g), [POKEY_SAYS.still]); }
});

test('the third ring where he sits low: his head stands higher, so that his whole smile is over the top ledge and his eyes are over the high place (golemStone.ts: mouth 226 up, 42 down from there; eyes 331 up, 30 round)', () => {
  const top = Math.max(...SAID.steps.map((s) => s[2])), place = Math.max(...SAID.places.map((q) => q[1]));
  assert.ok(226 + SAID.high - 42 >= top && 331 + SAID.high - 30 > place + 20, `${226 + SAID.high - 42} over ${top}; ${331 + SAID.high - 30} over ${place + 20}`);
});

test('ring two: A BLOW WHOSE PICTURE TOUCHES THE PLACE LIGHTS IT: from the wall too, facing it, where it came down 46 px off and for nothing, 90 s long (the lead, 12-24)', () => {
  for (const easy of [true, false]) for (const [fell, i, x, f] of [[[1, 2], 0, R.x0 + 22, -1], [[1, 2], 0, R.x0 + 22, 1], [[3], 4, U.heap.x0 - 26, 1]] as const) {
    const H = hole(easy); for (const k of fell) H.whole[k] = false; H.open = true;
    const e = H.step(DT, [{ k: 'punch', x, at2: x + f * COPY.fist, hit: false, down: true, did: 8, at: 10 }], AWAY);
    assert.deepEqual(e.filter((q) => q.what === 'place').map((q) => (q as { i: number }).i), [i], `${easy ? 'Easy' : 'Normal'}, x ${x}, facing ${f}`);
  }
});
test('ring two: who comes down for nothing twice running on Easy, four times on Normal, is helped the next time: his fist goes to a place he gets in to, or the slab he knocks on gives way, for nothing', () => {
  for (const easy of [true, false]) {
    const n = HOLES.help[easy ? 'easy' : 'normal'], knock = (H: GolemHoles, at2: number, at: number, hit = false) => H.step(DT, [{ k: 'punch', x: at2, at2: H.aim(at2), hit, down: true, did: at - 2, at }], AWAY);
    // (in the light, always beside it: as far from every place as he can be)
    const H = hole(easy); H.whole[easy ? 2 : 4] = false; H.open = true;
    const beside = easy ? H.mid(2) : R.x1 - 30; let k = 0; for (; k < 9 && !knock(H, beside, 10 + 5 * k).some((q) => q.what === 'place' || q.what === 'slab'); k++);
    assert.equal(k, n, 'the next one after so many');
    // (in the dark: the slab over it)
    const D = hole(easy); D.whole[4] = false; D.open = true;
    let m = 0, last: ReturnType<typeof knock> = []; for (; m < 9; m++) { last = knock(D, D.mid(0) + 10, 10 + 5 * m); if (last.some((q) => q.what === 'slab')) break; }
    assert.equal(m, n); assert.equal(D.whole[0], false); assert.ok(D.falling[0].free, 'and costs nobody a heart');
    // (two quick knocks are one)
    const Q = hole(easy); Q.whole[4] = false; Q.open = true; Q.step(DT, [{ k: 'punch', x: Q.mid(0), hit: false, down: true, did: 8, at: 10 }], AWAY); Q.step(DT, [{ k: 'punch', x: Q.mid(0), hit: false, down: true, did: 8.2, at: 10.2 }], AWAY); Q.step(DT, [{ k: 'punch', x: Q.mid(0), hit: false, down: true, did: 8.4, at: 10.4 }], AWAY);
    assert.equal(Q.helps, false);
  }
});

test('ring two, played: WHO ONLY EVER KNOCKS GETS THROUGH, wherever he does it from: Easy in 45 s, Normal in 65, no heart lost (before, 150 s and 50 knocks and still there; the lead, 12-24)', () => {
  const spots: Array<[string, (d: () => number) => [number, 1 | -1]]> = [['the left wall, facing it', () => [394, -1]], ['the left wall, his back to it', () => [394, 1]], ['the middle', () => [546, 1]], ['the right wall, facing it', () => [784, 1]], ['anywhere', (d) => [394 + d() * 390, d() < 0.5 ? 1 : -1]]];
  for (const s of ['easy', 'normal'] as const) for (const [name, spot] of spots) for (const [seed, hop] of [[1, 610], [2, 546], [3, 478]] as const) {
    const q = stubbornPlay(s, spot, seed, hop); assert.ok(q.t < (s === 'easy' ? 45 : 65) && q.hearts === 0, `${s}, ${name}, ${seed}: ${q.t.toFixed(0)} s, ${q.knocks} knocks, ${q.hearts} hearts`);
  }
});
