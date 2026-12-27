/**
 * shortSlab — WORLD 7's SHORT CARVED SLABS, painted at their own length (DIRECT-52, 12-24; short-slab.webp; how it is made: tools/art/w7/shortslab.py). The kit's one carved ledge was pressed whole into
 * every plank and foothold, 7-2's to a quarter of its length: its carving stood there as a gray scribble. Here are the same ends, the same moss and WHOLE motifs of that painting, in 22 lengths no more
 * than one in eleven apart; the nearest is drawn, so none is ever pressed or pulled by more than a sixteenth. And a long ledge is several, end to end (slabsIn). Looks only. False while the picture is not in: protoArt.ts then draws as before.
 */
import { trackAtlas } from './atlasLoader.ts';
import { devicePx, frameCopy } from './frameCopy.ts';
import AT from '../assets/w7/short-slab.json' with { type: 'json' };

export const SHORT_SLAB_URL = new URL('../assets/w7/short-slab.webp', import.meta.url).href;
/** each length's place in the picture: x, y, and how long it is (px); all as tall as the kit's own ledge */
export const LENGTHS = AT as unknown as ReadonlyArray<readonly [number, number, number]>;
export const SLAB_TALL = 95;
/** longer than this share of the kit's own ledge a slab is that ledge */
const SHORT = 0.95;
let im: HTMLImageElement | null = null, there = false;
/** asked by every draw too: whatever let it go, it comes back */
export function loadShortSlabs(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, SHORT_SLAB_URL, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; });
  return there;
}
/** the length made for a slab `long` px of the painting, or null: it is as long as the painted one, or nearly (`whole`), or shorter than any (a sliver of a piece's own) */
export function lengthFor(long: number, whole: number): readonly [number, number, number] | null {
  if (!(long < whole * SHORT) || long < LENGTHS[0][2] * 0.9) return null;
  return LENGTHS.reduce((a, q) => (Math.abs(Math.log(q[2] / long)) < Math.abs(Math.log(a[2] / long)) ? q : a));
}
/** A LONG ONE IS LAID OF SEVERAL, end to end, as old lintels lie: how many, for a ledge `w` long whose kit picture is `one` long at its height. A ledge up to a third longer than painted is one still (its
 *  middle a little wide: nobody sees it at a phone's size); past that the carving was pulled to flat waves, 7-1's long road to five times its width */
export const slabsIn = (w: number, one: number): number => (w <= one * 1.33 ? 1 : Math.max(2, Math.round(w / one)));
/** a slab whose picture covers x to x + w, its picture's top at y, h tall. `whole`: how wide the kit's ledge is painted for its height, in the painting's px */
export function drawShortSlab(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, whole: number): boolean {
  const at = lengthFor((w * SLAB_TALL) / h, whole);
  if (!at || !loadShortSlabs()) return false;
  const s = frameCopy(im!, { x: at[0], y: at[1], w: at[2], h: SLAB_TALL }, (h / SLAB_TALL) * devicePx(ctx));
  ctx.drawImage(s.img, s.x, s.y, s.w, s.h, x, y, w, h);
  return true;
}
