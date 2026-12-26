/**
 * backdropOpen — WHAT OF THE BACKDROP CAN BE SEEN BEHIND A SOLID TRUNK (5-7's great tree; ENG-W5G, 2026-12-22). The engine says each frame
 * which box of the view the trunk covers for certain (greatTreeArt.ts trunkHides); the backdrop's big pictures (scenery.ts strips and pool,
 * w5LightLook.ts sky) leave that part undrawn. No clip: each picture is cut to its open parts, as the strips already are to the view
 * (PERFORMANCE-RULES: a clip that is no rectangle is slow on a phone). null: nothing is hidden, all is drawn as ever.
 */
import { isLean } from './lean.ts';

/** the hidden box, in view px, its edges on whole device pixels; `l` 0 and `r` the view's width where it runs out of the view; the same up and down */
export interface Hidden { l: number; r: number; t: number; f: number; w: number; h: number }
let hidden: Hidden | null = null;
export function setBackdropHidden(q: Hidden | null): void { hidden = q; }
export const backdropHidden = (): Hidden | null => hidden;
/** device px a cut goes on into the hidden part: a picture's cut edge mixes with nothing past it, so it is kept under the trunk */
export const CUT_KEEP = 3;

/**
 * The boxes (device px: x0, x1, y0, y1) of a view `W` x `H` device px to draw a picture in, whole pixels, never two over one another. `exact`: the
 * picture lands pixel for pixel, so its parts may meet edge to edge; without it (a picture drawn at another size) only a trunk that covers the
 * view from top to foot is cut out, its two sides never meeting
 */
export function openBoxes(q: Hidden | null, k: number, W: number, H: number, exact: boolean): Array<readonly [number, number, number, number]> {
  const all = [[0, W, 0, H] as const];
  if (!q) return all;
  const px = (v: number) => Math.round(v * k), full = q.t <= 0 && q.f >= q.h;
  // (ENG-LIGHT: nor do they where it is hidden from side to side; in a stage drawn lean, that no other changes by a px)
  if (!full && !exact && !(isLean() && q.l <= 0 && q.r >= q.w)) return all;
  const l = q.l <= 0 ? 0 : px(q.l) + CUT_KEEP, r = q.r >= q.w ? W : px(q.r) - CUT_KEEP, t = q.t <= 0 ? 0 : px(q.t) + CUT_KEEP, f = q.f >= q.h ? H : px(q.f) - CUT_KEEP;
  if (r <= l || f <= t) return all;
  return ([[0, l, 0, H], [r, W, 0, H], [l, r, 0, t], [l, r, f, H]] as const).filter(([a, b, c, d]) => b > a && d > c);
}

/** one soft picture stretched over a box (view px), only beside a trunk that covers the view from top to foot */
export function drawOpen(ctx: CanvasRenderingContext2D, pic: CanvasImageSource, sw: number, sh: number, x: number, y: number, w: number, h: number): void {
  const q = hidden;
  if (!q || q.t > 0 || q.f < q.h) { ctx.drawImage(pic, 0, 0, sw, sh, x, y, w, h); return; }
  for (const [a, b] of [[x, Math.min(x + w, q.l)], [Math.max(x, q.r), x + w]]) if (b > a) ctx.drawImage(pic, ((a - x) / w) * sw, 0, ((b - a) / w) * sw, sh, a, y, b - a, h);
}

type Box = { x0: number; x1: number; y0: number; y1: number };
/** (ENG-LIGHT) of a view that is solid but for the boxes in `open`: the largest band clear of all of them, from top to foot or from side to side (world px); null: none worth a cut (a fifth of the view) */
export function solidBand(v: Box, open: readonly Box[]): Box | null {
  const L = open.filter((q) => q.x0 < v.x1 && q.x1 > v.x0 && q.y0 < v.y1 && q.y1 > v.y0);
  const band = (from: number, to: number, cuts: Array<[number, number]>): [number, number] => {
    let best: [number, number] = [from, from], at = from;
    for (const [a, b] of [...cuts.sort((p, q) => p[0] - q[0]), [to, to] as [number, number]]) { if (Math.min(a, to) - at > best[1] - best[0]) best = [at, Math.min(a, to)]; at = Math.max(at, b); }
    return best;
  };
  const [x0, x1] = band(v.x0, v.x1, L.map((q) => [q.x0, q.x1])), [y0, y1] = band(v.y0, v.y1, L.map((q) => [q.y0, q.y1])), wide = (x1 - x0) / (v.x1 - v.x0), tall = (y1 - y0) / (v.y1 - v.y0);
  return Math.max(wide, tall) < 0.2 ? null : wide >= tall ? { x0, x1, y0: v.y0, y1: v.y1 } : { x0: v.x0, x1: v.x1, y0, y1 };
}
