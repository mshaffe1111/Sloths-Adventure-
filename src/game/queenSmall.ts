/**
 * queenSmall — THE HOSTESS WHERE THE STORY SHOWS HER (ENG-W89, 12-30; as catSmall.ts, golemSmall.ts and monarchSmall.ts). Three pictures, put together out of her own parts by the level's own drawing (reference/art/w5-queen/small.html, small.py):
 * with her pot and a cup, her iron dull and red; her best manners; and after 5-10, her true smile, her iron nearly out. It never comes off her (World 10 shows how). Among the ten guardians, at her own table, beside her name.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const QUEEN_SMALL_URL = new URL('../assets/w5-510/queen-small.webp', import.meta.url).href;
/** the sheet, and in it (px) each picture and the point between her feet; `face`: her head and her lace, for the round window beside her name */
export const QUEEN_SMALL = {
  w: 1993, h: 428,
  calm: { x: 0, y: 0, w: 671, h: 428, footX: 336, footY: 422, head: [202, 467, 0, 262] }, polite: { x: 675, y: 0, w: 621, h: 428, footX: 310, footY: 422, head: [178, 444, 0, 262] }, after: { x: 1300, y: 0, w: 693, h: 426, footX: 345, footY: 420, head: [211, 481, 0, 262] },
  face: { x: 186, y: 26, w: 300, h: 270 },
} as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 225 scene units high at scale 1, and half as wide again */
const K = 225 / 423 / (3 * 0.62 * 1.3);
/** his head on his card: before, as he threatens, after (storyFaces.ts) */
export const QUEEN_HEADS: Heads = [cardHead(QUEEN_SMALL.calm, K), cardHead(QUEEN_SMALL.polite, K), cardHead(QUEEN_SMALL.after, K)];

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadQueenSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, QUEEN_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** her, her feet at the origin, looking right; false while she loads */
export function drawQueenSmall(ctx: CanvasRenderingContext2D, how: 'calm' | 'polite' | 'after'): boolean {
  if (!loadQueenSmall() || !img) return false;
  const G = QUEEN_SMALL[how];
  drawSheet(ctx, img, G.x, G.y, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
