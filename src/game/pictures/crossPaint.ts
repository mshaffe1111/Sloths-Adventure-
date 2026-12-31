/**
 * crossPaint — THE COURT CROSSED FROM ABOVE, CARVED (ENG-W6MUD; cross.webp, how it is made: reference/art/w7-carve/cross.py): the squares crossArt.ts asks for by name, drawn in ITS cells, a part's box from the
 * middle of its square (a row's, from the row's left end). The floor under it all, which never changes while he plays, is laid together ONCE for each layout and stamped whole. False while the picture is not in:
 * then the flat gray look is drawn. It knows no rule: where a thing is, and whether it is there, stays crossArt.ts's.
 */
import { sheetEpoch, trackAtlas } from '../atlasLoader.ts';
import { bakeStep } from '../artKit.ts';
import AT from '../../assets/w7/cross.json' with { type: 'json' };
import { DIG_SHEET, drawDigFrame } from './digPaint.ts';
import type { CrossGame, LaneNow, Walker } from './cross.ts';

export const CROSS_URL = new URL('../../assets/w7/cross.webp', import.meta.url).href;
export type CrossPart = keyof typeof AT;
/** a square, in the parts' own px */
const CELL = 50, U = 1 / CELL;
const PARTS = AT as unknown as Record<CrossPart, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
const cuts = new Map<CrossPart, HTMLCanvasElement>(), floors = new Map<object, HTMLCanvasElement>(), lows = new Map<CrossPart, HTMLCanvasElement>();
type G = CanvasRenderingContext2D;
/** asked by every draw too: whatever let it go, it comes back. Each part is cut out once: the big sheet is never read in a frame */
export function loadCross(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CROSS_URL, () => {
    for (const n of Object.keys(PARTS) as CrossPart[]) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); floors.clear(); lows.clear(); });
  return there;
}
/** part `n` with its (0, 0) at x, y (squares); `flip`: the other way round, about that point; `s`: so much bigger; `a`: so solid */
export function put(g: G, n: CrossPart, x: number, y: number, flip = false, s = 1, a = 1) {
  const c = cuts.get(n), p = PARTS[n]; if (!c) return;
  const was = g.globalAlpha, w = p[6] * U * s, h = p[7] * U * s, l = p[4] * U * s; g.globalAlpha = was * a;
  if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(c, l, y + p[5] * U * s, w, h); g.restore(); } else g.drawImage(c, x + l, y + p[5] * U * s, w, h);
  g.globalAlpha = was;
}
/** all that never moves: the banks, the giants' rows with their marks, the still water, the ground that ends, the wall between the chairs. Its corner is the board's own */
function lay(q: CrossGame): HTMLCanvasElement | null {
  const had = floors.get(q.spec); if (had) return had;
  const c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return null;
  c.width = q.cols * CELL * 2; c.height = q.rows * CELL * 2; g.scale(CELL * 2, CELL * 2); g.translate(0.5, 0.5);
  let banks = 0;
  for (let y = 1; y < q.rows; y++) {
    const l = q.lane(y);
    if (!l) { put(g, banks++ % 2 ? 'bank1' : 'bank0', -0.5, y - 0.5); continue; }
    if (!l.water) put(g, 'lane', l.way > 0 ? -0.5 : q.cols - 0.5, y - 0.5, l.way < 0);
  }
  for (const e of q.landings) {
    g.save(); g.beginPath(); g.rect(-0.5, e.y - 0.5, q.cols, 1); g.clip();
    for (let x = -0.5; x < q.cols; x += 4) put(g, 'stream', x, e.y - 0.5);
    // (the ground that ends: carved four squares long, its cut side at its right; a longer or shorter one keeps that side. One that ends at its left is the same stone the other way round)
    const flip = e.x0 > 0, at = flip ? e.x0 + 3.5 : e.x1 - 3.5, far = flip ? e.x1 + 0.5 : e.x0 - 0.5;
    if (flip ? far > at : far < at) put(g, 'landing', far, e.y, flip);
    put(g, 'landing', at, e.y, flip); g.restore();
  }
  for (let x = 0; x < q.cols; x++) if (!q.spec.chairs.includes(x)) put(g, 'wall', x, 0);
  floors.set(q.spec, c); return c;
}
export function drawFloor(g: G, q: CrossGame): boolean {
  if (!loadCross()) return false;
  const c = lay(q); if (!c) return false;
  g.drawImage(c, -0.5, -0.5, q.cols, q.rows);
  return true;
}
/** one length of water a hair over the next, or the joint shows as a line (squares) */
const LAP = 0.02;
/** a row of water, run on by `run` squares the way it goes; its little waves lean that way */
export function drawStream(g: G, q: CrossGame, y: number, way: number, run: number) {
  const c = cuts.get('stream'); if (!c) return;
  const n = 4, off = (((run * way) % n) + n) % n;
  for (let x = off - n; x < q.cols; x += n) { const a = Math.max(0, -x), b = Math.min(n, q.cols - x); if (b > a) g.drawImage(c, (a / n) * c.width, 0, ((b - a) / n) * c.width, c.height, x + a - 0.5, y - 0.5, b - a + LAP, 1); }
  const w = q.cols + 2;
  for (let i = 0; i < 4; i++) { const x = ((((i * 2.9 + y * 1.3 + run * way) % w) + w) % w) - 1.5; put(g, 'crest', x, y - 0.24 + (i % 3) * 0.25, way < 0, 0.62 + (i % 2) * 0.14, 0.8); }
}
/** still water breathes where it is: rings that open and go */
export function drawStill(g: G, a: number, b: number, y: number, t: number) {
  for (let i = 0; i < Math.round((b - a) / 1.7); i++) { const u = (t * 0.28 + i * 0.41) % 1; put(g, 'ring', a + 0.8 + ((i * 1.62) % Math.max(0.1, b - a - 1.2)), y - 0.1 + (i % 2) * 0.22, false, 0.3 + 0.55 * u, 0.75 * Math.sin(Math.PI * u)); }
}
/** himself, his middle at x, y: `hop` on his way; `up` -1 to 1 leaning into the way he goes; `whole` how much of him there is, rubbed out from the top down and drawn again the same way */
export function putHim(g: G, x: number, y: number, left: boolean, hop: boolean, up: number, whole: number, size = 1) {
  g.save(); g.translate(x, y);
  if (whole < 1) { g.beginPath(); g.rect(-0.7, 0.55 - 1.25 * whole, 1.4, 1.25 * whole); g.clip(); }
  if (up) g.rotate(up * 0.16 * (left ? -1 : 1));
  put(g, hop ? 'himHop' : 'him', 0, 0, left, (hop ? 0.96 : 1) * size); g.restore();
}
export const footOf = (who: Walker): CrossPart => `foot_${who}`;
export const legOf = (who: Walker): CrossPart => `leg_${who}`;
/** the leg of a row that walks right under the chairs: it is gone in the air before their row begins (squares over its middle: whole up to here, gone there), so nothing cuts it and it hides no chair */
export const LOW = { whole: 0.24, gone: 0.5 } as const;
export function putLowLeg(g: G, who: Walker, x: number, y: number, flip: boolean, a: number) {
  const n = legOf(who), p = PARTS[n], src = cuts.get(n); if (!src) return;
  let c = lows.get(n);
  if (!c) {
    c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; const q = c.getContext('2d'); if (!q) return;
    q.drawImage(src, 0, 0); q.globalCompositeOperation = 'destination-out';
    // (once, a line of px at a time)
    for (let r = 0; r < p[3]; r++) { const up = -(p[5] + (r + 0.5) * (p[7] / p[3])) * U, u = Math.max(0, Math.min(1, (up - LOW.whole) / (LOW.gone - LOW.whole))); if (u > 0) { q.globalAlpha = u * u * (3 - 2 * u); q.fillRect(0, r, p[2], 1); } }
    lows.set(n, c);
  }
  const was = g.globalAlpha, w = p[6] * U, h = p[7] * U; g.globalAlpha = was * a;
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(c, p[4] * U, p[5] * U, w, h); g.restore(); g.globalAlpha = was;
}
/** the slabs of a row, each string of them one raft: its seams, its dark front. The picture is four long: of any other string its first squares and its last */
export function drawRaft(g: G, q: CrossGame, l: LaneNow, off: number) {
  const c = cuts.get('raft'), p = PARTS.raft; if (!c) return;
  const h = p[7] * U, y = l.y + p[5] * U, one = c.width / 4;
  for (let x = -l.ring.length; x <= q.cols; x++) if (q.foot(l, x) && !q.foot(l, x - 1)) {
    let n = 1; while (n < l.ring.length && q.foot(l, x + n)) n++;
    const X = x + off - 0.5; if (X + n < -0.5 || X > q.cols) continue;
    if (n >= 4) { g.drawImage(c, 0, 0, one * 3.5, c.height, X, y, 3.5, h); for (let k = 3.5; k < n - 0.5; k += 1) g.drawImage(c, one * 1.5, 0, one, c.height, X + k, y, 1, h); g.drawImage(c, one * 3.5, 0, one * 0.5, c.height, X + n - 0.5, y, 0.5, h); }
    else { g.drawImage(c, 0, 0, one * (n - 0.5), c.height, X, y, n - 0.5, h); g.drawImage(c, one * 3.5, 0, one * 0.5, c.height, X + n - 0.5, y, 0.5, h); }
  }
}
/** ITS FRAME ON THE WALL, `r` the picture's place (px of the world), and the light in it, `lit` 0 to 1: it runs up while his paw is on it, and stays when all have their chairs. Of a crossing or a dig: the same frame, a square one or one of six rows (digPaint.ts) */
export function drawCarvedFrame(g: G, kind: string, r: { x: number; y: number; w: number; h: number }, lit: number): boolean {
  if (kind.startsWith('dig') && loadCross() && drawDigFrame(g, r, lit)) return true;
  if (!/^(cross|dig)/.test(kind) || r.w !== r.h || !loadCross() || (kind.startsWith('dig') && !DIG_SHEET.load())) return false;
  const f = cuts.get('frame'), l = cuts.get('lit'), p = PARTS.frame, q = PARTS.lit, k = r.w / 216; if (!f || !l) return false;
  g.drawImage(f, r.x + p[4] * k, r.y + p[5] * k, p[6] * k, p[7] * k);
  if (lit > 0) { const u = Math.min(1, lit), h = l.height * u; g.drawImage(l, 0, l.height - h, l.width, h, r.x + q[4] * k, r.y + (q[5] + q[7] * (1 - u)) * k, q[6] * k, q[7] * u * k); }
  return true;
}
/** the board as it hangs on its wall: nothing in it moves there, so it is laid together once, as big as it is seen, and stamped whole; again when he has played in it (`open`, till he is out), when a sheet
 *  it is drawn from has come in, or it is seen bigger. (A hundred little pictures shrunk to a quarter each frame, before: the draw check, 12-24) */
export interface OnWall { cv: HTMLCanvasElement; k: number; epoch: number; stale: boolean }
export function drawOnWall(g: G, had: OnWall | undefined, r: { x: number; y: number; w: number; h: number }, open: boolean, draw: (g: G, wide: number) => void): OnWall | undefined {
  const m = g.getTransform?.(), k = bakeStep(m ? Math.hypot(m.a, m.b) : 1);
  let b = had;
  if (b && open) b.stale = true;
  if (!b || (!open && (b.stale || b.k !== k || b.epoch !== sheetEpoch.n))) {
    const cv = b?.cv ?? document.createElement('canvas'), q = cv.getContext('2d'); if (!q) { g.save(); g.translate(r.x, r.y); draw(g, r.w); g.restore(); return had; }
    cv.width = Math.ceil(r.w * k); cv.height = Math.ceil(r.h * k); draw(q, cv.width);
    b = { cv, k, epoch: sheetEpoch.n, stale: open };
  }
  g.drawImage(b.cv, r.x, r.y, r.w, r.h); return b;
}
