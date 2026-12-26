/**
 * THE HEDGE ROUND THORNBARK, GRAY (S-1, round one; thornHedge.ts, pieces/thornHedgePiece.ts; W8-PITCH-2): one room, on its own page only (src/toy/ThornHedgeToyApp.tsx); in no world's list. A toy
 * HARNESS: it names its id. From the left: a wall, the old roots, a bit of open floor, the hedge, Thornbark, a wall.
 */
import type { HedgeRow } from '../thornHedge.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const HEDGE_TOY = '7-49';
const F = 1250, L = 400;
export const HEDGE_ROW: HedgeRow = { x: L + 218, floor: F, bite: [22, 44], deep: 7, high: 11, roots: [L, L + 96] };
/** he sits behind it, this far over; the room's right wall */
export const SITS = L + 474, WALL = L + 640;
/** which of its rounds the page plays: both one after the other, or one alone */
export type HedgeWay = 'both' | 'one' | 'two';
export const hedgePlays: { way: HedgeWay } = { way: 'both' };
export function hedgeLayout(_s: Setting, way: HedgeWay = 'both'): DirectLayout {
  hedgePlays.way = way;
  const R = HEDGE_ROW, [w, h] = R.bite, block = (x0: number, x1: number, y: number, thin?: number, kit?: true): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}), ...(kit ? { kit } : {}) });
  return {
    width: WALL + 400, height: 2100, spawn: { x: L + 60, floor: F }, exit: { x: R.x + R.deep * w + 60, floor: F }, gray: true,
    beats: [{
      name: 'one bite at a time', x0: 0, x1: WALL + 400,
      floors: [
        block(0, WALL + 400, F), block(0, L, 100, F - 100), block(WALL, WALL + 200, 100, F - 100),
        // (what is left standing under a hole high up holds him: each bite's top, out of the way till then)
        ...Array.from({ length: (R.high - 1) * R.deep }, (_, i) => { const r = 1 + Math.floor(i / R.deep), c = i % R.deep; return block(R.x + c * w, R.x + (c + 1) * w, F - r * h, 6, true); }),
      ],
    }],
  };
}
