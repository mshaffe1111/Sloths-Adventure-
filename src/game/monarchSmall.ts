/**
 * monarchSmall — THE MONARCH WHERE THE STORY SHOWS HER (DIRECT-62; the lead, 12-25: she is only a shadow with golden eyes until 8-10). One picture of the painted bat of 8-10, her wings half open, and beside it her
 * sign: her shadow before the moon (tools/art/w8/monarch_story.py). Among the ten guardians, as the shadow of World 8's arrival and of her talk before 8-10, and as herself after it.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const MONARCH_SMALL_URL = new URL('../assets/w8/monarch-small.webp', import.meta.url).href;
/** the sheet; her in it (px), the middle between her feet, her two eyes; and her sign */
export const MONARCH_SMALL = { w: 882, h: 400, her: { w: 620, h: 400, footX: 310, footY: 394, head: [243, 379, 33, 157] }, eyes: [[285.5, 111], [338.5, 111]], eyeR: 19, sign: { x: 622, y: 0, w: 260, h: 260 } } as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 300 scene units high at scale 1 */
const K = 300 / 394 / (3 * 0.62 * 1.3);
/** his head on his card: before, as he threatens, after (storyFaces.ts) */
export const MONARCH_HEADS: Heads = [cardHead(MONARCH_SMALL.her, K), cardHead(MONARCH_SMALL.her, K), cardHead(MONARCH_SMALL.her, K)];

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadMonarchSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, MONARCH_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** her, her feet at the origin; false while she loads */
export function drawMonarchSmall(ctx: CanvasRenderingContext2D): boolean {
  if (!loadMonarchSmall() || !img) return false;
  const G = MONARCH_SMALL.her;
  drawSheet(ctx, img, 0, 0, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
/** only her two eyes, as they lie in the picture: what shows of her in the dark */
export function drawMonarchEyes(ctx: CanvasRenderingContext2D): void {
  if (!loadMonarchSmall()) return;
  const G = MONARCH_SMALL, r = G.eyeR * K;
  ctx.save();
  ctx.beginPath();
  for (const [x, y] of G.eyes) { const X = (x - G.her.footX) * K, Y = (y - G.her.footY) * K; ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, Math.PI * 2); }
  ctx.clip();
  drawMonarchSmall(ctx);
  ctx.restore();
}
