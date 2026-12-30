/**
 * whosHigherSmall — THE SKY SOVEREIGN WHERE THE STORY SHOWS HER (ENG-W5G, 12-30; as catSmall.ts, golemSmall.ts and monarchSmall.ts). Three pictures by the level's own drawing (tools/art/w4-410/small.mts): on her wings; the same, about to
 * dive, while the General's horn has her; and after 4-10, on the ground like a hen, the light of her collar nearly out. Before and after her level, among the ten guardians, beside her name.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';

export const EAGLE_SMALL_URL = new URL('../assets/w4-410/her-small.webp', import.meta.url).href;
/** the sheet, and in it (px) each picture and the ground under the middle of her; `face`: her head, for the round window */
export const EAGLE_SMALL = {
  w: 2352, h: 465,
  flies: { x: 0, y: 0, w: 799, h: 421, footX: 388, footY: 537 }, angry: { x: 829, y: 0, w: 770, h: 465, footX: 352, footY: 612 }, sits: { x: 1629, y: 0, w: 723, h: 209, footX: 354, footY: 184 },
  face: { x: 380, y: 105, w: 220, h: 220 },
} as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 470 scene units from wing to wing at scale 1 */
const K = 470 / 799 / (3 * 0.62 * 1.3);

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadEagleSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, EAGLE_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** her, the ground under her at the origin, looking right; false while she loads */
export function drawEagleSmall(ctx: CanvasRenderingContext2D, how: 'flies' | 'angry' | 'sits'): boolean {
  if (!loadEagleSmall() || !img) return false;
  const G = EAGLE_SMALL[how];
  drawSheet(ctx, img, G.x, G.y, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
