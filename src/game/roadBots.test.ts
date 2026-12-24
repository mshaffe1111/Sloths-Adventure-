/** THE BOTS ON A ROAD WITH CARVINGS IN IT (tools/inspect/pictureSkill.ts, chairSkill.ts; ENG-W6LIGHTS): from the bird to the door of 7-3's road in gray, in and out of both carvings and over the walls his order made; put out of a carving, he goes in again. More seeds: tools/inspect/roadBots.ts */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { castRun } from '../../tools/inspect/castBots.ts';
import { withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CHAIR_WALL_TOY, chairWallLayout } from './direct/chairWallHarness.ts';
import { DIG_TOY, digHallLayout } from './direct/digHarness.ts';
import { LEVEL_76, level76Layout, MARKS_76 } from './direct/level76.ts';
import { chairToy } from './direct/chairsToy.ts';
import { findRoute } from '../../tools/inspect/route.ts';
import { layout72, WALL_TOY_72 } from './direct/level72.ts';
import { climbsOf, CLIMB_SKILL } from '../../tools/inspect/climbSkill.ts';
import { KNOCK_SKILL } from '../../tools/inspect/knockSkill.ts';
import { handOf, orderFor, PICTURE_SKILL, picturesOf } from '../../tools/inspect/pictureSkill.ts';
import { CHAIR_SKILL, chairsOf } from '../../tools/inspect/chairSkill.ts';

type S = 'normal' | 'easy';
const road = (bot: string, setting: S, seed: number, id = CHAIR_WALL_TOY, lay = (s: S) => chairWallLayout(s, 'road', undefined, seed)) => {
  const was = DIRECT_LEVELS[id];
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try { return { r: withFixtureConfig(threadFixtureLevel(id), () => castRun(bot, setting, id, seed)), pics: picturesOf(), chairs: chairsOf() }; } finally { if (was) DIRECT_LEVELS[id] = was; else delete DIRECT_LEVELS[id]; }
};

for (const [bot, setting, seed] of [['child', 'easy', 2], ['middle', 'normal', 2], ['expert', 'normal', 2], /* (he stood on the bench before the last wall till the clock ran out) */ ['child', 'easy', 30]] as const) test(`${bot}, ${setting}: from the bird to the door, both carvings done, both climbs climbed`, () => {
  const { r, pics, chairs } = road(bot, setting, seed);
  assert.ok(r.pass && r.rescues === 0, `${r.end}, ${r.rescues} rescues`);
  assert.deepEqual(pics.filter((q) => q.done).map((q) => q.wall), [0, 1]);
  assert.equal(chairs.climbs, 2);
});
test('a child who is put out of a carving goes in again, and comes to the door', () => {
  const { r, pics } = road('child', 'normal', 30);
  assert.ok(pics.some((q) => !q.done), 'he was put out of none: take another seed');
  assert.ok(r.pass && r.rescues === 0, `${r.end}, ${r.rescues} rescues`);
  assert.deepEqual(pics.filter((q) => q.done).map((q) => q.wall), [0, 1]);
});
// (both were rescued once: the first before a dig he paced in front of, the second at a hall's way out, where he turned round)
for (const [kind, bot] of [['dig', 'expert'], ['dig-deep', 'expert']] as const) test(`${kind}, ${bot}: he digs, walks out of the hall that fell, and on to the door`, () => {
  const { r, pics } = road(bot, 'normal', 1, DIG_TOY, (s) => digHallLayout(s, kind, 1));
  assert.ok(r.pass && r.rescues === 0, `${r.end}, ${r.rescues} rescues`);
  assert.deepEqual(pics.map((q) => q.done), [true]);
});
test('without the skill for the chairs nobody comes to the door', () => {
  CHAIR_SKILL.on = false;
  try { assert.ok(!road('middle', 'normal', 2).r.pass); } finally { CHAIR_SKILL.on = true; }
});
test('a hand that never comes out of a carving ends the run, in words', () => {
  const most = PICTURE_SKILL.most;
  PICTURE_SKILL.most = 5;
  try { assert.throws(() => road('middle', 'normal', 2), /5 s in picture 0, and neither done nor put out/); } finally { PICTURE_SKILL.most = most; }
});
test('every hand seats the five in an order of its own, and the one that must be last is last', () => {
  assert.deepEqual(['EXPERT', 'MIDDLE', 'ADULT', 'CHILD', 'KID'].map(handOf), ['sure', 'ordinary', 'ordinary', 'child', 'child']);
  const all = Array.from({ length: 40 }, (_, i) => orderFor(i + 1)), ends = Array.from({ length: 40 }, (_, i) => orderFor(i + 1, 8));
  for (const o of [...all, ...ends]) assert.deepEqual([...o].sort((a, b) => a - b), [0, 2, 4, 6, 8]);
  assert.ok(new Set(all.map(String)).size > 20, 'too few orders');
  assert.ok(ends.every((o) => o[4] === 8));
});
// (seed 29 stood on the second storey and looked for the way through the rock he had climbed)
for (const [bot, setting, seed] of [['expert', 'normal', 29], ['middle', 'normal', 1], ['child', 'easy', 1]] as const) test(`7-6 whole, ${bot}, ${setting}: three digs, the tiles under the low roof, the stones he knocks down, the palm; never more than three put back`, () => {
  const { r, pics } = road(bot, setting, seed, LEVEL_76, level76Layout);
  assert.ok(r.pass && r.rescues === 0, `${r.end}, rescued at ${r.rescueXs}: ${r.rescueWhat}`);
  assert.deepEqual(pics.map((q) => q.done), [true, true, true]);
  assert.ok((r.putBacks?.length ?? 0) <= 3, `${r.putBacks}`);
});
test('7-6 without the skill for what gives way: nobody comes to the door by himself', () => {
  KNOCK_SKILL.on = false;
  try { assert.ok(!road('middle', 'normal', 1, LEVEL_76, level76Layout).r.pass); } finally { KNOCK_SKILL.on = true; }
});
test("the bots' route through 7-6 is his: down into each hall, never over the wall of a doorway or its roof, up through the ceilings and not through the rock beside them, up with the palm", () => {
  for (const set of ['normal', 'easy'] as const) {
    const sim = chairToy(LEVEL_76, level76Layout, set), stage = (sim.e as unknown as { currentStage: Parameters<typeof findRoute>[0] }).currentStage, R = findRoute(stage), M = MARKS_76[set], y4 = M.beats[3].y;
    assert.equal(R.traced, 'check');
    const at = (x: number) => R.segs.filter((q) => Math.min(q.x0, q.x1) <= x && Math.max(q.x0, q.x1) >= x).map((q) => Math.min(q.y0, q.y1));
    for (const h of M.halls) assert.ok(at(h.x0 + 1400).every((y) => y === h.out), `hall at ${h.x0}: ${at(h.x0 + 1400)}`);
    assert.ok(at((M.once.a + M.once.c) / 2).every((y) => y > y4 - 20), `over the roof of the tiles: ${at((M.once.a + M.once.c) / 2)}`);
    assert.ok(at(M.once.k1 + 100).every((y) => y < y4 - 100), `through the rock: ${at(M.once.k1 + 100)}`);
    assert.ok(R.segs.some((q) => q.x1 > M.palm.b && q.y1 < M.palm.F - 500));
  }
});
for (const [bot, setting, seed] of [['middle', 'normal', 1], ['child', 'easy', 1]] as const) test(`7-2 whole, ${bot}, ${setting}: up both walls by the stones that climb with him, the garden between, the great bird`, () => {
  const { r } = road(bot, setting, seed, WALL_TOY_72, layout72), K = climbsOf();
  assert.ok(r.pass && r.rescues === 0, `${r.end}, rescued at ${r.rescueXs}: ${r.rescueWhat}`);
  assert.ok(K.hops > 70 && K.missed < 10, JSON.stringify(K));
});
test('7-2 without the skill for the stones: nobody comes up by himself', () => {
  CLIMB_SKILL.on = false;
  try { assert.ok(!road('middle', 'normal', 1, WALL_TOY_72, layout72).r.pass); } finally { CLIMB_SKILL.on = true; }
});
