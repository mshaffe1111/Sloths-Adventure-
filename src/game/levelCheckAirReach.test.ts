/**
 * ENG-AIRFAST2 (the lead, 12-20 4:07 PM): the level check's air reach memo (levelCheck.ts AIR_REACH, kept across checks) is bounded. It
 * kept 1 MB per key for the whole session and its key held each stage's own arcs, so every stage built could add one (a cache that only
 * grows is a leak; PERFORMANCE-RULES: no growth from stage to stage). Now the arcs are put on at the lookup and at most AIR_REACH_KEEP
 * move sets are kept, the least recently used dropped. A dropped set is filled again from the reach tables: the same answers.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { levelConfig } from './realPlay.ts';
import { generateStage } from './stageGenerator.ts';
import { AIR_REACH_KEEP, airReachHeld, validateStage, type JumpArcs } from './levelCheck.ts';
import type { Platform, Vine } from './types.ts';

const plat = (id: number, x: number, x1: number, y: number, height: number): Platform => ({ id, x, y, width: x1 - x, height, type: 'solid' } as Platform);
/** levelCheckPocket.test.ts's toy: a vine beside a full-height wall, a pocket under a ledge (the air test is asked) */
function toy() {
  const base = generateStage({ ...levelConfig('4-1'), unlocked: true }, 'normal');
  const platforms: Platform[] = [plat(1, 200, 1000, 1000, 46), plat(2, 1000, 1970, 760, 46), plat(4, 1070, 1900, 1000, 46), plat(5, 1900, 1970, 500, 1300),
    plat(6, 1970, 2600, 1000, 46), plat(3, 1000, 1070, 760, 1040)];
  const vines: Vine[] = [{ id: 1, x: 980, topY: 760, bottomY: 1000, vineType: 'tree_climb' } as Vine];
  return {
    ...base, platforms, vines, ropes: [], collectibles: [], enemies: [], zones: [], updrafts: [], links: [], lanes: [], kit: undefined,
    spawnX: 300, spawnY: 1000, exitTotemX: 2500, exitTotemY: 1000, checkpoints: [],
    config: { ...base.config, levelWidth: 2800, levelHeight: 1800 },
  } as unknown as typeof base;
}
const arcs = (g: number): JumpArcs => ({ single: { gap: g, climb: { block: 40, thin: 40 } }, double: { gap: g + 90, climb: { block: 90, thin: 90 } } });
const HOLDS = [0, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8];
const said = (v: ReturnType<typeof validateStage>) => JSON.stringify({ e: v.errors, r: [...v.reachableIds].sort((a, b) => a - b) });

test('the air reach memo holds at most AIR_REACH_KEEP move sets, and a stage\'s arcs add none', () => {
  const st = toy();
  let peak = 0;
  for (const hold of HOLDS) {
    validateStage(st, { rooms: false, slots: false, hold });
    peak = Math.max(peak, airReachHeld().keys);
  }
  console.log(`# ${HOLDS.length} move sets: peak ${peak} kept, ${airReachHeld().bytes} bytes`);
  assert.ok(peak <= AIR_REACH_KEEP, `kept ${peak} move sets (at most ${AIR_REACH_KEEP})`);
  assert.ok(airReachHeld().bytes <= AIR_REACH_KEEP * 2 * 65536 * 8);
  validateStage(st, { rooms: false, slots: false });
  const before = airReachHeld().keys;
  for (let g = 100; g < 300; g += 10) validateStage(st, { rooms: false, slots: false, arcs: arcs(g) });
  assert.equal(airReachHeld().keys, before, '20 stages\' arcs kept no more');
});

test('a move set dropped from the memo and filled again answers the same', () => {
  const st = toy();
  const first = HOLDS.map((hold) => said(validateStage(st, { rooms: false, slots: false, hold })));
  // (the first holds were dropped by the later ones: asked again in the other order, each is filled again)
  const again = [...HOLDS].reverse().map((hold) => said(validateStage(st, { rooms: false, slots: false, hold }))).reverse();
  assert.deepEqual(again, first);
  const withArcs = [100, 200, 150].map((g) => said(validateStage(st, { rooms: false, slots: false, arcs: arcs(g) })));
  const withArcsAgain = [150, 100, 200].map((g) => said(validateStage(st, { rooms: false, slots: false, arcs: arcs(g) })));
  assert.deepEqual([withArcsAgain[1], withArcsAgain[2], withArcsAgain[0]], withArcs);
});
