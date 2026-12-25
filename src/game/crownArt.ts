/**
 * crownArt — the treetops he runs on in the last light (pieces/sunPiece.ts; ENG-W5T): leafy crowns with a trunk under them, one sheet carved from the sunset's own trees by tools/art/w8/crown.py, each piece in the shade
 * and in the sun. An end is 95 world px wide, of which 20 hang over the floor's edge; his feet are 20 world px under a cell's top. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/crown.webp', import.meta.url).href;
/** (sheet px, 2 to a world px) */
const C = { h: 200, left: [0, 190], mid: [190, 480], right: [670, 190], trunk: [880, 96], foot: 20 } as const;
export const CROWN = { over: 20, end: 95, tall: 100, trunk: 48 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function crownReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** a crown whose floor runs from x0 to x1 at y */
export function drawCrown(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, sun: boolean): void {
  const sy = sun ? C.h : 0, a = x0 - CROWN.over, b = x1 + CROWN.over, top = y - C.foot, m0 = a + CROWN.end, m1 = b - CROWN.end;
  for (let x = m0; x < m1; x += C.mid[1] / 2) { const w = Math.min(C.mid[1] / 2, m1 - x); ctx.drawImage(pic!, C.mid[0], sy, w * 2, C.h, x, top, w, CROWN.tall); }
  ctx.drawImage(pic!, C.left[0], sy, C.left[1], C.h, a, top, CROWN.end, CROWN.tall); ctx.drawImage(pic!, C.right[0], sy, C.right[1], C.h, m1, top, CROWN.end, CROWN.tall);
}
/** a trunk about x, from y down to y1 */
export function drawTrunk(ctx: CanvasRenderingContext2D, x: number, y: number, y1: number, sun: boolean): void {
  for (let t = y; t < y1; t += CROWN.tall) { const h = Math.min(CROWN.tall, y1 - t); ctx.drawImage(pic!, C.trunk[0], sun ? C.h : 0, C.trunk[1], h * 2, x - CROWN.trunk / 2, t, CROWN.trunk, h); }
}
/** two branches out of a trunk up into its crown (the crown's floor at y): it is a tree, not a table */
export function drawBranches(ctx: CanvasRenderingContext2D, x: number, y: number, sun: boolean): void {
  for (const [side, from, out, wide] of [[-1, 150, 54, 21], [1, 122, 50, 18]] as const) {
    const dy = from - 48, long = Math.hypot(out, dy); ctx.save(); ctx.translate(x + side * 9, y + from); ctx.rotate(side * Math.atan2(out, dy));
    ctx.drawImage(pic!, C.trunk[0], sun ? C.h : 0, C.trunk[1], C.h, -wide / 2, -long, wide, long + 8); ctx.restore();
  }
}
/** where the trunks stand under a floor: one under a tree, a pair and more under a long one; none under a crown that has another crown under it (it is borne by what climbs there) */
/** (deep ground, a whole wood under him: a second layer of leaves under the first) */
export const DEEP = { from: 60, down: 46, in: 30 } as const;
export function trunksOf(f: { x0: number; x1: number; y: number }, all: ReadonlyArray<{ x0: number; x1: number; y: number }>): number[] {
  if (all.some((q) => q.y > f.y + 200 && q.x0 < f.x1 + 200 && q.x1 > f.x0 - 200)) return [];
  const w = f.x1 - f.x0, n = Math.max(1, Math.round(w / 300)); return Array.from({ length: n }, (_, i) => f.x0 + (w * (i + 0.5)) / n);
}
