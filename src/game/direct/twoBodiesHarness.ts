/**
 * THE TWO FRIENDS OF 7-4 IN GRAY on one toy row (ENG-STEPFOOT; twoBodies.ts): `window.__play('7-47')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 * The floor they sit on, a stand-in head asleep at each side (the round one left, the three-cornered one right: he walks up to it, and it rolls into its hand), and over them the roof, broken open:
 * their vine is curled up in the hole, at its right edge, and that is his way out.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { TWO } from '../twoBodies.ts';

export const TWO_BODIES_TOY = '7-47';
export const BODIES = { x: 1040, floor: 1720, sky: 680, hole: 190, edge: 52, heads: [340, 1740], spawn: 560, exit: 1980, width: 2120 } as const;
export function twoBodiesLayout(_s: Setting): DirectLayout {
  const B = BODIES, style = 'moss_stone' as const;
  return {
    width: B.width, height: B.floor + 260, spawn: { x: B.spawn, floor: B.floor }, exit: { x: B.exit, floor: B.sky }, gray: true,
    beats: [{
      name: 'two friends', x0: 0, x1: B.width,
      floors: [{ x0: 0, x1: B.width, y: B.floor, style }, { x0: 0, x1: B.x - B.hole, y: B.sky, thin: 40, style }, { x0: B.x + B.edge, x1: B.width, y: B.sky, thin: 40, style }],
      twoBodies: { x: B.x, floor: B.floor, sky: B.sky },
      standInHeads: [{ n: 0, x: B.heads[0], home: B.x - TWO.home, floor: B.floor }, { n: 1, x: B.heads[1], home: B.x + TWO.home, floor: B.floor }],
    }],
  };
}
