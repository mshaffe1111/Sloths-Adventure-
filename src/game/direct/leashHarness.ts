/** THE KNOT, a gray toy (1-10; ENG-W6LIGHTS, 12-26; knot.ts, pieces/knotPiece.ts, direct/lay.ts Beat.knot): `window.__play('1-83')` or `?fixture=leash`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts
 *  exempts *Harness.ts): it names its id. Round one alone: one bough, two times round (Easy one). It hangs 130 up: he walks under it with his head clear, and two hops go 37 px over it (at 150 they went 17 over it, and by touch nobody got up). The stump is wide and near: one hop from STANDING on it is enough (at 74 wide, 62 up and 141 off only a hop at its very lip was, and a hand half a second late never got home, 12-29) */
import type { KnotRow } from '../knot.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const LEASH_TOY = '1-83';
export const LEASH_WORDS = { name: 'Go Round', description: 'He is only so long.' } as const;
const F = 1000, X = 500;
export const KNOT_ROW: KnotRow = { x0: X, x1: X + 640, floor: F, boughs: [{ x0: X + 255, x1: X + 465, y: F - 130, thick: 24 }], stumps: [{ x0: X + 543, x1: X + 640, up: 74 }], hole: { x: X + 26, y: F - 46 }, turns: { normal: 2, easy: 1 } };
export const leashLayout = (row: KnotRow = KNOT_ROW): DirectLayout => ({ width: X * 2 + 640, height: F + 900, spawn: { x: X + 500, floor: F }, exit: { x: X * 2 + 580, floor: F }, gray: true, beats: [{ name: 'round one', x0: 0, x1: X * 2 + 640, floors: [{ x0: 0, x1: X * 2 + 640, y: F, style: 'moss_stone' }], knot: row }] });
export const leashToyLayout = (_s: Setting): DirectLayout => leashLayout();
