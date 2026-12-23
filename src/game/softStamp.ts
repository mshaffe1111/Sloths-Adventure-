/**
 * SOFT LIGHT IS STAMPED, NOT STRETCHED (ENG-LIGHT, 12-22; PERFORMANCE-RULES 2.1). A soft picture over much of the screen (the light's wash, the moon's
 * shafts, a lamp's glow, the pool he walks in) is painted small and was stretched over the view every frame: a full-screen filter pass each,
 * 3.8 ms for the wash on the measuring machine, where the same picture at the screen's own pixels is 0.7. So it is stretched ONCE, into a canvas of the
 * screen's pixels, and stamped from there, until it changes. One whose picture changes every frame is stretched as before meanwhile: it would be made
 * again each time for one stamp.
 * One that only changes SIZE (the camera opens wider or comes back, a strip's foot as he climbs) is stamped from the one kept, each pixel the nearest
 * of it, a fifth of a stretch's cost: the picture is soft, a step of a pixel in it is no step of colour (REL-51, 12-23; softcheck.mjs). Once the size stands it
 * is made at that size.
 */
import { backdropHidden, drawOpen, openBoxes } from './backdropOpen.ts';
import { canvasLost } from './canvasLost.ts';

/** `pic`: what is on it; `key`: that at its size; `want`: what was asked for last; `still`: frames it was asked for unchanged */
interface Kept { cv: HTMLCanvasElement; pic: string; key: string; want: string; still: number }
const kept = new Map<string, Kept>();
/** frames a picture must have stood unchanged for a change to be made at once */
const STILL = 3;
/** frames a new size must have stood before the picture is made at it, and stamps between two such (a view that stops brings several at once) */
const SETTLE = 12;
const APART = 12;
let stamps = 0, sizedAt = -APART;
/** how much larger or smaller than it was made a picture is still stamped from */
const NEAR = 1.25;
const near = (a: number, b: number): boolean => a <= b * NEAR && b <= a * NEAR;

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
  if (!q) kept.set(name, (q = { cv: document.createElement('canvas'), pic: '', key: '', want: '', still: STILL }));
  else if (q.key && canvasLost(q.cv, 'soft light')) q.key = q.pic = '';
  const sized = q.key !== full && q.pic === key;
  stamps++;
  if (q.key === full) q.still++;
  else if (sized && near(W, q.cv.width) && near(H, q.cv.height) && (q.want !== full || q.still < SETTLE || stamps - sizedAt < APART)) {
    q.still = q.want === full ? q.still + 1 : 0;
    q.want = full;
  } else if (!sized && q.still < STILL && q.want !== full) {
    q.want = full;
    q.still = 0;
    return stretch();
  } else {
    if (sized) sizedAt = stamps;
    q.cv.width = W;
    q.cv.height = H;
    const g = q.cv.getContext('2d');
    if (!g) return stretch();
    g.imageSmoothingQuality = 'low';
    g.drawImage(src, 0, 0, src.width, src.height, 0, 0, W, H);
    q.pic = key;
    q.key = q.want = full;
    q.still = 0;
  }
  const u = q.cv.width / W, v = q.cv.height / H;
  const R = Math.round(H * part), c0 = Math.round(W * from), c1 = Math.round(W * to);
  if (c1 <= c0 || R < 1) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (q.key !== full) ctx.imageSmoothingEnabled = false;
  const X = Math.round(x * m.a + m.e), Y = Math.round(y * m.a + m.f), hid = backdropHidden();
  // (pixel for pixel, so its open parts meet edge to edge)
  for (const [b0, b1, b2, b3] of hid ? openBoxes(hid, m.a, Math.round(hid.w * m.a), Math.round(hid.h * m.a), true) : [[-Infinity, Infinity, -Infinity, Infinity]]) {
    const l = Math.max(c0, b0 - X), r = Math.min(c1, b1 - X), t = Math.max(0, b2 - Y), f = Math.min(R, b3 - Y);
    if (r > l && f > t) ctx.drawImage(q.cv, l * u, t * v, (r - l) * u, (f - t) * v, X + l, Y + t, r - l, f - t);
  }
  ctx.restore();
}
