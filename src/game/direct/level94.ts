/**
 * 9-4 "THE DRAKE'S DOORSTEP", the gray sketch (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Super Mario Bros.). A toy till it is judged: `window.__play('9-54')` or `?fixture=level94`, DEV only; its page: build.py --toy w94.
 *   1 a low coal: hop, and the lamp behind him goes on     2 THEY DO WHAT HE DID: nothing comes; a light in the dark hops when he hops, ducks when he ducks; then that comes     3 a high one: duck
 *   4 THE TURN: a wick that ends high up. Up on the stone they come high     5 two lamps side by side, a long cord and a short one: from the ground he lights the petal's, from the stone the one that opens the way
 *   6 HE SAYS WHAT COMES: two small lanterns only a low one gets into, a tall lamp only a high one reaches: he hops for the one and ducks for the other     7 on the run: three come to meet him, each he lets by lights a lantern, its petal flies after him
 *   8 the stair: three steps, three lamps, each step lights its own     9 the light goes first: it hops, it ducks, he does it after it, and it lights the lamp for him; each time it dares further out of the dark     10 five, and they are what he did: there, or last on the way
 *   11 the slow coal: a real throw into a real lamp     12 a small spark comes with him, and lies down on the doormat
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { LampStand, Meet } from '../lampRoad.ts';
import { TAP_MOMENTS } from '../pieces/tapCoalPiece.ts';
import { coalRow } from './coalHarness.ts';

export const LEVEL_94 = '9-54';
/** the same in its paint (ART-W6): a number of its own, so the gray one stays gray */
export const LEVEL_94_PAINT = '9-55';
export const WORDS_94 = { name: "The Drake's Doorstep", description: 'Low one, hop! High one, duck!' } as const;
export const S94 = { floor: 1000, step: 936, stone: 60, wick: 118, spawn: 150, low: 1060, door: 9750, width: 10040 } as const;
const F = S94.floor, U = S94.step, D = S94.low;
/** each stand: from, to where the light ends. Its lamps stand just behind him */
const stand = (x0: number, floor: number, more: Partial<LampStand> & Pick<LampStand, 'throws'>, edge = x0 + 270): LampStand => ({ x0, edge, floor, lamps: [{ x: x0 - 40, up: 190, wick: 0 }], every: 0.8, ...more });
export const STANDS_94: LampStand[] = [
  stand(560, F, { throws: ['low'], teach: true }),
  stand(1260, F, { throws: [], copies: true, teach: true, lamps: [{ x: 1222, up: 190, wick: 0 }, { x: 1180, up: 216, wick: 0 }] }),
  stand(1900, F, { throws: ['high'], teach: true }),
  stand(2440, U, { throws: ['high'], lamps: [{ x: 2400, up: 260, wick: S94.wick }], edges: [2610, 2800] }, 2800),
  stand(3240, F, { throws: ['high'], lamps: [{ x: 3206, up: 262, wick: S94.wick }, { x: 3146, up: 196, wick: 0, petal: true }] }, 3530),
  stand(4120, D, { throws: [], copies: true, lamps: [{ x: 4082, up: 46, wick: 0 }, { x: 4042, up: 236, wick: 78 }, { x: 4002, up: 46, wick: 0 }] }),
  stand(6840, D, { throws: ['high'], lamps: [{ x: 6814, up: 108, wick: 0 }, { x: 6786, up: 180, wick: 130 }, { x: 6756, up: 262, wick: 192 }] }, 7150),
  stand(7480, F, { throws: [], shows: [['low'], ['high', 'low'], ['low', 'high']], lamps: [0, 1, 2].map((k) => ({ x: 7446 - k * 26, up: 170 + k * 25, wick: 0 })) }),
  stand(8200, U, { throws: [], copies: true, edges: [0, 1, 2, 3, 4].map((k) => 8450 + 16 * k), lamps: [0, 1, 2, 3, 4].map((k) => ({ x: 8170 - k * 24, up: 150 + k * 25, wick: 0 })) }, 8514),
  { x0: 8840, edge: 9220, floor: F, lamps: [], throws: [], every: 1, on: TAP_MOMENTS.lit },
];
/** THE RUN: a long step up in the middle of it; what comes on it comes that much higher */
export const RUN_94 = { x0: 5260, x1: 6140, up: 60 } as const;
/** ... where he is as each sets off, low or high, on the road or on the step, and where its lantern stands: a little before the place where they meet */
export const MEETS_94: Meet[] = ([[4500, 'low', 0, 4770], [5060, 'high', RUN_94.up, 5335], [5480, 'low', RUN_94.up, 5750], [5900, 'low', 0, 6235], [6340, 'high', 0, 6610]] as const).map(([at, kind, up, x]) => ({ at, kind, floor: D - up, lamp: { x, up: kind === 'low' ? 46 : 108, wick: 0 } }));
export function level94Layout(_s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  const flag = (x: number, floor: number) => ({ x, floor });
  return {
    width: S94.width, height: F + 400, spawn: { x: S94.spawn, floor: F }, exit: { x: S94.door, floor: F }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 low', 0, 920, {
        floors: [rock(0, 960, F)], lampRoad: { stands: STANDS_94, meets: MEETS_94, end: S94.width, back: 9682, mat: { x: 9620, floor: F } }, petals: [{ x: 1015, floor: F - 60, n: 1 }],
      }),
      beat('2 what I did', 920, 1560, { floors: [rock(1070, 1700, F)] }),
      beat('3 high', 1560, 2300, { floors: [rock(1800, 2300, F)], flags: [flag(1620, F)] }),
      beat('4 where I stand', 2300, 2960, { floors: [rock(2300, 2960, U), rock(2640, 2750, U - S94.stone, S94.stone)] }),
      beat('5 which of the two', 2960, 3820, { floors: [rock(2960, 3820, F), rock(3370, 3480, F - S94.stone, S94.stone)], flags: [flag(3040, F)], petals: [{ x: 3700, floor: F, n: 1 }, { x: 3860, floor: F - 30, n: 1 }] }),
      beat('6 he says what comes', 3820, 4440, { floors: [rock(3820, RUN_94.x0, D)], flags: [flag(3930, D)] }),
      beat('7 on the run', 4440, 6680, { floors: [rock(RUN_94.x0, RUN_94.x1, D - RUN_94.up), rock(RUN_94.x1, 7320, D)], flags: [flag(4450, D)] }),
      beat('8 the stair', 6680, 7320, { floors: [rock(6900, 7000, D - 60, 14), rock(7005, 7115, D - 120, 14)], flags: [flag(6700, D)], petals: [{ x: 7260, floor: D, n: 1 }] }),
      beat('9 it goes first', 7320, 7940, { floors: [rock(7320, 8010, F)], flags: [flag(7350, F)] }),
      beat('10 five, and they are mine', 7940, 8680, { floors: [rock(8010, 8680, U)], flags: [flag(7970, F)] }),
      beat('11 the slow coal', 8680, S94.width, { floors: [rock(8680, S94.width, F)], flags: [flag(8740, F)], tapCoals: [coalRow(9000, F, { mat: 9620 })], petals: [{ x: 8710, floor: F - 40, n: 1 }] }),
    ],
  };
}
/** ... in World 9's paint, at night (emberPaint.ts): the lamps are the only light */
export const level94PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level94Layout(s); return { ...l, lean: true as const, clearNight: true as const }; };
