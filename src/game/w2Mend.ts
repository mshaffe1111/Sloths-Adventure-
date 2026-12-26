/**
 * [ENG-W6MUD] w2Mend: the pieces of World 2's sheet (w2-props.webp) that its cutting spoiled, put right without touching the sheet (the
 * lead's order, 12-25): a small sheet of its own, w2-mend.webp, made from the same paint by reference/art/fur-fill/river.py. A `whole` piece
 * is drawn in its place, any other is laid under it (riverArt.ts blit). Until it is in, the piece is drawn as it is.
 */
import { trackAtlas } from './atlasLoader.ts';
import { W2_MEND } from './w2MendData.ts';

export const W2_MEND_URL = new URL('../assets/props/w2-mend.webp', import.meta.url).href;
let img: HTMLImageElement | null = null, ready = false;
export function w2MendReady(): boolean {
  if (!img && typeof Image !== 'undefined') { const im = (img = new Image()); trackAtlas(im, W2_MEND_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; }); }
  return ready && !!img;
}
/** piece `n`'s mended paint in the box (x, y, w, h) its frame `fw` px wide fills; true when it stands in the piece's place */
export function drawW2Mend(ctx: CanvasRenderingContext2D, n: string, x: number, y: number, w: number, h: number, fw: number, fh: number): boolean {
  const m = W2_MEND[n];
  if (!m || !w2MendReady()) return false;
  const kx = w / fw, ky = h / fh;
  ctx.drawImage(img!, m.x, m.y, m.w, m.h, x + m.dx * kx, y + m.dy * ky, m.w * kx, m.h * ky);
  return m.whole;
}
