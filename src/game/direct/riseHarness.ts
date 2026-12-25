/**
 * EVERY HOLE LETS THE HEAT IN, gray (9-2, Ice Climber; ENG-W5G, 12-25; riseHeat.ts, pieces/risePiece.ts, lay.ts Beat.rises). `window.__play('9-92')` or `?fixture=w92`, DEV only, in no world's list; as one
 * page: python3 tools/testlink/build.py --toy w92. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 */
import { RISE, riseYs, type RiseRow } from '../riseHeat.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const RISE_TOY = '9-92';
const X = 520, SIDE = 140, FOOT = 400;
/** the shafts: each floor from the lowest up */
const L = (cells = 'ttt') => ({ up: RISE.low, cells }), H = (cells = 'ttt') => ({ up: RISE.high, cells });
export const RISE_CATS: Readonly<Record<string, readonly number[]>> = { all: [8, 11] };
export const RISE_WAYS: Readonly<Record<string, RiseRow['floors']>> = {
  // the whole of it, four chimneys, and each asks one new thing (the lead, 12-25): make a line; make it THERE (the roof is thin in one place); somebody sits in it; and the last, both at once, under a floor too thick
  all: [L(), L(), H(), L(), L(), H('ppt'), L(), L(), H(), L(), L(), H('kpp')],
  // step 1: two low, one too high, and out
  one: [{ up: RISE.low, cells: 'ttt' }, { up: RISE.low, cells: 'ttt' }, { up: RISE.high, cells: 'ttt' }],
};
export function riseLayout(way = 'all', _s: Setting = 'normal'): DirectLayout {
  const floors = RISE_WAYS[way], high = floors.reduce((a, f) => a + f.up, 0), G = high + 500, row: RiseRow = { x: X, y: G, floors, ...(RISE_CATS[way] ? { cats: RISE_CATS[way] } : {}) }, ys = riseYs(row), top = ys[ys.length - 1], w = floors[0].cells.length * RISE.w, right = X + w, width = right + 900;
  const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width, height: G + FOOT, spawn: { x: 200, floor: G }, exit: { x: right + 600, floor: top }, gray: true,
    beats: [{
      name: 'the shaft', x0: 0, x1: width, flags: [{ x: 380, floor: G }],
      // (its left side hangs over the way in; its right side goes up to the last floor, and out over it)
      floors: [slab(0, right, G), slab(right, width, top, G + FOOT - top), slab(X - SIDE, X, top - 300, ys[1] + RISE.thick - top + 300)],
      rises: [row],
    }],
  };
}
