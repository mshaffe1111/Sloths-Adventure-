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
  /** the logs of his raft by themselves, under the cloth (`feet`: where one stands on them) */ raft: { x: 1012, y: 328, w: 519, h: 69, feet: 24 },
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
/** A LITTLE RAFT LIKE HIS, for Pokey to stand on in the same talks (he stood on the open water; the lead, 1-1): the same logs, `w` wide, whoever stands on it at the origin; the water goes out from it in rings. False while the sheet loads */
export function drawLittleRaft(ctx: CanvasRenderingContext2D, w: number, t: number): boolean {
  if (!loadReaverSmall() || !img) return false;
  const G = REAVER_SMALL.raft, k = w / G.w, low = (G.h - G.feet) * k, was = ctx.globalAlpha; ctx.save(); ctx.lineCap = 'round';
  for (const [i, out] of [1.1, 1.24, 1.4].entries()) { const b = out + 0.02 * Math.sin(t * 1.3 - i * 0.9); ctx.globalAlpha = was * (0.5 - i * 0.14); ctx.strokeStyle = '#e4f5ee'; ctx.lineWidth = 2.6 - i * 0.5; ctx.beginPath(); ctx.ellipse(0, low - 7, (w / 2) * b, w * 0.085 * (b + i * 0.1), 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = was; drawSheet(ctx, img, G.x, G.y, G.w, G.h, -w / 2, -G.feet * k, w, G.h * k);
  ctx.restore(); return true;
}
