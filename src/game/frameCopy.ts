/**
 * ONE FRAME OF A SHEET, KEPT AT THE SIZE IT IS DRAWN (PERFORMANCE-RULES §2.6, §8: shrunkOver2_5x). sheetBake.ts copies a whole sheet and needs every
 * frame of it drawn small; a kit's sheet has banks drawn near their own size beside a bough drawn at a quarter of it. Here the frame alone is copied,
 * small and once a size (a bough is 30 to 54 px tall, so two or three sizes a stage), and drawn from there: the same picture, none of it shrunk more
 * than twice on a frame. The copies go with the picture they are of.
 */
import { canvasLost } from './canvasLost.ts';
import { bakeScaleFor } from './sheetBake.ts';

export interface FramePart { img: CanvasImageSource; x: number; y: number; w: number; h: number }
/** copied only where it is drawn shrunk more than this (device px a picture px): nearer its own size the sheet is as cheap */
const COPY_UNDER = 0.5;
/** a copy's own frame, for a test that traces what is drawn to its sheet */
const OF = new WeakMap<object, { img: CanvasImageSource; f: { x: number; y: number; w: number; h: number } }>();
export const frameOfCopy = (cv: object) => OF.get(cv);
const COPIES = new WeakMap<object, Map<string, HTMLCanvasElement>>();

/** how many device px one world px covers here */
export function devicePx(ctx: CanvasRenderingContext2D): number {
  if (typeof ctx.getTransform !== 'function') return 1;
  const m = ctx.getTransform() as DOMMatrix | undefined; // (a recording canvas may answer nothing)
  return (m && Math.hypot(m.a, m.b)) || 1;
}

/** the frame `f` of `img` to draw from, where one of its px covers `n` device px: a copy near that size, or the frame itself */
export function frameCopy(img: CanvasImageSource, f: { x: number; y: number; w: number; h: number }, n: number): FramePart {
  const whole = { img, x: f.x, y: f.y, w: f.w, h: f.h };
  if (!(n > 0) || n >= COPY_UNDER || typeof document === 'undefined') return whole;
  const r = bakeScaleFor(n), key = `${f.x},${f.y},${f.w},${f.h}:${r}`;
  let of = COPIES.get(img as object);
  if (!of) COPIES.set(img as object, (of = new Map()));
  let cv = of.get(key);
  if (!cv || canvasLost(cv, 'frame copy')) {
    cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(f.w * r));
    cv.height = Math.max(1, Math.round(f.h * r));
    const g = cv.getContext('2d');
    if (!g) return whole;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, cv.width, cv.height);
    of.set(key, cv);
    OF.set(cv, { img, f: { x: f.x, y: f.y, w: f.w, h: f.h } });
  }
  return { img: cv, x: 0, y: 0, w: cv.width, h: cv.height };
}
