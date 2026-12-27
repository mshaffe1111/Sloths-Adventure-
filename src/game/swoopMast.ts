/**
 * swoopMast — THE DEAD TOP in paint (8-6's find; ENG-SWIM's drawMast, ART-W6's picture: reference/art/w8-great/mast.py on t-art-w6): our own dead snag by moonlight, a pale torn place in its bark, three small
 * scratches in it. As long as the valley under it is deep: a stretch of plain grain in its middle gives.
 */
import AT from '../assets/w8/mast.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { glow } from './swoopGlow.ts';

const URL_ = new URL('../assets/w8/mast.webp', import.meta.url).href, HI = AT.hi, [W, H] = AT.size, [C0, C1] = AT.cut;
const FOUND = [[0, 255, 236, 160, 1], [1, 255, 226, 140, 0]] as const;
let pic: HTMLImageElement | null = null, asked = false;
export function mastReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** he stands at (x, y); it comes out of the leaves `long` px under him; `k` 0 to 1: he has found it, and the torn place catches the light */
export function paintMast(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, k: number): void {
  const w = W / HI, top = y - AT.stand / HI, cut = top + C0 / HI, low = (H - C1) / HI, end = Math.max(y + long + 110, cut + low), left = x - AT.mid / HI;
  ctx.drawImage(pic!, 0, 0, W, C0, left, top, w, C0 / HI + 0.5);
  ctx.drawImage(pic!, 0, C0, W, C1 - C0, left, cut, w, end - low - cut + 0.5);
  ctx.drawImage(pic!, 0, C1, W, H - C1, left, end - low, w, low);
  if (k <= 0) return;
  glow(ctx, 'found', FOUND, x + 2, y + 55, 48, 65, 0.6 * k);
}
