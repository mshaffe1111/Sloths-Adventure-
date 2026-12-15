/**
 * THE FALLS on one toy row (ENG-43A-toys; the lead 12-15 4:52 PM: the hand-made 4-3 lays none of World 4's falls pieces any more, so the
 * runtime tests that played the generated 4-3 for them, w4Runtime.test.ts, need a stage that holds them): `window.__play('4-35')`, DEV
 * only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * No row lays a fall, a boulder plug or a pool (lay.ts has none), so they are the toy's own (threadFixtureStage.ts ToyW4, withToyW4):
 *
 *   T 'the thief'         on the floor before the step: a capuchin sits by a petal; it grabs it as he comes near and runs to its posts,
 *                         teasing at each; caught there it drops the petal (capuchin.ts). It stays in the game: its poses are on World 4's
 *                         props sheet, which artUse.test.ts holds drawn (the lead's retirement, 12-15, met that wall: ENG-43A-toys REPORT)
 *   A 'the plugged fall'  a shelf with a boulder on it; pushed along into the channel at its end, it stops the fall that pours off it, and
 *                         the pool that fall keeps full drains, so the log floating on it sinks (a pouring fall is a wall of water till then)
 *   B 'the surge'         a fall on its own beat (no plug): it pours, eases and goes quiet, over and over
 *   C 'the pouring fall'  past the shrine, out of his way (a fall that always pours is a wall of water): no veil, no surge, no plug, FIRST
 *                         in the stage's list, with open air in it and FALLS_ROW.pour.clear px before it: in it the water pushes him down
 *                         and folds the leaf; out of it, the leaf opens
 */
import type { Collectible, Platform } from '../types.ts';
import type { Capuchin } from '../capuchin.ts';
import type { Pool, Waterfall } from '../waterfalls.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const FALLS_TOY = '4-35';
export const FALLS_ROW = {
  width: 4000, height: 1300, spawn: 160, exit: 2950, floor: 900,
  /** C: the pouring fall's left edge (well past the shrine: the spot 160 px before it is clear of the shrine too), width and top;
   *  nothing to stand on within `clear` px before it, nor in it. As wide as 4-3's (WET.margin + 2 treads): its water washes him out
   *  sideways (waterfalls.ts fallWall), and from its middle that takes long enough to see the push and the folded leaf */
  pour: { x: 3300, w: 500, top: 480, clear: 200 },
  /** T: where the thief sits (on the floor) and the posts it runs to (on the floor too), before the step up to the shelf */
  thief: { x: 420, posts: [760, 980] },
  /** A: the step up to the shelf, the shelf (its left end and height), the boulder's start, and the channel's end (the fall's left edge) */
  plug: { step0: 1080, stepY: 800, shelf0: 1200, shelfY: 700, boulder: 1350, c0: 1700, fallW: 260 },
  /** A's pool: the log on it (its left end and width), and how far over the floor its top is with the pool full, and drained (4-3's) */
  pool: { log: 2000, logW: 170, full: 150, empty: 30 },
  /** A's boulder: as 4-3's (its painted size, w4Play.ts) */
  boulder: { w: 96, h: 88 },
  /** B: the surge's left edge, width and top, and its beat (s): pouring, easing (the warning), quiet */
  surge: { x: 2600, w: 200, top: 560, pour: 2, ease: 0.8, quiet: 2 },
} as const;

export function fallsToyLayout(_setting: Setting): DirectLayout {
  const T = FALLS_ROW, B = T.plug;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A the plugged fall', x0: 0, x1: T.surge.x - 200,
        floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }, { x0: B.step0, x1: B.shelf0, y: B.stepY, style: 'moss_stone', thin: 40 }, { x0: B.shelf0, x1: B.c0, y: B.shelfY, style: 'moss_stone', thin: 40 }],
      },
      { name: 'B the surge', x0: T.surge.x - 200, x1: T.exit + 100 },
      { name: 'C the pouring fall', x0: T.exit + 100, x1: T.width },
    ],
  };
}

/** the toy's own World 4 pieces: the boulder and the log (platforms, ids from `firstId` on), the thief's petal (`firstCid`), the three
 *  falls, the pool and the thief */
export function fallsToyW4(_platforms: readonly Platform[], firstId: number, firstCid: number): { platforms: Platform[]; collectibles: Collectible[]; falls: Waterfall[]; pools: Pool[]; monkeys: Array<Capuchin & { petalId: number }> } {
  const T = FALLS_ROW, B = T.plug, O = T.boulder, fullY = T.floor - T.pool.full, emptyY = T.floor - T.pool.empty;
  const boulder = { id: firstId, x: B.boulder, y: B.shelfY - O.h, width: O.w, height: O.h, type: 'solid', style: 'moss_stone', art: 'boulder', push: { min: B.shelf0 + 60, max: B.c0 } } as Platform;
  const log = { id: firstId + 1, x: T.pool.log, y: fullY, width: T.pool.logW, height: 30, type: 'solid', style: 'log', art: 'poolLog' } as Platform;
  // (the pouring fall first: a test that asks for 'a fall with no veil and no surge' finds it, not the plug fall)
  const falls: Waterfall[] = [
    { id: 1, x: T.pour.x, width: T.pour.w, top: T.pour.top, bottom: T.floor },
    { id: 2, x: B.c0, width: B.fallW, top: B.shelfY, bottom: T.floor, plug: { platformId: boulder.id, atX: B.c0 - O.w } },
    { id: 3, x: T.surge.x, width: T.surge.w, top: T.surge.top, bottom: T.floor, surge: { pour: T.surge.pour, ease: T.surge.ease, quiet: T.surge.quiet, offset: 0 } },
  ];
  const petal: Collectible = { id: firstCid, type: 'flower', botanicalVariant: 'hibiscus', x: T.thief.x + 46, y: T.floor - 30, collected: false, bobPhase: 0 };
  const thief = { job: 'thief' as const, x: T.thief.x, y: T.floor, petalId: petal.id, path: T.thief.posts.map((x) => ({ x, y: T.floor })) };
  return { platforms: [boulder, log], collectibles: [petal], falls, pools: [{ fedBy: 2, platformId: log.id, fullY, emptyY }], monkeys: [thief] };
}
