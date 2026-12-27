/** THE SEARCH PLAYER ON THE LAMP ROAD (realReach.ts REACH_FIRE; ENG-W9FIRE): it plays the gray 9-4 from the start to the door, both settings, and nowhere it gets to is a trap. Planted: it taps none, or a wick is out of reach: the door is never reached */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { onChairToy } from './direct/chairsToy.ts';
import { LEVEL_94, level94Layout } from './direct/level94.ts';
import { ROAD } from './lampRoad.ts';
import { REACH_FIRE, RealReach } from './realReach.ts';
import { fireRun } from '../../tools/inspect/fireBots.ts';
import { FIRE_SKILL } from '../../tools/inspect/fireSkill.ts';

const search = (set: 'normal' | 'easy') => onChairToy(LEVEL_94, level94Layout, set, () => new RealReach(LEVEL_94, 1).search());
/** the road without its kindness (after three hits a coal leaps over him, and even who sees nothing gets through) */
const strict = <X>(fn: () => X): X => { const R = ROAD as { lets: number; idle: number }, was = { ...R }; R.lets = R.idle = Infinity; try { return fn(); } finally { Object.assign(R, { lets: was.lets, idle: was.idle }); } };
for (const set of ['normal', 'easy'] as const) test(`it lights its way to the door, and finds no trap: ${set}`, (t) => {
  const r = search(set);
  t.diagnostic(`${r.trials} moves, ${r.frames} frames; ${r.notes.filter((n) => /lamp|coal/.test(n)).join('; ')}`);
  assert.ok(r.exitReached); assert.deepEqual(r.traps.map((a) => a.key), []);
});
test('planted: it taps no coal, or a wick nobody can reach: the door is never reached, the dark is never passed', () => {
  REACH_FIRE.taps = false;
  try { assert.equal(search('normal').exitReached, false); } finally { REACH_FIRE.taps = true; }
  const r = strict(() => onChairToy(LEVEL_94, level94Layout, 'normal', () => { const rr = new RealReach(LEVEL_94, 1), l = rr.sim.stage.lampRoad!.stands[2].lamps[0], { wick, up } = l; Object.assign(l, { wick: 400, up: 500 }); try { return rr.search(); } finally { Object.assign(l, { wick, up }); } }));
  assert.equal(r.exitReached, false); const far = Math.max(...[...r.reached.values()].filter((q) => q.kind === 'p').map((q) => q.a!)); assert.ok(far < 2320, `it got to x ${far}`);
});
test('the bots play it to the door with no rescue, a child\'s thumb and a middling one; planted: one that reads no coal, or taps none, does not', () => {
  for (const [bot, set] of [['child', 'easy'], ['middle', 'normal']] as const) assert.ok(fireRun(bot, set, 1).pass, `${bot} ${set}`);
  for (const what of ['reads', 'taps'] as const) { FIRE_SKILL[what] = false; try { assert.equal(strict(() => fireRun('middle', 'normal', 1)).pass, false, `without '${what}'`); } finally { FIRE_SKILL[what] = true; } }
});
