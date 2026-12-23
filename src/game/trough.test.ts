/** A CHANNEL IN THE AIR (trough.ts, ENG-W6A; 6-7's): one row is its walls, its floor and its water, in planks, on posts that reach the ground; nothing of the water is painted past the wood. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TROUGH, troughFault, troughFloors, troughPosts, troughWater } from './trough.ts';
import { bodyPast, bodyUnder } from './openWaterArt.ts';
import { bedsOf } from './pieces/openWaterPiece.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { DirectLayout } from './direct/lay.ts';
import type { Platform } from './types.ts';

const T = { x0: 900, x1: 2100, y: 500 }, ID = '6-60';
const layout = (): DirectLayout => ({ width: 3200, height: 1400, spawn: { x: 200, floor: 1000 }, exit: { x: 2900, floor: 1000 }, beats: [{ name: 'a', x0: 0, x1: 3200, floors: [{ x0: 0, x1: 3200, y: 1000 }, { x0: 700, x1: 840, y: 860, thin: 30 }, { x0: 560, x1: 690, y: 700, thin: 30 }], troughs: [T] }] });
const play = <R,>(fn: (r: RealPlay) => R): R => {
  DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout(), easy: layout() }] };
  try { return withFixtureConfig(threadFixtureLevel(ID), () => fn(new RealPlay(ID, 1))); } finally { delete DIRECT_LEVELS[ID]; }
};

test('one row lays the walls, the floor and the water, and he swims in it from wall to wall', () => play((r) => {
  const st = (r.e as unknown as { currentStage: { platforms: Platform[]; openWater: Array<{ trough?: true; x0: number; x1: number; y: number; bed: number }>; troughs: { posts: unknown[] } } }).currentStage;
  const wood = st.platforms.filter((p) => p.hull);
  assert.deepEqual(wood.map((p) => [p.x, p.y, p.width, p.height]), [[870, 500, 30, 230], [900, 700, 1200, 30], [2100, 500, 30, 230]]);
  const w = st.openWater.find((q) => q.trough)!;
  assert.deepEqual([w.x0, w.x1, w.y, w.bed], [900, 2100, 516, 700]);
  assert.deepEqual(bedsOf(w as never, st.platforms).map((b) => [b.w0, b.w1, b.wood]), [[900, 2100, true]], 'its floor is wood: no sand, no weed');
  r.p.x = 1000; r.p.y = 600; r.p.vx = r.p.vy = 0;
  let far = 0; for (let k = 0; k < 600; k++) { r.frame({ right: true }); far = Math.max(far, r.p.x); }
  assert.ok(far > 1980, `he comes to ${Math.round(far)}`);
}));

test('nothing of the water is painted past the wood, to the sides or under it', () => {
  const w = troughWater(T);
  assert.ok(bodyPast(w) < TROUGH.thick && bodyUnder(w) < TROUGH.thick);
  assert.ok(bodyPast({}) > TROUGH.thick, 'an open water runs on under its bank');
});

test('it stands: a post near each end and none further from the next than TROUGH.post, each down to the ground under it', () => {
  const ground = [{ id: 1, x: 0, y: 1000, width: 1500, height: 400, type: 'solid' }, { id: 2, x: 1500, y: 1200, width: 2000, height: 200, type: 'solid' }, ...troughFloors(T).map((f, i) => ({ id: 9 + i, x: f.x0, y: f.y, width: f.x1 - f.x0, height: f.thin, type: 'solid' }))] as Platform[];
  const posts = troughPosts(T, ground, 1400).filter((q) => q.n === 'stilt'), xs = posts.map((q) => q.x);
  assert.ok(xs[0] - T.x0 < 60 && T.x1 - xs[xs.length - 1] < 60);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= TROUGH.post);
  for (const q of posts) assert.equal(q.foot, (q.x <= 1500 ? 1000 : 1200) + 8);
});

test('a row too short, and two in one another, are refused in words', () => {
  assert.match(troughFault({ x0: 0, x1: 200, y: 0 }, [])!, /260 or more/);
  const a = { x0: 0, x1: 500, y: 0 }, b = { x0: 520, x1: 900, y: 40 };
  assert.match(troughFault(a, [a, b])!, /in one another/);
  assert.equal(troughFault(a, [a, { ...b, x0: 600 }]), null);
});
