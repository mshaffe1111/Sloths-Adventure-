/**
 * ENG-AIRREACH: the level check itself, by his furthest flights (airBound.ts). Red on the bound before it (the closed-form reach + 8 px):
 * it refused three real doubles on 1-1 (Easy, 277 to 287 px; flown on the engine by ENG-BOTS2, 12-21) and any gap past about 340 px.
 * The gaps here are the engine's own, flown in airBound.test.ts: 393.4 px level on Normal with no early help, 430.7 on Easy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { levelConfig } from './realPlay.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { withSetting } from './settingDials.ts';
import { easyStage } from './easyMode.ts';
import { withGoals } from './goals.ts';
import { validateAsJudged, validateStage, type CheckGraph, type JumpArcs } from './levelCheck.ts';
import type { Difficulty } from './difficulty.ts';
import type { Platform } from './types.ts';

const P = (id: number, x: number, y: number, width: number, height: number): Platform => ({ id, x, y, width, height, type: 'solid' }) as Platform;
const linked = (g: CheckGraph, a: Platform, b: Platform) => !!g.adj.get(g.key(a))?.has(g.key(b));

/** two floors `gap` apart at one height, a wall standing at the back of each (so the air is asked), every jump gap allowed by the arcs handed
 *  in: the air test alone decides. Is there a link from one to the other, each way? */
function links(setting: Difficulty, gap: number): { right: boolean; left: boolean } {
  const base = generateStage({ ...levelConfig('4-1'), unlocked: true }, 'normal');
  const a = P(1, 200, 1000, 800, 46), b = P(2, 1000 + gap, 1000, 800, 46), wall = P(3, 140, 300, 60, 1300), far = P(4, 1800 + gap, 300, 60, 1300);
  const st = {
    ...base, platforms: [a, b, wall, far], vines: [], ropes: [], collectibles: [], enemies: [], zones: [], updrafts: [], links: [], lanes: [], kit: undefined,
    spawnX: 300, spawnY: 1000, exitTotemX: 1500 + gap, exitTotemY: 1000, checkpoints: [], config: { ...base.config, levelWidth: 2400 + gap, levelHeight: 1800 },
  } as unknown as typeof base;
  const any: JumpArcs = { single: { gap: 455, climb: { block: 200, thin: 200 } }, double: { gap: 455, climb: { block: 200, thin: 200 } } };
  let g: CheckGraph | null = null;
  withSetting(setting, () => validateStage(st, { rooms: false, slots: false, arcs: any, inspect: (q) => { g = q; } }));
  return { right: linked(g!, a, b), left: linked(g!, b, a) };
}

for (const [setting, widest] of [['normal', 393.4], ['easy', 430.7]] as const) {
  test(`the level check links a gap up to his furthest flight and none past it: ${setting}, both ways`, () => {
    for (const less of [1, 20, 60]) assert.deepEqual(links(setting, Math.floor(widest) - less), { right: true, left: true }, `${Math.floor(widest) - less} px: he flies it`);
    for (const past of [1, 10]) assert.deepEqual(links(setting, Math.ceil(widest) + past), { right: false, left: false }, `${Math.ceil(widest) + past} px: no flight of his does`);
  });
}

/** 1-1 on Easy, this layout, as it is played, and the graph the check walks on it */
function graph11(layout: number): CheckGraph {
  setLayoutVariant(layout);
  const st = easyStage(withGoals(generateStage(levelConfig('1-1'), 'easy')));
  setLayoutVariant(null);
  let g: CheckGraph | null = null;
  validateAsJudged(st, { inspect: (q) => { g = q; } });
  return g!;
}
const at = (g: CheckGraph, x: number, y: number) => {
  const p = g.plats.find((q) => q.x === x && q.y === y);
  assert.ok(p, `a piece at x ${x}, y ${y}`);
  return p;
};
test('1-1 Easy: the three real doubles the old bound refused are links again', () => {
  for (const [layout, ax, ay, bx, by] of [[32, 20802, 1029, 21770, 1081], [11, 17939, 730, 17587, 734], [37, 21977, 1108, 23001, 1163]] as const) {
    const g = graph11(layout);
    assert.equal(linked(g, at(g, ax, ay), at(g, bx, by)), true, `layout ${layout}: x ${ax} to x ${bx}`);
  }
});
test('1-1 Easy: a step buried whole inside a tall block is still no take-off', () => {
  for (const [layout, ax, ay, bx, by] of [[3, 12517, 1092, 12047, 943], [4, 28677, 827, 28118, 737], [8, 11107, 1226, 10640, 1136]] as const) {
    const g = graph11(layout);
    assert.equal(linked(g, at(g, ax, ay), at(g, bx, by)), false, `layout ${layout}: x ${ax} to x ${bx}`);
  }
});
