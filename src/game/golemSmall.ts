/**
 * golemSmall — THE GOLEM WHERE THE STORY SHOWS HIM SMALL (DIRECT-65; the lead, 2:06 PM ET 12-24: "nobody may meet a small blue one with a hammer and then ours"). One picture of ART-W6's carved Golem
 * as he sits, his parts laid together by golemStone.ts and kept small: among the ten guardians (the opening, the fortress wall, the ending's wall), as the shadow in World 7's arrival, and on his
 * card in the satchel (tools/art/journal/frames.mts). The old painted Golem with his hammer (golemSprite.ts) is gone.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const GOLEM_SMALL_URL = new URL('../assets/w7/golem-small.webp', import.meta.url).href;
/** the picture, and in it (px) the middle of his foot, and his two eyes: their middles and how far round each the light goes */
export const GOLEM_SMALL = { w: 742, h: 734, footX: 371, footY: 730, head: [150, 592, 37, 491], eyes: [[273, 256], [469, 256]], eyeR: [58, 42] } as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 330 scene units high at scale 1, over the other nine and over a standing sloth's 270 */
const K = 330 / 730 / (3 * 0.62 * 1.3);
/** his head on his card: before, as he threatens, after (storyFaces.ts) */
export const GOLEM_HEADS: Heads = [cardHead(GOLEM_SMALL, K), cardHead(GOLEM_SMALL, K), cardHead(GOLEM_SMALL, K)];

let img: HTMLImageElement | null = null, ready = false;
/** asked for, and there */
export function loadGolemSmall(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, GOLEM_SMALL_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready;
}
/** him, his foot at the origin, looking right; false while he loads */
export function drawGolemSmall(ctx: CanvasRenderingContext2D): boolean {
  if (!loadGolemSmall() || !img) return false;
  const G = GOLEM_SMALL;
  drawSheet(ctx, img, 0, 0, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
/** only his two eyes, as they lie in the picture: what shows of him in the shadows */
export function drawGolemEyes(ctx: CanvasRenderingContext2D): void {
  if (!loadGolemSmall()) return;
  const G = GOLEM_SMALL;
  ctx.save();
  ctx.beginPath();
  for (const [x, y] of G.eyes) { ctx.moveTo((x - G.footX + G.eyeR[0]) * K, (y - G.footY) * K); ctx.ellipse((x - G.footX) * K, (y - G.footY) * K, G.eyeR[0] * K, G.eyeR[1] * K, 0, 0, Math.PI * 2); }
  ctx.clip();
  drawGolemSmall(ctx);
  ctx.restore();
}
