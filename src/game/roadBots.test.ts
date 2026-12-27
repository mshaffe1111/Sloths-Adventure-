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
// (seed 30 was put out of the second carving while its last bank was whole; with a landing there (12424952b6) he comes through it. Seed 1 is put out of the first, twice, seed 8 of the second)
for (const [seed, wall] of [[1, 0], [8, 1]] as const) test(`a child who is put out of the ${wall ? 'second' : 'first'} carving goes in again, and comes to the door`, () => {
  const { r, pics } = road('child', 'normal', seed);
  assert.ok(pics.some((q) => !q.done && q.wall === wall), 'he was not put out of it: take another seed');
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
