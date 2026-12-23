/** THE COURT CROSSED FROM ABOVE (ENG-W7DIG, rule two): pictures/cross.ts, and it on the engine in the frame every picture shares */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DIG_ROW, DIG_TOY, digToyLayout } from './direct/digHarness.ts';
import { CROSS, CROSS_FIRST, CrossGame, easier, type CrossEvent, type CrossSpec } from './pictures/cross.ts';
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

test('the third chip puts him out, what he filled stays, and he starts clean when he comes in again; a push on out at the foot leaves, a thumb still held does not', () => {
  const g = new CrossGame(quiet([{ y: 7, ring: '..f.f.f.f.f.f.', way: 1, beat: 1, who: 'owl' }]), 1);
  g.squares.push({ x: 2, y: 0 });
  let outs = 0;
  for (let i = 0; i < 3000 && !outs; i++) outs += g.step(DT, i % 12 || g.him.y < 8 ? null : 'up').filter((e) => e === 'put-out').length;
  assert.deepEqual([outs, g.hurt, g.chips, g.squares.length], [1, 3, 0, 1]);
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
