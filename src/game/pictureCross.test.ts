/** THE COURT CROSSED FROM ABOVE (ENG-W7DIG, rule two): pictures/cross.ts, and it on the engine in the frame every picture shares */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_ROW, DIG_TOY, digToyLayout } from './direct/digHarness.ts';
import { CROSS, CROSS_FIRST, CROSS_WATER, CrossGame, easier, type CrossEvent, type CrossSpec } from './pictures/cross.ts';
import type { Way } from './pictures/picture.ts';
import type { PicturePiece } from './pieces/picturePiece.ts';
import { ACROSS, NEAREST, cross } from '../../tools/difficulty/crossHand.ts';

const run = (g: CrossGame, way: Way | null, s: number): CrossEvent[] => { const out: CrossEvent[] = []; for (let i = 0; i < Math.round(s / DT); i++) out.push(...g.step(DT, way)); return out; };
/** no giants at all, or the ones given */
const quiet = (lanes: CrossSpec['lanes'] = []): CrossSpec => ({ ...CROSS_FIRST, lanes });
const flick = (g: CrossGame, w: Way) => { const a = [...g.step(DT, w)]; a.push(...run(g, null, CROSS.hop + 0.05)); return a; };

test('the first crossing is the scout\'s, square by square, and its rows step their own ways and times', () => {
  const g = new CrossGame(CROSS_FIRST, 1), row = (y: number) => [...Array(9)].map((_, x) => (g.foot(g.lane(y)!, x) ? 'f' : '.')).join('');
  assert.deepEqual([1, 3, 5, 7].map(row), ['.f.f.f...', '.f.f...f.', '.f.f...f.', 'f.f.....f']);
  for (const l of g.lanes) l.steps++;
  assert.deepEqual([1, 3, 5, 7].map(row), ['f.f.f....', '..f.f...f', 'f.f...f.f', '.f.f.....'], 'the oldest and the panthers to the left, owls and crocodiles to the right, the ring coming round');
  assert.deepEqual(g.lanes.map((l) => [l.way, g.beat(l)]), [[-1, 1.04], [1, 1.3], [-1, 1.4], [1, 1.5]]);
  for (const y of [2, 4, 6, 8]) assert.equal(g.lane(y), undefined, 'a bank after every row');
});

test('a foot never comes down without its shadow first, the whole time; on Easy longer, and everybody slower', () => {
  for (const spec of [CROSS_FIRST, easier(CROSS_FIRST)]) for (const filled of [0, 4]) {
    const g = new CrossGame(spec, 3);
    for (let i = 0; i < filled; i++) g.squares.push({ x: i * 2, y: 0 });
    const since = new Map<string, number>();
    let landed = 0;
    for (let i = 0; i < 1800; i++) {
      const was = g.lanes.map((l) => l.steps);
      g.step(DT, null);
      g.lanes.forEach((l, k) => { for (let x = 0; x < 9; x++) {
        const key = `${k},${x}`;
        if (l.steps !== was[k]) { if (g.foot(l, x)) { landed++; assert.ok((since.get(key) ?? 0) >= spec.shadow - 2 * DT || i < 30, `${key}: its shadow was there ${since.get(key)} s`); } since.delete(key); }
        if (g.shadow(l, x)) since.set(key, (since.get(key) ?? 0) + DT);
      } });
    }
    assert.ok(landed > 200);
  }
  assert.ok(easier(CROSS_FIRST).shadow === 0.75 && easier(CROSS_FIRST).lanes[0].beat === 1.04 * 1.25);
});

test('one slide is one square; held on he goes again after a rest; a turn said in the middle of a hop is kept; he always stops on a square', () => {
  const g = new CrossGame(quiet(), 1);
  assert.equal(run(g, 'up', CROSS.hop + CROSS.again - 0.1).filter((e) => e === 'hop').length, 1, 'a slide not let go at once');
  run(g, null, 0.5);
  assert.deepEqual([g.him.x, g.him.y, g.him.hop], [4, 7, 1]);
  const held = run(g, 'left', 1.2).filter((e) => e === 'hop').length;
  assert.ok(held >= 2 && held <= 3, `${held}`);
  run(g, null, 0.5);
  const { x, y } = g.him;
  g.step(DT, 'up'); g.step(DT, null); g.step(DT, 'right'); run(g, null, 0.6);
  assert.deepEqual([g.him.x, g.him.y, g.him.hop], [x + 1, y - 1, 1]);
});

test('a foot that comes down on him is a chip; one that stands there is only in the way', () => {
  const lane = { y: 7, ring: '....f.......', way: 1 as const, beat: 1, who: 'panther' as const };
  const g = new CrossGame(quiet([lane]), 1);
  // (standing right before him)
  assert.deepEqual(flick(g, 'up').filter((e) => e !== 'step'), ['bump']);
  assert.deepEqual([g.him.y, g.hurt], [8, 0]);
  const h = new CrossGame(quiet([{ ...lane, ring: '..f.........' }]), 1);
  flick(h, 'up');
  assert.equal(h.him.y, 7);
  const ev = run(h, null, 3);
  assert.ok(ev.includes('chip') && ev.includes('drawn'));
  assert.deepEqual([h.him.x, h.him.y, h.him.state, h.hurt, h.squares.length], [4, 8, 'in', 1, 0]);
});

test('he sits them down in any order: each chair once, never through a wall; the order is what he hands back; all giants quicker by each', () => {
  const g = new CrossGame({ ...quiet(), lanes: [] }, 1), order = [6, 0, 8, 2, 4];
  for (const [n, c] of order.entries()) {
    while (g.him.x !== c) flick(g, c > g.him.x ? 'right' : 'left');
    while (g.him.y > 1) flick(g, 'up');
    if (n === 0) { flick(g, 'left'); assert.ok(flick(g, 'up').includes('bump'), 'a wall between'); flick(g, 'right'); }
    const ev = flick(g, 'up');
    assert.ok(ev.includes('seat'));
    assert.equal(g.done, n === 4);
    if (n === 4) break;
    run(g, null, CROSS.sit + 0.1);
    assert.deepEqual([g.him.x, g.him.y], [4, 8]);
    assert.ok(!g.free(c, 0), 'it is taken');
  }
  assert.deepEqual(g.squares, order.map((x) => ({ x, y: 0 })));
  const q = new CrossGame(CROSS_FIRST, 1), b = q.beat(q.lanes[0]);
  q.squares.push({ x: 0, y: 0 });
  assert.ok(Math.abs(q.beat(q.lanes[0]) - b * 0.95) < 1e-9);
  q.squares.push({ x: 2, y: 0 }, { x: 4, y: 0 });
  for (const l of q.lanes) assert.ok(Math.abs(q.beat(l) - (l.beat * 0.95 ** 3) / 1.1) < 1e-9, 'and after the third, all a tenth quicker again');
});

test('the third chip with the same animal puts him out, what he filled stays, and he starts clean when he comes in again; a push on out at the foot leaves, a thumb still held does not', () => {
  const g = new CrossGame(quiet([{ y: 7, ring: '..f.f.f.f.f.f.', way: 1, beat: 1, who: 'owl' }]), 1);
  g.squares.push({ x: 2, y: 0 });
  let outs = 0;
  for (let i = 0; i < 3000 && !outs; i++) outs += g.step(DT, i % 12 || g.him.y < 8 ? null : 'up').filter((e) => e === 'put-out').length;
  assert.deepEqual([outs, g.hurt, g.chips, g.squares.length], [1, 3, 0, 1]);
  // (three tries for each little one: two chips, then it is in its chair, and the next has all three)
  const n = new CrossGame(quiet(), 1);
  n.chips = n.hurt = 2;
  for (let i = 0; i < 8; i++) flick(n, 'up');
  assert.deepEqual([n.squares.length, n.chips, n.hurt], [1, 0, 2]);
  const q = new CrossGame(quiet(), 1);
  run(q, null, 0.1);
  assert.ok(!run(q, 'down', CROSS.leave - 0.1).includes('leave'));
  run(q, null, 0.1);
  assert.ok(run(q, 'down', CROSS.leave + 0.1).includes('leave'));
  // (chipped with the thumb held down, and drawn again at the foot: he stays)
  const d = new CrossGame(quiet(), 1);
  Object.assign(d.him, { state: 'rub', t: 0 });
  assert.ok(!run(d, 'down', 4).includes('leave'));
});

test('a human hand fills all five, nearest first or left to right, a child too, and Easy is kinder', () => {
  const chips = (spec: CrossSpec, order: readonly number[], who: 'sure' | 'ordinary' | 'child') => { let n = 0; for (let s = 1; s <= 60; s++) { const p = cross(spec, who, s, order); assert.ok(p.done, `${who} ${s}`); assert.deepEqual(p.order, order); n += p.chips; } return n / 60; };
  const child = chips(CROSS_FIRST, NEAREST, 'child'), easy = chips(easier(CROSS_FIRST), NEAREST, 'child');
  chips(CROSS_FIRST, ACROSS, 'child');
  assert.ok(chips(CROSS_FIRST, NEAREST, 'sure') < 0.2);
  assert.ok(child < 3 && easy < child / 2, `${child} ${easy}`);
  // (planted: a row with one gap that never comes to him is not crossed)
  assert.ok(!cross(quiet([{ y: 5, ring: 'fffffffffff.', way: 1, beat: 1e9, who: 'owl' }]), 'sure', 1, NEAREST, 30).done);
});

/** the water picture with only these rows */
const wet = (lanes: CrossSpec['lanes'], more: Partial<CrossSpec> = {}): CrossSpec => ({ ...CROSS_WATER, lanes, ...more });
/** him put on a square, standing */
const put = (g: CrossGame, x: number, y: number) => { Object.assign(g.him, { x, y, fromX: x, fromY: y, hop: 1, state: 'in', t: 0 }); g.stood = 0; };
const SLAB = { y: 3, ring: '...sss......', way: 1 as const, beat: 1, who: 'slab' as const };

// (the turtles in threes at 2.4 and the middle slabs in fours: the lead, 12-23, 4:14 PM; found and tried by DIRECT-54, qa-reports/DIRECT-73/ONE-ROAD.md. The rest is the scout's)
test('the crossing over the water is the scout\'s, square by square, and its rafts the lead\'s', () => {
  const g = new CrossGame(CROSS_WATER, 1);
  assert.deepEqual([1, 2, 3, 5, 7].map((y) => [...Array(9)].map((_, x) => (g.foot(g.lane(y)!, x) ? 'x' : '.')).join('')), ['xxx.xxx.x', 'xxxx..xxx', 'xxxx..xxx', '.x.x..x.x', 'x.x..x.x.']);
  assert.deepEqual(g.lanes.map((l) => [l.y, l.way, l.beat, l.water]), [[1, -1, 2.4, true], [2, 1, 1.4, true], [3, -1, 1.5, true], [5, -1, 1.2, false], [7, 1, 1.3, false]]);
  for (let i = 0; i < 4; i++) g.squares.push({ x: i * 2, y: 0 });
  assert.ok(Math.abs(g.beat(g.lanes[0]) - 2.4 * 0.95 ** 5) < 1e-9, 'for the tenth chair everybody a little quicker again');
  // (the three he stands among go under together, and nobody else does)
  const w = new CrossGame(wet([{ ...CROSS_WATER.lanes[0], beat: 1e9 }]), 1);
  const row = w.lanes[0], there = [...Array(9)].map((_, x) => w.foot(row, x));
  put(w, 5, 1);
  assert.ok(run(w, null, CROSS.sink + 0.2).includes('sink'));
  assert.equal(there.map((q, x) => (!q ? '.' : w.sunk(row, x) ? 'v' : 'x')).join(''), 'xxx.vvv.x');
});

test('a slab carries him a square a step; what he hops to goes on under him in the air; beside it he is in the water, and back on the last bank he stood on', () => {
  // (the bank before it whole, as in the first carving: the landing has its own test)
  const g = new CrossGame({ ...wet([SLAB]), landing: undefined }, 1), l = g.lanes[0];
  put(g, 4, 4); run(g, null, 0.2);
  l.t = 0;
  flick(g, 'up');
  assert.deepEqual([g.him.x, g.him.y], [4, 3]);
  const at = l.steps;
  run(g, null, 2.1);
  assert.deepEqual([g.him.x - 4, l.steps - at, g.hurt], [2, 2, 0]);
  // (hopping as it steps: from the bank on to a slab about to go)
  const h = new CrossGame({ ...wet([SLAB]), landing: undefined }, 1), k = h.lanes[0];
  put(h, 4, 4); run(h, null, 0.2);
  k.t = h.beat(k) - 0.07;
  flick(h, 'up');
  assert.deepEqual([h.him.x, h.him.y, h.him.state, k.steps], [5, 3, 'in', 1]);
  // (open water does not stop him: he goes in, and is back where he last stood)
  const w = new CrossGame({ ...wet([SLAB]), landing: undefined }, 1);
  put(w, 1, 4); run(w, null, 0.2);
  w.lanes[0].t = 0;
  const ev = [...flick(w, 'up'), ...run(w, null, CROSS.rub + CROSS.drawn + 0.1)];
  assert.ok(ev.includes('splash') && ev.includes('chip'));
  assert.deepEqual([w.him.x, w.him.y, w.him.state, w.chips], [1, 4, 'in', 1]);
  // (carried off the edge)
  const e = new CrossGame(wet([{ ...SLAB, ring: '.......ss...' }]), 1);
  put(e, 8, 3); e.lanes[0].t = 0;
  assert.ok(run(e, null, 1.1).includes('splash'));
});

test('a turtle he stands on goes under with its pair, not before its time, and comes up again; the pair beside it does not', () => {
  const g = new CrossGame(wet([{ y: 1, ring: 'tt..tt..tt..', way: -1, beat: 1e9, who: 'turtle' }]), 1), l = g.lanes[0];
  put(g, 4, 1);
  assert.ok(!run(g, null, CROSS.sink - 0.1).includes('sink'));
  const ev = run(g, null, 0.3);
  assert.ok(ev.includes('sink') && ev.includes('splash'));
  assert.deepEqual([0, 1, 4, 5, 8].map((x) => g.holds(l, x)), [true, true, false, false, true]);
  run(g, null, CROSS.down);
  assert.ok(g.holds(l, 4) && g.holds(l, 5));
  // (a hop to the other of the pair starts its time again)
  const h = new CrossGame(wet([{ y: 1, ring: 'tt..tt..tt..', way: -1, beat: 1e9, who: 'turtle' }]), 1);
  put(h, 4, 1); run(h, null, 2); flick(h, 'right');
  assert.ok(!run(h, null, 1.5).includes('sink'));
  assert.equal(h.hurt, 0);
});

test('the polite one: he stands still on a bank and the giants before him stop, once a row for each animal; hurrying, they do not; the water never does', () => {
  const g = new CrossGame(CROSS_WATER, 1), l = g.lane(7)!;
  const ev = run(g, null, CROSS.wait + 0.1);
  assert.deepEqual(ev.filter((e) => e === 'polite'), ['polite']);
  const at = l.steps, five = g.lane(5)!.steps;
  run(g, null, CROSS.held - 0.3);
  assert.equal(l.steps, at, 'they stand');
  assert.ok(g.lane(5)!.steps > five, 'only the row before him');
  assert.ok(!run(g, null, 8).includes('polite') && l.steps > at, 'once');
  put(g, 2, 4); // (on the landing)
  assert.ok(!run(g, null, 3).includes('polite'));
  // (the next animal: they may be asked again)
  Object.assign(g.him, { state: 'sit', t: 0 });
  assert.ok(run(g, null, CROSS.sit + CROSS.wait + 0.2).includes('polite'));
});

test('the corner chair keeps its back to him till the other four are filled; the eleventh is only a chair: he sits, everything stands still, he hops out', () => {
  const g = new CrossGame(CROSS_WATER, 1);
  for (const x of [0, 2, 4]) g.squares.push({ x, y: 0 });
  assert.ok(g.turned(8) && !g.free(8, 0) && g.free(6, 0));
  put(g, 6, 1); g.lane(1)!.steps = 2;
  const ev = flick(g, 'up');
  assert.ok(ev.includes('seat') && ev.includes('turns'));
  assert.ok(!g.turned(8) && g.free(8, 0));
  const e = new CrossGame(CROSS_WATER, 1);
  put(e, 1, 4); flick(e, 'left');
  assert.ok(e.still);
  const was = e.lanes.map((l) => [l.steps, l.t]);
  run(e, null, 20);
  assert.deepEqual(e.lanes.map((l) => [l.steps, l.t]), was);
  assert.deepEqual([e.hurt, e.squares.length], [0, 0]);
  flick(e, 'right');
  assert.ok(!e.still);
  run(e, null, 2);
  assert.notDeepEqual(e.lanes.map((l) => l.steps), was.map((w) => w[0]));
});

test('a human hand fills the last five, the corner last, and no water is crossed without something to stand on', () => {
  for (const who of ['sure', 'ordinary', 'child'] as const) for (let s = 1; s <= 25; s++) { const p = cross(CROSS_WATER, who, s, NEAREST, 600); assert.ok(p.done, `${who} ${s}`); assert.equal(p.order[4], 8); }
  assert.ok(!cross({ ...CROSS_WATER, lanes: CROSS_WATER.lanes.map((l) => (l.y === 2 ? { ...l, ring: '............' } : l)) }, 'sure', 1, NEAREST, 30).done);
});

test('on the engine: out by the third chip or by the foot of it, and in again, the chairs are as he left them; done, the wall holds the order', () => {
  const sim = chairToy(DIG_TOY, (s) => digToyLayout(s, 'cross'), 'normal'), W = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'picture') as unknown as PicturePiece, T = DIG_ROW;
  const until = (fn: () => boolean, pad: () => Parameters<typeof sim.frame>[0] = () => ({}), s = 20) => { const n = Math.round(s / DT); for (let i = 0; i < n && !fn(); i++) sim.frame(pad()); assert.ok(fn()); };
  until(() => sim.p.x > T.wall - 20, () => ({ right: true }));
  until(() => !!W.run);
  const g = (W.run as unknown as { game: { game: CrossGame } }).game.game;
  sim.wait(0.7);
  g.squares.push({ x: 6, y: 0 });
  until(() => W.run === null, () => ({ down: true }));
  assert.ok(!W.walls[0].done);
  until(() => sim.p.x < T.wall - 170, () => ({ left: true }));
  until(() => sim.p.x > T.wall - 20, () => ({ right: true }));
  until(() => !!W.run);
  sim.wait(0.7);
  assert.deepEqual(g.squares, [{ x: 6, y: 0 }]);
  g.squares.push({ x: 0, y: 0 }, { x: 8, y: 0 }, { x: 2, y: 0 });
  Object.assign(g.him, { x: 4, y: 1, fromX: 4, fromY: 1 });
  for (const l of g.lanes) l.t = 0;
  g.lane(1)!.steps = 6;
  until(() => W.run === null, () => ({ up: true }), 6);
  assert.ok(W.walls[0].done);
  assert.deepEqual(W.walls[0].game.squares.map((q) => q.x), [6, 0, 8, 2, 4]);
});

test('a way he cannot go gets a small no: he leans that way and is back, once for each time it is said; held on it is not told again, and he has not moved (READ-1, 7-3)', () => {
  const lane = { y: 7, ring: '....f.......', way: 1 as const, beat: 60, who: 'panther' as const };
  for (const [w, at] of [['up', [4, 8]], ['left', [0, 8]], ['right', [8, 8]]] as const) {
    const g = new CrossGame(quiet([lane]), 1); Object.assign(g.him, { x: at[0], y: at[1], fromX: at[0], fromY: at[1] });
    const out: CrossEvent[] = [], lean: number[] = [];
    for (let i = 0; i < 30; i++) { out.push(...g.step(DT, w)); lean.push(Math.hypot(g.lean.x, g.lean.y)); }
    assert.equal(out.filter((e) => e === 'bump').length, 1, `${w}: held on, one no`);
    assert.ok(Math.max(...lean) > CROSS.no.far * 0.8 && Math.max(...lean) <= CROSS.no.far + 1e-9 && lean.at(-1) === 0, `${w}: out and back`);
    assert.deepEqual([g.him.x, g.him.y, g.hops, g.hurt], [at[0], at[1], 0, 0]);
    g.step(DT, null); assert.ok([...g.step(DT, w), ...g.step(DT, null)].includes('bump'), 'said again, told again');
  }
  // (down from the first row is the way out, no "no")
  const g = new CrossGame(quiet(), 1); assert.ok(!flick(g, 'down').includes('bump')); assert.deepEqual(g.lean, { x: 0, y: 0 });
});

test('put out of the picture he need not step away: one breath of standing still and it opens again; gone out by himself it stays shut till he has stepped away', () => {
  const T = DIG_ROW, sim = chairToy(DIG_TOY, (s) => digToyLayout(s, 'cross'), 'normal'), W = (sim.e.pieces as unknown as PicturePiece[]).find((q) => q.kind === 'picture')!;
  const until = (ok: () => boolean, pad: Record<string, boolean> = {}, most = 6) => { let f = 0; for (; f < most * 30 && !ok(); f++) sim.frame(pad); assert.ok(ok(), 'in time'); return f / 30; };
  sim.stand(T.wall, T.floor); until(() => W.run?.phase === 'play');
  const g = (W.run!.game as unknown as { game: CrossGame }).game;
  (g as unknown as { out: CrossEvent[] }).out.length = 0; g.chips = CROSS.chips; Object.assign(g.him, { state: 'rub', t: 0 });
  until(() => W.run === null);
  const s = until(() => !!W.run, {}, 4); assert.ok(s > 1.8 && s < 2.2, `open again after ${s.toFixed(2)} s`);
  // (out by the foot of it: a push begun there, once he is drawn again)
  until(() => W.run?.phase === 'play'); sim.wait(1.2); until(() => W.run === null, { down: true });
  sim.wait(5); assert.equal(W.run, null, 'he went out himself');
});

test('a way he cannot go gets a small no: he leans that way and is back, once for each time it is said; held on it is not told again, and he has not moved (READ-1, 7-3)', () => {
  const lane = { y: 7, ring: '....f.......', way: 1 as const, beat: 60, who: 'panther' as const };
  for (const [w, at] of [['up', [4, 8]], ['left', [0, 8]], ['right', [8, 8]]] as const) {
    const g = new CrossGame(quiet([lane]), 1); Object.assign(g.him, { x: at[0], y: at[1], fromX: at[0], fromY: at[1] });
    const out: CrossEvent[] = [], lean: number[] = [];
    for (let i = 0; i < 30; i++) { out.push(...g.step(DT, w)); lean.push(Math.hypot(g.lean.x, g.lean.y)); }
    assert.equal(out.filter((e) => e === 'bump').length, 1, `${w}: held on, one no`);
    assert.ok(Math.max(...lean) > CROSS.no.far * 0.8 && Math.max(...lean) <= CROSS.no.far + 1e-9 && lean.at(-1) === 0, `${w}: out and back`);
    assert.deepEqual([g.him.x, g.him.y, g.hops, g.hurt], [at[0], at[1], 0, 0]);
    g.step(DT, null); assert.ok([...g.step(DT, w), ...g.step(DT, null)].includes('bump'), 'said again, told again');
  }
  // (down from the first row is the way out, no "no")
  const g = new CrossGame(quiet(), 1); assert.ok(!flick(g, 'down').includes('bump')); assert.deepEqual(g.lean, { x: 0, y: 0 });
});

test('put out of the picture he need not step away: one breath of standing still and it opens again; gone out by himself it stays shut till he has stepped away', () => {
  const T = DIG_ROW, sim = chairToy(DIG_TOY, (s) => digToyLayout(s, 'cross'), 'normal'), W = (sim.e.pieces as unknown as PicturePiece[]).find((q) => q.kind === 'picture')!;
  const until = (ok: () => boolean, pad: Record<string, boolean> = {}, most = 6) => { let f = 0; for (; f < most * 30 && !ok(); f++) sim.frame(pad); assert.ok(ok(), 'in time'); return f / 30; };
  sim.stand(T.wall, T.floor); until(() => W.run?.phase === 'play');
  const g = (W.run!.game as unknown as { game: CrossGame }).game;
  (g as unknown as { out: CrossEvent[] }).out.length = 0; g.chips = CROSS.chips; Object.assign(g.him, { state: 'rub', t: 0 });
  until(() => W.run === null);
  const s = until(() => !!W.run, {}, 4); assert.ok(s > 1.8 && s < 2.2, `open again after ${s.toFixed(2)} s`);
  // (out by the foot of it: a push begun there, once he is drawn again)
  until(() => W.run?.phase === 'play'); sim.wait(1.2); until(() => W.run === null, { down: true });
  sim.wait(5); assert.equal(W.run, null, 'he went out himself');
});

test('the landing (7-3\'s second carving): the bank stops at its fourth square; on it he is as on any bank, beside it he is in the water and back on the last ground he stood on; Easy has it too', () => {
  assert.deepEqual(CROSS_WATER.landing, { y: 4, x0: 0, x1: 3 }); assert.deepEqual(easier(CROSS_WATER).landing, CROSS_WATER.landing);
  const g = new CrossGame(wet([]), 1);
  for (let x = 0; x < 9; x++) assert.deepEqual([g.pool(x, 4), g.wet(x, 4), g.pool(x, 6)], [x > 3, x > 3, false], `square ${x}`);
  put(g, 3, 4); run(g, null, 0.3); assert.deepEqual([g.hurt, g.back.x, g.back.y], [0, 3, 4]);
  const ev = [...flick(g, 'right'), ...run(g, null, CROSS.rub + CROSS.drawn + 0.1)];
  assert.ok(ev.includes('hop') && ev.includes('splash') && ev.includes('chip'));
  assert.deepEqual([g.him.x, g.him.y, g.him.state, g.hurt], [3, 4, 'in', 1]);
  // (from below, too: up from the bank at 6 beyond its end, and he is back down there)
  const u = new CrossGame(wet([]), 1); put(u, 6, 6); run(u, null, 0.2); flick(u, 'up'); const e2 = [...flick(u, 'up'), ...run(u, null, CROSS.rub + CROSS.drawn + 0.1)];
  assert.ok(e2.includes('splash')); assert.deepEqual([u.him.x, u.him.y], [6, 5]);
});

test('with the landing: a hand that reads which way the rows carry it fills all five every time, a child\'s too', () => {
  for (const who of ['ordinary', 'child'] as const) { const t = Array.from({ length: 30 }, (_, k) => cross(CROSS_WATER, who, k + 1, NEAREST, 600)); assert.ok(t.every((p) => p.done)); assert.ok(t.reduce((n, p) => n + p.chips, 0) / 30 < (who === 'child' ? 4.5 : 2.5), `${who}: ${t.reduce((n, p) => n + p.chips, 0) / 30} chips`); }
});
