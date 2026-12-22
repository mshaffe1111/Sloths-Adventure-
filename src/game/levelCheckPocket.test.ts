/**
 * ENG-SPIRE3: the level check never credits a pocket he cannot get into (airPath.ts). A climbing vine stands beside a full-height wall;
 * behind the wall a floor lies under a ledge the wall holds up, and a buttress standing on the ledge's far end closes the pocket's other
 * side. Before, the check linked a leap off the vine through the wall and a drop off the ledge's end into the pocket (4-9's block 82 was
 * reached so, by vine 21 through wall 81 and by drops through ring 6's ledges). The plant: the same toy with the wall gone, where the
 * leap is real, still links it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { levelConfig } from './realPlay.ts';
import { generateStage } from './stageGenerator.ts';
import { validateStage } from './levelCheck.ts';
import type { Platform, Vine } from './types.ts';

const plat = (id: number, x: number, x1: number, y: number, height: number): Platform => ({ id, x, y, width: x1 - x, height, type: 'solid' } as Platform);

function toy(wall: boolean) {
  const base = generateStage({ ...levelConfig('4-1'), unlocked: true }, 'normal');
  const platforms: Platform[] = [
    plat(1, 200, 1000, 1000, 46), // the floor he starts on, the vine at its end
    plat(2, 1000, 1970, 760, 46), // the ledge over the pocket (from the wall's top to the buttress's far face)
    plat(4, 1070, 1900, 1000, 46), // the pocket's floor, under the ledge
    plat(5, 1900, 1970, 500, 1300), // the buttress on the ledge's far end, closing the pocket
    plat(6, 1970, 2600, 1000, 46), // the floor past the buttress
  ];
  if (wall) platforms.push(plat(3, 1000, 1070, 760, 1040)); // the full-height wall under the ledge's near end
  const vines: Vine[] = [{ id: 1, x: 980, topY: 760, bottomY: 1000, vineType: 'tree_climb' } as Vine];
  return {
    ...base, platforms, vines, ropes: [], collectibles: [], enemies: [], zones: [], updrafts: [], links: [], lanes: [], kit: undefined,
    spawnX: 300, spawnY: 1000, exitTotemX: 2500, exitTotemY: 1000, checkpoints: [],
    config: { ...base.config, levelWidth: 2800, levelHeight: 1800 },
  } as unknown as typeof base;
}

test('a pocket a full-height wall closes beside a climbing vine is not reached by a leap through the wall or a drop through its ledge', () => {
  const v = validateStage(toy(true), { rooms: false, slots: false });
  console.log(`# walled: reached ${[...v.reachableIds].sort((a, b) => a - b).join(' ')}`);
  assert.ok(v.reachableIds.includes(2), 'the ledge over the pocket is reached (off the vine\'s top)');
  assert.ok(!v.reachableIds.includes(4), 'the pocket\'s floor is not reached');
});

test('the plant: with the wall gone the leap off the vine into the pocket is linked', () => {
  const v = validateStage(toy(false), { rooms: false, slots: false });
  console.log(`# open: reached ${[...v.reachableIds].sort((a, b) => a - b).join(' ')}`);
  assert.ok(v.reachableIds.includes(4), 'the pocket\'s floor is reached');
});

// (the lead, 12-20: the air test's landing is no wider than the game's. The engine (engine.ts onFloor) stands a falling Pokey on a piece
// while his middle is within STAND_SIDE of his width, plus FORGIVE.landPx, past its end; the check counts Normal's, the smaller.)
test('the air test lands him no further past a piece\'s end than the engine does, on either setting', async () => {
  const { STAND_SIDE, HERO_WIDTH, FORGIVE } = await import('./physics.ts');
  const { airFrom } = await import('./airPath.ts');
  const land = STAND_SIDE * HERO_WIDTH + FORGIVE.normal.landPx;
  for (const s of ['normal', 'easy'] as const) assert.ok(land <= STAND_SIDE * HERO_WIDTH + FORGIVE[s].landPx, `${s}: ${land} within the engine's`);
  // a slot 60 px wide between two walls, and a piece whose end lies `d` px past the slot's far side, under the walls' tops: the air reaches
  // it only while his middle, in the slot (16 px in from the wall's face), is within `land` of its end
  const wallA = { id: 1, x: 0, y: 500, width: 200, height: 400, type: 'solid' } as Platform;
  const wallB = { id: 2, x: 260, y: 500, width: 200, height: 400, type: 'solid' } as Platform;
  const world = { walls: [wallA, wallB], lids: [wallA, wallB], half: 16, height: 48, land, lo: 0, hi: 2000 };
  const piece = (d: number) => ({ id: 3, x: 244 + d, y: 700, width: 100, height: 20, type: 'solid' } as Platform);
  const at = (d: number) => airFrom({ x0: 200, x1: 260, y0: 500, y1: 500 }, world, 100, () => 600, 900, [wallA, wallB, piece(d)])(piece(d));
  assert.equal(at(Math.floor(land) - 1), true, 'just within the engine\'s reach past its end: landed');
  assert.equal(at(Math.ceil(land) + 1), false, 'just past it: not landed');
});
