/**
 * 9-4 "THE DRAKE'S DOORSTEP", the gray sketch (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Super Mario Bros.). A toy till it is judged: `window.__play('9-54')` or `?fixture=level94`, DEV only; its page: build.py --toy w94.
 *   1 a low coal: hop, and the lamp behind him goes on     2 a high one: duck     3 the warm look: stand still
 *   4 THE TURN: a wick that ends high up. Up on the stone they come high     5 it is quiet; he hops twice, and two come     6 the look and a high one together: duck is both
 *   7 five, one after another: under, over, over, under, over     8 the doormat, and one slow coal
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { LampStand } from '../lampRoad.ts';
import { TAP_MOMENTS } from '../pieces/tapCoalPiece.ts';
import { coalRow } from './coalHarness.ts';

export const LEVEL_94 = '9-54';
/** the same in its paint (ART-W6): a number of its own, so the gray one stays gray */
export const LEVEL_94_PAINT = '9-55';
export const WORDS_94 = { name: "The Drake's Doorstep", description: 'Low one, hop! High one, duck!' } as const;
export const S94 = { floor: 1000, step: 936, stone: 60, wick: 118, spawn: 150, door: 6010, width: 6300 } as const;
const F = S94.floor, U = S94.step;
/** each stand: from, to where the light ends. Its lamps stand just behind him */
const stand = (x0: number, floor: number, more: Partial<LampStand> & Pick<LampStand, 'throws'>, edge = x0 + 270): LampStand => ({ x0, edge, floor, lamps: [{ x: x0 - 40, up: 190, wick: 0 }], every: 0.8, ...more });
export const STANDS_94: LampStand[] = [
  stand(560, F, { throws: ['low'], teach: true }),
  stand(1260, F, { throws: ['high'], teach: true }),
  stand(2440, U, { throws: ['high'], lamps: [{ x: 2400, up: 260, wick: S94.wick }], edges: [2610, 2800] }, 2800),
  stand(3260, F, { throws: [], quiet: true, lamps: [{ x: 3222, up: 190, wick: 0 }, { x: 3180, up: 216, wick: 0 }] }),
  stand(3980, F, { throws: ['high'], lamps: [{ x: 3942, up: 190, wick: 0 }, { x: 3900, up: 216, wick: 0 }], every: 0.9 }, 4270),
  stand(4760, U, { throws: ['low', 'high', 'low', 'low', 'high'], every: 0.3, edges: [0, 1, 2, 3, 4].map((k) => 5010 + 46 * k), lamps: [0, 1, 2, 3, 4].map((k) => ({ x: 4730 - k * 27, up: 150 + k * 25, wick: 0 })) }, 5194),
  { x0: 5400, edge: 5780, floor: F, lamps: [], throws: [], every: 1, on: TAP_MOMENTS.lit },
];
export function level94Layout(_s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  const flag = (x: number, floor: number) => ({ x, floor });
  return {
    width: S94.width, height: F + 400, spawn: { x: S94.spawn, floor: F }, exit: { x: S94.door, floor: F }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 low', 0, 920, {
        floors: [rock(0, 960, F)], lampRoad: { stands: STANDS_94, end: S94.width, back: 5900, mat: { x: 5890, floor: F } },
      }),
      beat('2 high', 920, 1540, { floors: [rock(1070, 1700, F)] }),
      beat('3 the warm look', 1540, 2300, { floors: [rock(1700, 2300, F), rock(1960, 2050, F - 54, 54)], hot: [], gazes: [{ x0: 1590, x1: 2290, floor: F }], flags: [flag(1580, F)] }),
      beat('4 where I stand', 2300, 2960, { floors: [rock(2300, 2960, U), rock(2640, 2750, U - S94.stone, S94.stone)] }),
      beat('5 two', 2960, 3700, { floors: [rock(2960, 3560, F), rock(3670, 4560, F)], flags: [flag(3060, F)] }),
      beat('6 the look and a high one', 3700, 4500, { gazes: [{ x0: 3990, x1: 4275, floor: F }] }),
      beat('7 five', 4500, 5240, { floors: [rock(4560, 5240, U)], flags: [flag(4505, F)] }),
      beat('8 the slow coal', 5240, S94.width, { floors: [rock(5240, S94.width, F)], flags: [flag(5300, F)], tapCoals: [coalRow(5560, F, { lamp: { x: 5690, up: 205 } })] }),
    ],
  };
}
/** ... in World 9's paint, at night (emberPaint.ts): the lamps are the only light */
export const level94PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level94Layout(s); return { ...l, lean: true as const, clearNight: true as const }; };
