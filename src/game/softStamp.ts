/**
 * SOFT LIGHT IS STAMPED, NOT STRETCHED (ENG-LIGHT, 12-22; PERFORMANCE-RULES 2.1). A soft picture over much of the screen (the light's wash, the moon's
 * shafts, a lamp's glow, the pool he walks in) is painted small and was stretched over the view every frame: a full-screen filter pass each,
 * 3.8 ms for the wash on the measuring machine, where the same picture at the screen's own pixels is 0.7. So it is stretched ONCE, into a canvas of the
 * screen's pixels, and stamped from there, until it changes. One that changes every frame (the camera zooming) is stretched as before
 * meanwhile: it would be made again each time for one stamp.
 */
import { backdropHidden, drawOpen, openBoxes } from './backdropOpen.ts';
import { canvasLost } from './canvasLost.ts';

interface Kept { cv: HTMLCanvasElement; key: string; want: string; still: number }
const kept = new Map<string, Kept>();
/** frames a picture must have stood unchanged for a change to be made at once */
const STILL = 3;

/** a stage starts: the last one's are let go (up to a screen of pixels each) */
export function dropSoft(): void {
  for (const q of kept.values()) q.cv.width = q.cv.height = 0;
  kept.clear();
}

/**
 * Draw `src` over (x, y, w, h), as ctx.drawImage with plain smoothing does, on whole device pixels. `name`: which picture this is (one is kept
 * for each); `key`: what is on it, a new one when it is painted anew. `rows`: only the first `rows` px of `h`; `from`, `to`: only those shares of its
 * width. The context's own alpha and blend hold. Nothing of it is
 * drawn behind a great tree's solid trunk (backdropOpen.ts), while the backdrop is being drawn.
 */
export function stampSoft(ctx: CanvasRenderingContext2D, name: string, key: string, src: HTMLCanvasElement, x: number, y: number, w: number, h: number, rows = h, from = 0, to = 1): void {
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null, part = Math.min(1, rows / h);
  if (part <= 0 || to <= from) return;
  const stretch = () => {
    const q = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'low';
    if (from === 0 && to === 1) drawOpen(ctx, src, src.width, src.height * part, x, y, w, h * part);
    else ctx.drawImage(src, src.width * from, 0, src.width * (to - from), src.height * part, x + w * from, y, w * (to - from), h * part);
    ctx.imageSmoothingQuality = q;
  };
  if (!m || !(m.a > 0) || m.a !== m.d || m.b || m.c || typeof document === 'undefined') return stretch();
  const W = Math.round(w * m.a), H = Math.round(h * m.a), full = `${key}|${W}x${H}`;
  if (W < 1 || H < 1) return;
  let q = kept.get(name);
  if (!q) kept.set(name, (q = { cv: document.createElement('canvas'), key: '', want: '', still: STILL }));
  else if (q.key && canvasLost(q.cv, 'soft light')) q.key = '';
  if (q.key === full) q.still++;
  else if (q.still < STILL && q.want !== full) {
    q.want = full;
    q.still = 0;
    return stretch();
  } else {
    q.cv.width = W;
    q.cv.height = H;
    const g = q.cv.getContext('2d');
    if (!g) return stretch();
    g.imageSmoothingQuality = 'low';
    g.drawImage(src, 0, 0, src.width, src.height, 0, 0, W, H);
    q.key = q.want = full;
    q.still = 0;
  }
  const R = Math.round(H * part), c0 = Math.round(W * from), c1 = Math.round(W * to);
  if (c1 <= c0 || R < 1) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const X = Math.round(x * m.a + m.e), Y = Math.round(y * m.a + m.f), hid = backdropHidden();
  // (pixel for pixel, so its open parts meet edge to edge)
  for (const [b0, b1, b2, b3] of hid ? openBoxes(hid, m.a, Math.round(hid.w * m.a), Math.round(hid.h * m.a), true) : [[-Infinity, Infinity, -Infinity, Infinity]]) {
    const l = Math.max(c0, b0 - X), r = Math.min(c1, b1 - X), t = Math.max(0, b2 - Y), f = Math.min(R, b3 - Y);
    if (r > l && f > t) ctx.drawImage(q.cv, l, t, r - l, f - t, X + l, Y + t, r - l, f - t);
  }
  ctx.restore();
}
