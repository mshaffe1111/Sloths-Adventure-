/**
 * reaverSmall — THE MARSH REAVER WHERE THE STORY SHOWS HIM (ART-W6, 12-31; as queenSmall.ts and crocusSmall.ts). Three pictures from the level's own drawing (reference/art/w6-lunch/small.py): whole, his spear beside him, among the
 * ten; before 6-10 his head out of the water, rings round it; and after it in his one chair, his lunch before him. His face, in the round window on the map and beside his name.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const REAVER_SMALL_URL = new URL('../assets/w6/reaver-small.webp', import.meta.url).href;
/** the sheet, and in it (px) each picture and the point that stands on the ground (in `peeps`: a little nearer than the water he looks out of, so that the words do not stand before it); `k`: story card units to a picture px (bossArt.ts drawPaintedCardBoss) */
export const REAVER_SMALL = {
  w: 1844, h: 452,
  stands: { x: 0, y: 0, w: 247, h: 452, footX: 103, footY: 447, head: [40, 168, 75, 158], k: 0.302 }, peeps: { x: 251, y: 0, w: 757, h: 309, footX: 378, footY: 320, head: [172, 584, 0, 238], k: 0.265 }, after: { x: 1012, y: 0, w: 519, h: 404, footX: 245, footY: 404, head: [191, 410, 48, 196], k: 0.375 },
  face: { x: 1535, y: 0, w: 305, h: 196 },
} as const;

/** his head on his card: before, as he looks out of the water, after (storyFaces.ts) */
export const REAVER_HEADS: Heads = [cardHead(REAVER_SMALL.stands, REAVER_SMALL.stands.k), cardHead(REAVER_SMALL.peeps, REAVER_SMALL.peeps.k), cardHead(REAVER_SMALL.after, REAVER_SMALL.after.k)];

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadReaverSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, REAVER_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** him, his feet at the origin, looking right; false while he loads */
export function drawReaverSmall(ctx: CanvasRenderingContext2D, how: 'stands' | 'peeps' | 'after'): boolean {
  if (!loadReaverSmall() || !img) return false;
  const G = REAVER_SMALL[how];
  drawSheet(ctx, img, G.x, G.y, G.w, G.h, -G.footX * G.k, -G.footY * G.k, G.w * G.k, G.h * G.k);
  return true;
}
