/**
 * crocusSmall — CROCUS REX WHERE THE STORY SHOWS HIM (ART-W6, 12-30; as catSmall.ts, golemSmall.ts, monarchSmall.ts and queenSmall.ts). Three pictures (reference/art/w2-croc-story/small.py): calm; loud; and after 2-10 on his back,
 * laughing, his feet in the air. In all of them his crown of flowers, crooked, which the little keeper made him, and no collar: he wears none in his level either. Among the ten guardians, in World 2's arrival, beside his name, on his card in the satchel.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const CROCUS_SMALL_URL = new URL('../assets/w2-ferry/crocus-small.webp', import.meta.url).href;
/** the sheet, and in it (px) each picture and the point between his feet (in `laughs`: under his back); `face`: his head and his crown, for the round window beside his name */
export const CROCUS_SMALL = {
  w: 2295, h: 313,
  calm: { x: 0, y: 0, w: 733, h: 272, footX: 364, footY: 280, head: [525, 733, 26, 182] }, loud: { x: 773, y: 0, w: 793, h: 313, footX: 478, footY: 321, head: [594, 793, 0, 212] }, laughs: { x: 1606, y: 0, w: 689, h: 288, footX: 341, footY: 275, head: [478, 689, 60, 238] },
  face: { x: 505, y: 20, w: 228, h: 200 },
} as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): he is as big as his old story pictures were */
const K = 4 / 15;
/** his head on his card: before, as he threatens, after (storyFaces.ts) */
export const CROCUS_HEADS: Heads = [cardHead(CROCUS_SMALL.calm, K), cardHead(CROCUS_SMALL.loud, K), cardHead(CROCUS_SMALL.laughs, K)];

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadCrocusSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, CROCUS_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** him, his feet at the origin, looking right; false while he loads */
export function drawCrocusSmall(ctx: CanvasRenderingContext2D, how: 'calm' | 'loud' | 'laughs'): boolean {
  if (!loadCrocusSmall() || !img) return false;
  const G = CROCUS_SMALL[how];
  drawSheet(ctx, img, G.x, G.y, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
