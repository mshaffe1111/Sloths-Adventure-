/**
 * w6TrunkArt — WORLD 6's CLIMBING TRUNK (ENG-W6HERD, for DIRECT-61): a mangrove that broke off, its top in splinters over a pale break, a twig each side,
 * and roots at its foot that spread on what it stands on. The borrowed pole was sawn flat at both ends. One picture (assets/w6/trunk.webp, 220 x 524, cut
 * and toned from World 5's painted trunk by tools/art/w6trunk/cut.py): its top and its foot keep their shape, the bark between them repeats, every other
 * length upside down, so bark meets its own bark. Stamps only; no stage id, world number or x of its own.
 */
import { trackAtlas } from './atlasLoader.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

export const W6_TRUNK_URL = new URL('../assets/w6/trunk.webp', import.meta.url).href;
/** in the picture (px): its size, the bark's width at its neck and its middle, where the top ends and the foot begins, how far the roots sink in;
 *  `deep`: more of it under that, roots going down into the earth */
export const W6_TRUNK = { w: 220, h: 460, deep: 64, neck: 128, mid: 106, cap: 116, foot: 352, sink: 7, break: 34 } as const;
let img: HTMLImageElement | null = null, ok = false;
/** the picture gone the stage's hour's way, as the kit's own wood goes (protoArt.ts pieceOf): baked once for each hour */
let dressed: HTMLCanvasElement | null = null, dressedIn = '';
function pic(im: HTMLImageElement): CanvasImageSource {
  const hour = skyHour();
  if (!hour || typeof document === 'undefined') return im;
  if (dressed && dressedIn === skyHourKey()) return dressed;
  const c = document.createElement('canvas');
  c.width = W6_TRUNK.w; c.height = W6_TRUNK.h + W6_TRUNK.deep;
  const g = c.getContext('2d');
  if (!g) return im;
  g.drawImage(im, 0, 0);
  layHour(g, hour.wood, 0, 0, c.width, c.height);
  dressedIn = skyHourKey();
  return (dressed = c);
}
/** asked for as a World 6 stage starts, never in play */
export function warmW6Trunk(): void {
  if (img || typeof Image === 'undefined') return;
  const im = (img = new Image()), gone = () => { img = null; ok = false; };
  trackAtlas(im, W6_TRUNK_URL, () => { ok = true; dressed = null; }, gone, gone);
}
/** the lengths of bark between top and foot (px): how many, always odd, so the last meets the foot as painted; and how long each is */
export function barkOf(room: number, one: number): { n: number; h: number } { const n = 2 * Math.max(0, Math.round((room / one - 1) / 2)) + 1; return { n, h: room / n }; }
/** the trunk at x, `neck` px across, its break about `top`, its roots on the floor at `bottom`; only what lies between `from` and `to`. False until loaded.
 *  `under`: a ledge lies over its top, so it goes up to `top` and no further, with no break: that stood up through the planks */
export function drawW6Trunk(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, neck: number, from: number, to: number, under = false): boolean {
  if (!ok || !img) return false;
  const T = W6_TRUNK, k = neck / T.neck, x0 = x - T.mid * k, w = T.w * k, y0 = under ? top : top - T.break * k, im = pic(img);
  const part = (sy: number, sh: number, y: number, h: number) => { if (y < to && y + h > from) ctx.drawImage(im, 0, sy, T.w, sh, x0, y, w, h); };
  const capH = under ? 0 : T.cap * k, footH = (T.h - T.foot) * k, y1 = bottom + T.sink - footH, room = y1 - y0 - capH, one = (T.foot - T.cap) * k;
  // (a climb shorter than its two ends: the whole painting, pressed to its height)
  if (room < one * 0.2 && !under) { part(0, T.h, y0, bottom + T.sink - y0); part(T.h, T.deep, bottom + T.sink, T.deep * k); return true; }
  const { n, h } = barkOf(room, one);
  for (let i = 0; i < n; i++) {
    const y = y0 + capH + i * h;
    if (y >= to || y + h <= from) continue;
    if (i % 2 === 0) { ctx.drawImage(im, 0, T.cap, T.w, T.foot - T.cap, x0, i ? y - 0.5 : y, w, i ? h + 1 : h + 0.5); continue; }
    ctx.save();
    ctx.translate(0, y + h);
    ctx.scale(1, -1);
    ctx.drawImage(im, 0, T.cap, T.w, T.foot - T.cap, x0, -0.5, w, h + 1);
    ctx.restore();
  }
  if (!under) part(0, T.cap, y0, capH);
  part(T.foot, T.h + T.deep - T.foot, y1, footH + T.deep * k);
  return true;
}
