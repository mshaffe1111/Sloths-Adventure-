/** THE SEARCH PLAYER ON THE LAMP ROAD (realReach.ts REACH_FIRE; ENG-W9FIRE): it plays the gray 9-4 from the start to the door, both settings, and nowhere it gets to is a trap. Planted: it answers no coal, it taps none: each time the door is never reached */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { onChairToy } from './direct/chairsToy.ts';
import { LEVEL_94, level94Layout } from './direct/level94.ts';
import { REACH_FIRE, RealReach } from './realReach.ts';
import { fireRun } from '../../tools/inspect/fireBots.ts';
import { FIRE_SKILL } from '../../tools/inspect/fireSkill.ts';

const search = (set: 'normal' | 'easy') => onChairToy(LEVEL_94, level94Layout, set, () => new RealReach(LEVEL_94, 1).search());
for (const set of ['normal', 'easy'] as const) test(`it lights its way to the door, and finds no trap: ${set}`, (t) => {
  const r = search(set);
  t.diagnostic(`${r.trials} moves, ${r.frames} frames; ${r.notes.filter((n) => /lamp|coal/.test(n)).join('; ')}`);
  assert.ok(r.exitReached); assert.deepEqual(r.traps.map((a) => a.key), []);
});
for (const what of ['answers', 'taps'] as const) test(`planted: without '${what}' the door is never reached`, () => {
  REACH_FIRE[what] = false;
  try { assert.equal(search('normal').exitReached, false); } finally { REACH_FIRE[what] = true; }
});
test('the bots play it to the door with no rescue, a child\'s thumb and a middling one; planted: one that reads no coal, or taps none, does not', () => {
  for (const [bot, set] of [['child', 'easy'], ['middle', 'normal']] as const) assert.ok(fireRun(bot, set, 1).pass, `${bot} ${set}`);
  for (const what of ['reads', 'taps'] as const) { FIRE_SKILL[what] = false; try { assert.equal(fireRun('middle', 'normal', 1).pass, false, `without '${what}'`); } finally { FIRE_SKILL[what] = true; } }
});
