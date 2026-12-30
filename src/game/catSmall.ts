/**
 * catSmall — THE CAT WHERE THE STORY SHOWS HIM (ENG-W6HERD, 12-30; as golemSmall.ts and monarchSmall.ts). Three pictures, put together out of his own parts by the level's own drawing (reference/art/w3-cat/small.html, small.py):
 * how he sits; how the General's horn has him, low, his ears flat and his collar hot; and how it was nothing at all, after 3-10, his collar's light nearly out. Among the ten guardians, in World 3's arrival, beside his name.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';

export const CAT_SMALL_URL = new URL('../assets/w3-310/cat-small.webp', import.meta.url).href;
/** the sheet, and in it (px) each picture and the point between his feet; `face`: his head, for the round window beside his name */
export const CAT_SMALL = {
  w: 1633, h: 366,
  sits: { x: 0, y: 0, w: 496, h: 346, footX: 274, footY: 341 }, horn: { x: 540, y: 0, w: 552, h: 285, footX: 320, footY: 280 }, after: { x: 1136, y: 0, w: 497, h: 366, footX: 271, footY: 361 },
  face: { x: 262, y: 0, w: 234, h: 240 },
} as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 300 scene units high at scale 1, sitting */
const K = 300 / 341 / (3 * 0.62 * 1.3);

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadCatSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, CAT_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** his two eyes where he sits: their middles and how far round each (px in the sheet) */
const EYES = [[411, 145, 27, 27], [464, 140, 18, 25]] as const;
/** only his eyes, as they lie in the picture: what shows of him in the dark */
export function drawCatEyes(ctx: CanvasRenderingContext2D): void {
  if (!loadCatSmall()) return;
  const G = CAT_SMALL.sits;
  ctx.save();
  ctx.beginPath();
  for (const [x, y, a, b] of EYES) { ctx.moveTo((x - G.footX + a) * K, (y - G.footY) * K); ctx.ellipse((x - G.footX) * K, (y - G.footY) * K, a * K, b * K, 0, 0, Math.PI * 2); }
  ctx.clip();
  drawCatSmall(ctx, 'sits');
  ctx.restore();
}
/** him, his feet at the origin, looking right; false while he loads */
export function drawCatSmall(ctx: CanvasRenderingContext2D, how: 'sits' | 'horn' | 'after'): boolean {
  if (!loadCatSmall() || !img) return false;
  const G = CAT_SMALL[how];
  drawSheet(ctx, img, G.x, G.y, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
