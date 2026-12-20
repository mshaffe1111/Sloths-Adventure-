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

// ENG-AIRFAST2: a flood is kept across checks by everything it reads (airPath.ts FloodCache); one is never handed to air that differs.
// Each pair below differs in ONE thing the flood reads (a wall only, a lid only, the reach only: the strip, its tops and the window the
// same) and answers differently, so a key that left that thing out would hand the first pair's flood to the second.
test('a kept flood answers only the same air: a wall, a lid or the reach that differs, or a wall moved in place, gets its own', async () => {
  const { airFrom, FloodCache } = await import('./airPath.ts');
  const P = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as Platform;
  const wallA = P(1, 0, 500, 200, 400), wallB = P(2, 260, 500, 200, 400), wallBAway = P(2, 600, 500, 200, 400);
  const piece = P(3, 300, 700, 100, 20), under = P(5, 650, 760, 100, 20);
  const roof = P(4, 150, 650, 1100, 20), roofAway = P(4, 700, 650, 1100, 20);
  const world = (walls: Platform[], lids: Platform[]) => ({ walls, lids, half: 16, height: 48, land: 20, lo: 0, hi: 3000 });
  const from = { x0: 200, x1: 260, y0: 500, y1: 500 };
  // (two reaches alike at the take-off's height and at the bottom, so the window is the same; the narrow one holds him over the take-off)
  const wide = () => 600, narrow = (dy: number) => (dy === 0 || dy <= -400 ? 600 : 5);
  let floods = new FloodCache(10_000);
  const ask = (w: ReturnType<typeof world>, reach: (dy: number) => number, id: string, p: Platform, cached: boolean) =>
    airFrom(from, w, 100, reach, 900, [...w.walls, ...w.lids, piece, under], cached ? { floods, reachId: id } : undefined)(p);
  type Case = [string, ReturnType<typeof world>, (dy: number) => number, string, Platform];
  const pairs: Array<[Case, Case]> = [
    [['the slot', world([wallA, wallB], [wallA]), wide, 'wide', piece], ['wall B away (the wall only)', world([wallA, wallBAway], [wallA]), wide, 'wide', piece]],
    [['under a roof', world([wallA], [wallA, roof]), wide, 'wide', under], ['the roof moved (the lid only)', world([wallA], [wallA, roofAway]), wide, 'wide', under]],
    [['wide reach', world([wallA, wallBAway], [wallA]), wide, 'wide', piece], ['narrow reach (the reach only)', world([wallA, wallBAway], [wallA]), narrow, 'narrow', piece]],
  ];
  for (const [a, b] of pairs) {
    const fa = ask(a[1], a[2], a[3], a[4], false), fb = ask(b[1], b[2], b[3], b[4], false);
    assert.notEqual(fa, fb, `${a[0]} / ${b[0]}: the toy answers differently`);
    floods = new FloodCache(10_000);
    assert.equal(ask(a[1], a[2], a[3], a[4], true), fa, a[0]);
    assert.equal(ask(b[1], b[2], b[3], b[4], true), fb, b[0]);
    assert.equal(ask(a[1], a[2], a[3], a[4], true), fa, `${a[0]} again`);
  }
  // a wall moved in place after its flood was kept: the next ask sees the wall where it is now
  floods = new FloodCache(10_000);
  const wb = { ...wallB }, w1 = world([wallA, wb], [wallA]);
  assert.equal(ask(w1, wide, 'wide', piece, true), ask(world([wallA, wallB], [wallA]), wide, 'wide', piece, false));
  wb.x = 600;
  assert.equal(ask(w1, wide, 'wide', piece, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', piece, false), 'the moved wall');
  // a kept flood half flooded (a yes found early), then the wall it was made with moved in place, then the same air asked again (a new
  // wall where the first stood): its rows not yet made must see the wall where it stood when the flood was made (the kept flood's copy)
  floods = new FloodCache(10_000);
  const deep = P(6, 300, 880, 100, 20);
  const wc = { ...wallBAway }, w2 = world([wallA, wc], [wallA]);
  assert.equal(ask(w2, wide, 'wide', piece, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', piece, false));
  wc.x = 260;
  assert.equal(ask(world([wallA, { ...wallBAway }], [wallA]), wide, 'wide', deep, true), ask(world([wallA, wallBAway], [wallA]), wide, 'wide', deep, false), 'the same air after the first wall moved');
  // bounded by rows
  floods = new FloodCache(200);
  for (let i = 0; i < 20; i++) ask(world([wallA, P(2, 300 + 40 * i, 500, 200, 400)], [wallA]), wide, 'wide', piece, true);
  assert.ok(floods.size > 1 && floods.size < 20 && floods.heldRows <= 200, `${floods.size} floods, ${floods.heldRows} rows`);
});
