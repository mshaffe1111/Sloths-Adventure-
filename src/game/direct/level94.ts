/**
 * 9-4 "THE DRAKE'S DOORSTEP", the gray sketch (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Super Mario Bros.). A toy till it is judged: `window.__play('9-54')` or `?fixture=level94`, DEV only; its page: build.py --toy w94.
 *   1 a low coal: hop, and the lamp behind him goes on     2 THEY DO WHAT HE DID: nothing comes; a light in the dark hops when he hops, ducks when he ducks; then that comes     3 a high one: duck
 *   4 THE TURN: a wick that ends high up. Up on the stone they come high     5 two lamps side by side, a long cord and a short one: from the ground he lights the petal's, from the stone the one that opens the way
 *   6 five, and they are what he did: there, or last on the way     7 the slow coal: a real throw into a real lamp     8 a small spark comes with him, and lies down on the doormat
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { LampStand } from '../lampRoad.ts';
import { TAP_MOMENTS } from '../pieces/tapCoalPiece.ts';
import { coalRow } from './coalHarness.ts';

export const LEVEL_94 = '9-54';
/** the same in its paint (ART-W6): a number of its own, so the gray one stays gray */
export const LEVEL_94_PAINT = '9-55';
export const WORDS_94 = { name: "The Drake's Doorstep", description: 'Low one, hop! High one, duck!' } as const;
export const S94 = { floor: 1000, step: 936, stone: 60, wick: 118, spawn: 150, door: 5550, width: 5840 } as const;
const F = S94.floor, U = S94.step;
/** each stand: from, to where the light ends. Its lamps stand just behind him */
const stand = (x0: number, floor: number, more: Partial<LampStand> & Pick<LampStand, 'throws'>, edge = x0 + 270): LampStand => ({ x0, edge, floor, lamps: [{ x: x0 - 40, up: 190, wick: 0 }], every: 0.8, ...more });
export const STANDS_94: LampStand[] = [
  stand(560, F, { throws: ['low'], teach: true }),
  stand(1260, F, { throws: [], copies: true, teach: true, lamps: [{ x: 1222, up: 190, wick: 0 }, { x: 1180, up: 216, wick: 0 }] }),
  stand(1900, F, { throws: ['high'], teach: true }),
  stand(2440, U, { throws: ['high'], lamps: [{ x: 2400, up: 260, wick: S94.wick }], edges: [2610, 2800] }, 2800),
  stand(3240, F, { throws: ['high'], lamps: [{ x: 3206, up: 262, wick: S94.wick }, { x: 3146, up: 196, wick: 0, petal: true }] }, 3530),
  stand(4000, U, { throws: [], copies: true, edges: [0, 1, 2, 3, 4].map((k) => 4250 + 34 * k), lamps: [0, 1, 2, 3, 4].map((k) => ({ x: 3970 - k * 24, up: 150 + k * 25, wick: 0 })) }, 4386),
  { x0: 4640, edge: 5020, floor: F, lamps: [], throws: [], every: 1, on: TAP_MOMENTS.lit },
];
export function level94Layout(_s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  const flag = (x: number, floor: number) => ({ x, floor });
  return {
    width: S94.width, height: F + 400, spawn: { x: S94.spawn, floor: F }, exit: { x: S94.door, floor: F }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 low', 0, 920, {
        floors: [rock(0, 960, F)], lampRoad: { stands: STANDS_94, end: S94.width, back: 5200, mat: { x: 5420, floor: F } },
      }),
      beat('2 what I did', 920, 1560, { floors: [rock(1070, 1700, F)] }),
      beat('3 high', 1560, 2300, { floors: [rock(1800, 2300, F)], flags: [flag(1620, F)] }),
      beat('4 where I stand', 2300, 2960, { floors: [rock(2300, 2960, U), rock(2640, 2750, U - S94.stone, S94.stone)] }),
      beat('5 which of the two', 2960, 3700, { floors: [rock(2960, 3800, F), rock(3370, 3480, F - S94.stone, S94.stone)], flags: [flag(3040, F)] }),
      beat('6 five, and they are mine', 3700, 4480, { floors: [rock(3800, 4480, U)], flags: [flag(3745, F)] }),
      beat('7 the slow coal', 4480, S94.width, { floors: [rock(4480, S94.width, F)], flags: [flag(4540, F)], tapCoals: [coalRow(4800, F, { mat: 5420 })] }),
    ],
  };
}
/** ... in World 9's paint, at night (emberPaint.ts): the lamps are the only light */
export const level94PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level94Layout(s); return { ...l, lean: true as const, clearNight: true as const }; };
