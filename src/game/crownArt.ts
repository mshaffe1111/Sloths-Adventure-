/**
 * crownArt — the treetops he runs on in the last light (pieces/sunPiece.ts; ENG-W5T): leafy crowns with a trunk under them, one sheet carved from the sunset's own trees by tools/art/w8/crown.py, each piece in the shade,
 * in the sun, and dim for the wood far under him. An end is 95 world px wide, of which 20 hang over the floor's edge; his feet are 30 world px under a cell's top. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/crown.webp', import.meta.url).href;
/** (sheet px, 2 to a world px; three rows: in the shade, in the sun, and dim) */
const C = { h: 260, whole: [0, 380, 760], left: [1140, 190], mid: [1330, 480], right: [1810, 190], trunk: [2000, 96], foot: 30 } as const;
export type CrownLight = 0 | 1 | 2;
export const SHADE = 0, SUNNY = 1, DIM = 2;
export const CROWN = { over: 20, end: 95, tall: 130, trunk: 48, tile: 100 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function crownReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** a crown whose floor runs from x0 to x1 at y; `one`: which of the three a small one is */
export function drawCrown(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, light: CrownLight, one: number): void {
  const sy = light * C.h, a = x0 - CROWN.over, b = x1 + CROWN.over, top = y - C.foot, m0 = a + CROWN.end, m1 = b - CROWN.end;
  if (m1 - m0 < 40) { ctx.drawImage(pic!, C.whole[one % 3], sy, 380, C.h, a, top, b - a, CROWN.tall); return; }
  for (let x = m0; x < m1; x += C.mid[1] / 2) { const w = Math.min(C.mid[1] / 2, m1 - x); ctx.drawImage(pic!, C.mid[0], sy, w * 2, C.h, x, top, w, CROWN.tall); }
  ctx.drawImage(pic!, C.left[0], sy, C.left[1], C.h, a, top, CROWN.end, CROWN.tall); ctx.drawImage(pic!, C.right[0], sy, C.right[1], C.h, m1, top, CROWN.end, CROWN.tall);
}
/** a trunk about x, from y down to y1 */
export function drawTrunk(ctx: CanvasRenderingContext2D, x: number, y: number, y1: number, light: CrownLight, wide: number = CROWN.trunk): void {
  for (let t = y; t < y1; t += CROWN.tile) { const h = Math.min(CROWN.tile, y1 - t); ctx.drawImage(pic!, C.trunk[0], light * C.h, C.trunk[1], h * 2, x - wide / 2, t, wide, h); }
}
/** two branches out of a trunk up into its crown (the crown's floor at y): it is a tree, not a table */
export function drawBranches(ctx: CanvasRenderingContext2D, x: number, y: number, light: CrownLight): void {
  for (const [side, from, out, wide] of [[-1, 150, 54, 21], [1, 122, 50, 18]] as const) {
    const dy = from - 48, long = Math.hypot(out, dy); ctx.save(); ctx.translate(x + side * 9, y + from); ctx.rotate(side * Math.atan2(out, dy));
    ctx.drawImage(pic!, C.trunk[0], light * C.h, C.trunk[1], 200, -wide / 2, -long, wide, long + 8); ctx.restore();
  }
}
/** where the trunks stand under a floor: one under a tree, a pair and more under a long one; none under a crown that has another crown under it (it is borne by what climbs there) */
export function trunksOf(f: { x0: number; x1: number; y: number }, all: ReadonlyArray<{ x0: number; x1: number; y: number }>): number[] {
  if (all.some((q) => q.y > f.y + 200 && q.x0 < f.x1 + 200 && q.x1 > f.x0 - 200)) return [];
  const w = f.x1 - f.x0, n = Math.max(1, Math.round(w / 300)); return Array.from({ length: n }, (_, i) => f.x0 + (w * (i + 0.5)) / n);
}
/** THE WOOD UNDER THE ROAD: dim crowns on trunks, further off than he is (they pass at `par` of his pace), so what is down there is depth and no hole. `road`: how high the road is at a world x */
export const UNDER = { par: 0.62, pitch: 236, down: 170, more: 120, wide: [150, 190, 230, 170, 260], trunk: 30 } as const;
export function drawUnderwood(ctx: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, road: (x: number) => number): void {
  const U = UNDER, off = v.x * (1 - U.par), foot = v.y + v.h + 10;
  for (const row of [1, 0]) {
    const n0 = Math.floor((v.x - off - 300) / U.pitch), n1 = Math.ceil((v.x + v.w - off + 300) / U.pitch);
    for (let n = n0; n <= n1; n++) {
      const k = Math.abs((n * 7919 + row * 131) % 997) / 997, x = off + (n + row * 0.5 + (k - 0.5) * 0.4) * U.pitch, y = road(x) + U.down + row * U.more * -0.45 + (k - 0.3) * 130, w = U.wide[Math.abs(n * 3 + row) % 5];
      if (y > foot || y < v.y - 200) continue;
      drawTrunk(ctx, x, y + 34, foot, DIM, U.trunk); drawCrown(ctx, x - w / 2, x + w / 2, y, DIM, Math.abs(n + row));
    }
  }
}
