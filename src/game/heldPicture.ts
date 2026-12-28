/**
 * heldPicture — A GREAT STILL PICTURE KEPT IN SQUARES (ENG-LIGHT, 12-24): one thing behind the stage that never moves and is laid out of many stamps, one over another (7-4's stone house:
 * a hundred a frame, two to three screens of picture, 12 to 30 ms). Once the view has held its size for `still` frames it is painted into squares of the screen's own pixels, `aFrame` a frame,
 * and from then on only they are laid, pixel for pixel, nothing resized. What has no square yet is drawn as ever, in its own rows of the view: never a hole, never a frame that paints it all.
 * While the view opens or closes the squares it has are laid a little larger or smaller, their edges on whole pixels; new ones for the new size are made unseen, and shown once all in view are there.
 * Only in a stage drawn lean (lean.ts); two pictures are kept, an older one's squares are let go.
 */
import { canvasLost } from './canvasLost.ts';
import { isLean } from './lean.ts';

type G = CanvasRenderingContext2D;
export interface See { x0: number; x1: number; y0: number; y1: number }
/** a square's side (px of the screen); so many frames at one size before the first; so many made a frame; so many kept (a quarter of a megabyte each); how much larger or smaller they
 *  may be laid before others are made on the way, and at all */
export const HELD = { side: 256, still: 4, aFrame: 2, keep: 60, near: 1.25, far: 2 } as const;
interface Squares { k: number; /** the part of a px its (0, 0) stands off the screen's: they are painted with it, so that at rest every px is the very one it was */ u: number; v: number; at: Map<string, HTMLCanvasElement> }
interface Held { k: number; still: number; shown: Squares | null; next: Squares | null }
/** the pictures kept, the one drawn last at the end: two, for two of 7-9's halls stand in one view */
const held = new Map<object, Held>();
const PICTURES = 2;
const letGo = (q: Squares | null) => { if (q) { for (const c of q.at.values()) c.width = c.height = 0; q.at.clear(); } return null; };
/** a stage starts: the last one's squares are let go */
export function dropHeld(of?: object): void { for (const [q, h] of [...held]) if (!of || q === of) { letGo(h.shown); letGo(h.next); held.delete(q); } }
const part = (a: number) => a - Math.round(a);
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * a;
const range = (a: number, b: number, k: number): [number, number] => [Math.floor((a * k) / HELD.side), Math.floor((b * k) / HELD.side)];

/** a part is always painted past its edges and cut off there by the px: ended just on them, a rounding let the sky through in a line one px high (the turned phone, 12-24); and so far past
 *  (px of the world), that what a painter leaves out near its box's edge (a tuft of moss half in it, holdStone.ts holdDress) is left out of no square's own part */
const PAST = 260;
const past = (b: See): See => ({ x0: b.x0 - PAST, x1: b.x1 + PAST, y0: b.y0 - PAST, y1: b.y1 + PAST });

/** `of`: what it is a picture of; `see`: what of the world is in view; `paint` draws the part of it in a box of the world, false while its sheet is on its way (then nothing is kept). Its answer is this one's */
export function drawHeld(ctx: G, of: object, see: See, paint: (g: G, see: See) => boolean): boolean {
  const m = isLean() && typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  if (!m || !(m.a > 0) || Math.abs(m.a - m.d) > 1e-9 || Math.abs(m.b) > 1e-9 || Math.abs(m.c) > 1e-9) return paint(ctx, see);
  const h: Held = held.get(of) ?? { k: m.a, still: 0, shown: null, next: null };
  held.delete(of); held.set(of, h);
  if (held.size > PICTURES) dropHeld(held.keys().next().value);
  const k = m.a, { side } = HELD, fine = ctx.imageSmoothingQuality;
  h.still = same(k, h.k) ? h.still + 1 : 0;
  h.k = k;
  const rest = h.still >= HELD.still;
  if (h.shown && Math.max(k / h.shown.k, h.shown.k / k) > HELD.far) h.shown = letGo(h.shown);
  if (!h.shown) { h.next = letGo(h.next); if (!rest) return paint(ctx, see); h.shown = { k, u: part(m.e), v: part(m.f), at: new Map() }; }
  let left: number = HELD.aFrame, ok = true;
  const square = (q: Squares, i: number, j: number): HTMLCanvasElement | null => {
    const key = `${i},${j}`, was = q.at.get(key);
    if (was && !canvasLost(was, 'held picture')) return was;
    if (left <= 0 || !ok) return null;
    const c = document.createElement('canvas');
    c.width = c.height = side;
    const g = c.getContext('2d');
    if (!g) { ok = false; return null; }
    g.setTransform(q.k, 0, 0, q.k, q.u - i * side, q.v - j * side);
    g.imageSmoothingQuality = fine;
    ok = paint(g, past({ x0: (i * side) / q.k, x1: ((i + 1) * side) / q.k, y0: (j * side) / q.k, y1: ((j + 1) * side) / q.k }));
    if (!ok) return null;
    q.at.set(key, c);
    left--;
    return c;
  };
  const q = h.shown, r = same(k, q.k) ? 1 : k / q.k, [i0, i1] = range(see.x0, see.x1, q.k), [j0, j1] = range(see.y0, see.y1, q.k);
  const X = (i: number) => (r === 1 ? Math.round(m.e) + i * side : Math.round(m.e + i * side * r)), Y = (j: number) => (r === 1 ? Math.round(m.f) + j * side : Math.round(m.f + j * side * r));
  const bare: Array<[number, number]> = [];
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = 'low';
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const c = square(q, i, j);
    // (a row's squares are made from the left on; from the first that is missing the rest of the row is one box)
    if (!c) { bare.push([i, j]); break; }
    if (r === 1) ctx.drawImage(c, X(i), Y(j)); else ctx.drawImage(c, X(i), Y(j), X(i + 1) - X(i), Y(j + 1) - Y(j));
  }
  ctx.restore();
  for (const [i, j] of bare) {
    const [x, y, w, z] = [X(i), Y(j), X(i1 + 1) - X(i), Y(j + 1) - Y(j)];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.rect(x, y, w, z);
    ctx.clip();
    ctx.setTransform(m.a, 0, 0, m.d, m.e, m.f);
    ok = paint(ctx, past({ x0: (x - m.e) / k, x1: (x + w - m.e) / k, y0: (y - m.f) / k, y1: (y + z - m.f) / k })) && ok;
    ctx.restore();
  }
  if (!ok) { dropHeld(of); return paint(ctx, see); }
  // (the squares for the size the view has now, or is passing on its way to one far off)
  if (rest ? !same(k, q.k) && !(h.next && same(k, h.next.k)) : !h.next && Math.max(r, 1 / r) > HELD.near) { letGo(h.next); h.next = { k, u: part(m.e), v: part(m.f), at: new Map() }; }
  else if (rest && same(k, q.k)) h.next = letGo(h.next);
  if (h.next) {
    const [a, b] = range(see.x0, see.x1, h.next.k), [c, d] = range(see.y0, see.y1, h.next.k);
    let whole = true;
    for (let j = c; j <= d && whole; j++) for (let i = a; i <= b && whole; i++) whole = !!square(h.next, i, j);
    if (whole) { letGo(q); h.shown = h.next; h.next = null; }
  }
  for (const [key, c] of h.shown!.at) {
    if (h.shown!.at.size <= HELD.keep) break;
    const [i, j] = key.split(',').map(Number), [a, b] = range(see.x0, see.x1, h.shown!.k), [e, f] = range(see.y0, see.y1, h.shown!.k);
    if (i >= a && i <= b && j >= e && j <= f) continue;
    c.width = c.height = 0;
    h.shown!.at.delete(key);
  }
  return true;
}
