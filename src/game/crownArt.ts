/**
 * crownArt — the treetops he runs on in the last light (pieces/sunPiece.ts; ENG-W5T): leafy crowns with a trunk under them, one sheet carved from the sunset's own trees by tools/art/w8/crown.py, each piece in the shade,
 * in the sun, and dim for the wood far under him. An end is 95 world px wide, of which 20 hang over the floor's edge; his feet are 30 world px under a cell's top. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';

const URL_ = new URL('../assets/w8/crown.webp', import.meta.url).href;
/** (sheet px, 2 to a world px; three rows: in the shade, in the sun, and dim) */
const C = { h: 260, whole: [0, 380, 760], trunk: [1140, 96], foot: 30 } as const;
export type CrownLight = 0 | 1 | 2;
export const SHADE = 0, SUNNY = 1, DIM = 2;
export const CROWN = { over: 20, /** a whole bush is so wide, and lies so far over the next */ bush: 190, lap: 34, /** a trunk begins so far up in its leaves */ in: 14, tall: 130, trunk: 48, tile: 100 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function crownReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** a crown whose floor runs from x0 to x1 at y; `one`: which of the three a small one is */
export function drawCrown(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, light: CrownLight, one: number): void {
  // (a wide one is several bushes, every second one over its neighbours: no leaf is cut anywhere)
  const a = x0 - CROWN.over, W = x1 + CROWN.over - a, n = Math.max(1, Math.ceil((W - CROWN.lap) / 175)), w = (W + (n - 1) * CROWN.lap) / n;
  for (const odd of [0, 1]) for (let i = odd; i < n; i += 2) ctx.drawImage(pic!, C.whole[(one + i * 2) % 3], light * C.h, 380, C.h, a + i * (w - CROWN.lap), y - C.foot, w, CROWN.tall);
}
/** a trunk about x, from y down to y1 */
export function drawTrunk(ctx: CanvasRenderingContext2D, x: number, y: number, y1: number, light: CrownLight, wide: number = CROWN.trunk): void {
  for (let t = y; t < y1; t += CROWN.tile) { const h = Math.min(CROWN.tile, y1 - t); ctx.drawImage(pic!, C.trunk[0], light * C.h, C.trunk[1], h * 2, x - wide / 2, t, wide, h + 2); /* (no thread of sky between two pieces) */ }
}
/** two branches out of a trunk up into its crown: [side, how far under the floor it begins, how far out it goes, how thick] */
const BRACES = [[-1, 150, 54, 21], [1, 122, 50, 18]] as const, BRACE_TOP = 34, BRACE_Z = 2.5;
/** each as it is seen, leaning, at its size: laid aslant straight out of the sheet at every frame its edges stood stitched. Drawn four times as big first, and once made smaller */
const braces: Array<HTMLCanvasElement | null> = [null, null, null, null, null, null];
function brace(n: 0 | 1, light: CrownLight): HTMLCanvasElement | null {
  const k = light * 2 + n, was = braces[k]; if (was && !canvasLost(was, 'crown brace')) return was;
  const [side, from, out, wide] = BRACES[n], dy = from - BRACE_TOP, big = document.createElement('canvas'), c = document.createElement('canvas'), W = out + 2 * wide, H = dy + 2 * wide, z = BRACE_Z * 4;
  big.width = W * z; big.height = H * z; const b = big.getContext('2d'), g = c.getContext('2d'); if (!b || !g) return null;
  b.imageSmoothingQuality = 'high'; b.scale(z, z); b.translate(side < 0 ? out + wide : wide, dy + wide); b.rotate(side * Math.atan2(out, dy)); b.drawImage(pic!, C.trunk[0], light * C.h, C.trunk[1], 200, -wide / 2, -Math.hypot(out, dy), wide, Math.hypot(out, dy) + 8);
  c.width = W * BRACE_Z; c.height = H * BRACE_Z; g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, c.width, c.height); big.width = 0; return (braces[k] = c);
}
/** the branches of a trunk about x whose crown's floor is at y: it is a tree, not a table */
export function drawBranches(ctx: CanvasRenderingContext2D, x: number, y: number, light: CrownLight): void {
  for (const n of [0, 1] as const) { const [side, from, out, wide] = BRACES[n], c = brace(n, light); if (c) ctx.drawImage(c, x + side * 9 - (side < 0 ? out + wide : wide), y + BRACE_TOP - wide, out + 2 * wide, from - BRACE_TOP + 2 * wide); }
}
/** where the trunks stand under a floor: one under a tree, a pair and more under a long one; none under a crown that has another crown under it (it is borne by what climbs there) */
export function trunksOf(f: { x0: number; x1: number; y: number }, all: ReadonlyArray<{ x0: number; x1: number; y: number }>): number[] {
  if (all.some((q) => q.y > f.y + 200 && q.x0 < f.x1 + 200 && q.x1 > f.x0 - 200)) return [];
  const w = f.x1 - f.x0, n = Math.max(1, Math.round(w / 300)); return Array.from({ length: n }, (_, i) => f.x0 + (w * (i + 0.5)) / n);
}
/** THE WOOD UNDER THE ROAD: dim crowns on trunks, further off than he is (they pass at `par` of his pace), so what is down there is depth and no hole. `road`: how high the road is at a world x */
export const UNDER = { par: 0.62, pitch: 236, down: 170, more: 120, wide: [150, 190, 230, 170, 260], trunk: 30, /** no two at one height: so far up and down (px); and this share of them is missing */ uneven: 250, gone: 0.22, /** (up a climb: where in the view his feet are, where in it these are, and how much of his way they sink) */ sink: { eye: 0.66, at: 0.8, /** (held sideways: well under his bough, or one looks like a place to stand) */ wide: 0.93, by: 0.035 } } as const;
const chance = (n: number, of: number): number => { const s = Math.sin(n * 127.1 + of * 311.7) * 43758.5453; return s - Math.floor(s); };
/** the dim crown `n` of a row: how far it stands from its place along (in pitches), how much lower than the road (px), or null: there is none */
export function underCrown(n: number, row: number): { dx: number; down: number } | null {
  if (chance(n, row + 1) < UNDER.gone) return null;
  return { dx: (chance(n, row + 5) - 0.5) * 0.5, down: UNDER.down - row * UNDER.more * 0.45 + (chance(n, row + 9) - 0.22) * UNDER.uneven };
}
export function drawUnderwood(ctx: CanvasRenderingContext2D, v: { x: number; y: number; w: number; h: number }, road: (x: number) => number, /** the foot of the last climb: how high */ climb?: number, /** it is night, so far (0 to 1): they are blue then, as all is */ night = 0): void {
  const U = UNDER, off = v.x * (1 - U.par), foot = v.y + v.h + 10;
  // (up a climb they sink out of the picture slowly, as far things do: their place on the screen, once the road under them has fallen away)
  const up = climb === undefined ? 0 : climb - (v.y + v.h * U.sink.eye), far = up <= 0 ? Infinity : v.y + v.h * (v.w > v.h ? U.sink.wide : U.sink.at) + U.sink.by * (v.w > v.h ? 0.2 : 1) * up + Math.max(0, 1 - up / 350) * v.h;
  for (const row of [1, 0]) {
    const n0 = Math.floor((v.x - off - 300) / U.pitch), n1 = Math.ceil((v.x + v.w - off + 300) / U.pitch);
    for (let n = n0; n <= n1; n++) {
      const c = underCrown(n, row); if (!c) continue; const x = off + (n + row * 0.5 + c.dx) * U.pitch, y = Math.min(road(x) + c.down, far + (c.down - U.down) * (v.w > v.h ? 0.25 : 0.6)), w = U.wide[Math.abs(n * 3 + row) % 5];
      if (y > foot || y < v.y - 200) continue;
      for (const [light, a] of [[DIM, night < 1 ? 1 : 0], [SHADE, night]] as const) if (a) { ctx.globalAlpha = a; drawTrunk(ctx, x, y + CROWN.in, foot, light, U.trunk); drawCrown(ctx, x - w / 2, x + w / 2, y, light, Math.abs(n + row)); }
      ctx.globalAlpha = 1;
    }
  }
}
