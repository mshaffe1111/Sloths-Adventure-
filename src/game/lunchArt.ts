/** 6-10's small things drawn: the fruits that hang there and go on his spear, and THE BAR, which is his spear lying down (lunchCast.ts; ENG-W6BASKET). Each picture is baked once and stamped: no path or gradient in a frame */
import { drawFriend, wearFriends } from './friendsPaint.ts';
import { lunchIn, lunchPic, murky, under, UNDER, wearLunch, wetFeet } from './lunchPaint.ts';
import { type LunchPic } from './lunchPaintData.ts';
type G = CanvasRenderingContext2D;
export type Food = 'fig' | 'guava' | 'papaya' | 'jack';
/** half its width as it hangs (px); its picture's box */
export const FOOD: Record<Food, { r: number; w: number; h: number }> = { fig: { r: 17, w: 44, h: 52 }, guava: { r: 18, w: 46, h: 48 }, papaya: { r: 23, w: 56, h: 72 }, jack: { r: 44, w: 104, h: 128 } };
const INK = '#26262b', D = 3, baked = new Map<string, HTMLCanvasElement>();
/** the jackfruit is World 6's own painted one; the three small ones are ART-W6's (lunchPaint.ts) */
function jack(): HTMLCanvasElement | null {
  const had = baked.get('jack'); if (had) return had; if (typeof document === 'undefined') return null; const f = FOOD.jack, c = document.createElement('canvas'); c.width = f.w * D; c.height = f.h * D; const g = c.getContext('2d'); if (!g) return null; g.scale(D, D); if (!drawFriend(g, 'jackfruit', 0, f.w, f.h)) return null; baked.set('jack', c); return c;
}
/** its pictures, asked for as its rounds are made */
export const warmFood = (): void => { wearFriends(() => {}); wearLunch(() => {}); };
/** a fruit, its middle at (x, y); `vine`: it hangs from there. One that is gone leaves its stalk */
export function drawFood(c: G, what: Food, x: number, y: number, o: { vine?: number; /** and there it is tied (x) */ from?: number; hangs?: boolean; k?: number } = {}): void {
  const f = FOOD[what], k = o.k ?? 1, top = y - (f.h * k) / 2;
  if (o.vine !== undefined) { c.lineCap = 'round'; for (const [s, w] of [[INK, 6], ['#6c8f45', 3]] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(o.from ?? x, o.vine); c.lineTo(o.hangs ? x : o.from ?? x, o.hangs ? top + 6 : Math.min(top - 4, o.vine + 26)); c.stroke(); } }
  if (!o.hangs) return; if (what !== 'jack') { lunchPic(c, what, x, y, k); return; } const q = jack(); if (q) c.drawImage(q, x - (f.w * k) / 2, top, f.w * k, f.h * k);
}
/** THE BAR: his spear lying down, its point to the right, and on it what he has, the first at the point; what is wanted yet are small notches, a gap from course to course */
export function drawKebab(c: G, x: number, y: number, long: number, px: number, on: readonly Food[], needs: readonly number[]): void {
  const all = needs.reduce((a, b) => a + b, 0), x0 = x - long / 2, x1 = x + long / 2 - 26 * px, step = (x1 - x0 - 14 * px) / (all + 0.8 * (needs.length - 1)); c.save(); c.lineCap = 'round';
  for (const [s, w] of [[INK, 9], ['#b98a4e', 5.4]] as const) { c.strokeStyle = s; c.lineWidth = w * px; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  c.beginPath(); c.moveTo(x1 - 2 * px, y - 10 * px); c.lineTo(x1 + 26 * px, y); c.lineTo(x1 - 2 * px, y + 10 * px); c.lineTo(x1 + 5 * px, y); c.closePath(); c.fillStyle = '#dfe7ea'; c.strokeStyle = INK; c.lineWidth = 2 * px; c.lineJoin = 'round'; c.fill(); c.stroke();
  let n = 0; needs.forEach((q, i) => { for (let k = 0; k < q; k++, n++) { const at = x1 - 12 * px - step * (n + 0.5 + 0.8 * i); if (n < on.length) { const f = FOOD[on[n]], s = (26 * px) / f.h * (on[n] === 'papaya' ? 1.15 : on[n] === 'jack' ? 1.7 : 1); drawFood(c, on[n], at, y, { hangs: true, k: s }); } else { c.fillStyle = INK; c.beginPath(); c.arc(at, y, 2.6 * px, 0, 7); c.fill(); } } }); c.restore();
}
/** a long vine from where it is tied to what hangs on it */
export function drawVine(c: G, x0: number, y0: number, x1: number, y1: number, planks: ReadonlyArray<{ x0: number; x1: number; y: number }> = []): void {
  // (behind the planks: left out where one is before it)
  const cuts: number[] = [y0]; for (const p of [...planks].sort((a, b) => a.y - b.y)) { const x = x0 + ((x1 - x0) * (p.y + 16 - y0)) / (y1 - y0); if (p.y > y0 && p.y < y1 && x > p.x0 && x < p.x1) cuts.push(p.y + 2, Math.min(y1, p.y + 34)); } cuts.push(y1); c.lineCap = 'butt';
  for (const [s, w] of [[INK, 9], ['#6c8f45', 5]] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); for (let i = 0; i + 1 < cuts.length; i += 2) { const at = (y: number) => x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); c.moveTo(at(cuts[i]), cuts[i]); c.lineTo(at(cuts[i + 1]), cuts[i + 1]); } c.stroke(); }
}
export const CHAIR = 42;
/** his table on its raft, a white cloth, a plate, and one chair (he sits at x + 28: CHAIR). `front`: the table and the raft alone, before him as he sits */
export function drawTable(c: G, x: number, y: number, t: number, front: boolean): void {
  const b = y + 2 * Math.sin(t * 1.4); if (!front) lunchPic(c, 'chair', x + CHAIR, b - 149, 1.22); /* (its back stands over his ears as he sits: there is only the one) */
  lunchPic(c, 'table', x + 10, b - 46, 1); lunchPic(c, 'raft', x + 8, b - 5, 1); lunchPic(c, 'plate', x - 56, b - 47, 1);
}
/** and his two paws on his cloth, a fork in one and a knife in the other, over all that stands there */
export function drawFists(c: G, x: number, y: number, t: number): void { lunchPic(c, 'fists', x, y + 2 * Math.sin(t * 1.4) - 151, SITS); }
export type Look = 'up' | 'aims' | 'put' | 'glad';
/** the spear's line stands so far from the middle of his head (his units: his head is 200 wide) */
const LINE = 118;
/** his head in the gray is so wide for a `k` of 1, and at noon (px to his unit); and so far from the spear's line the middle of his head is, for a `k` of 1 */
const GRAY = 0.52, NOON = 0.57; export const BESIDE = LINE * GRAY, NOON_BESIDE = LINE * NOON;
const FACE = { up: 'head-up', aims: 'head-aim', put: 'head-put', glad: 'head-glad' } as const;
/** so far down (0..1) he lets go and sits; his size in his chair */
export const LANDS = 0.93; const SITS = 0.52;
/** he blinks now and then, but never as he aims */
const faceOf = (look: Look, t: number): LunchPic => (look === 'up' && t % 3.7 < 0.13 ? 'head-blink' : FACE[look]);
/** himself, out of the water so far: the rest of him through it, solid, down to his feet; a napkin round his neck, his arm up with the spear, its point `spear` px over the water. `kicks`: he hangs on it by both paws, and `spear` is where it goes into the fruit */
export function drawReaver(c: G, x: number, y: number, out: number, o: { t: number; faces: 1 | -1; spear: number; /** the spear is in his hand (0..1) */ armed: number; looks: Look; kicks: boolean; sits: number; /** so much bigger than he is drawn here */ k: number; /** his body is on this side of the spear */ side: 1 | -1; /** the fruit is off his spear, and his arms come down behind his head (0..1) */ lets: number; /** he sits, knife and fork */ sat: boolean }): void {
  if (!lunchIn()) return; const u = NOON * o.k, cy = y - out + 18 * o.k, face = faceOf(o.looks, o.t);
  if (o.kicks || o.sits > 0) {
    if (o.sat) { const h = y - 106; c.save(); c.beginPath(); c.rect(x - 130, y - 280, 260, 244); c.clip(); lunchPic(c, 'sit', x, h, SITS); c.restore(); lunchPic(c, 'napkin', x, h, SITS); lunchPic(c, face, x, h + 1.4 * Math.sin(o.t * 7), SITS); return; }
    // (he hangs by both paws, his feet kicking; what of him is under the water one sees through it; and as he comes down his feet go behind his table)
    const swing = 0.06 * Math.sin(o.t * 4.6) * (1 - o.sits), top = cy - 212 * u, legs = Math.sin(o.t * 9.2) > 0 ? 'hang-0' : 'hang-1', him = (from: number, to: number, wet: boolean) => {
      c.save(); c.beginPath(); c.rect(x - 260, from, 520, to - from); c.clip(); c.translate(x, top); c.rotate(swing); c.translate(-x, -top); if (wet) wetFeet(c, legs, x, cy, u); else { if (o.spear > 0) stuck(c, x, y - o.spear, cy - 146 * u, u); if (o.lets > 0) down(from, to); else { if (o.spear <= 0) shaftDown(c, x, cy - 146 * u - 50, cy - 146 * u, u); lunchPic(c, legs, x, cy, u); } } c.restore(); },
      /* (from behind his table up his arms go down behind his head, the spear in them, his elbows with them; the rest of him stays as it is) */
      down = (from: number, to: number) => { const p = cy + 84 * u, k = 1 - 0.6 * o.lets, hand = p - 230 * u * k; if (o.lets < 1) shaftDown(c, x, hand - 50 * (1 - o.lets), hand, u); c.save(); c.beginPath(); c.rect(x - 260, from, 520, p - from); c.clip(); c.translate(x, p); c.scale(1 - 0.2 * o.lets, k); c.translate(-x, -p); lunchPic(c, legs, x, cy, u); c.restore(); if (to > p) { c.save(); c.beginPath(); c.rect(x - 260, p, 520, to - p); c.clip(); lunchPic(c, legs, x, cy, u); c.restore(); } };
    /* (what of him is under the water goes behind his table as he comes down: it was gone from one picture to the next) */ const goes = Math.max(0, Math.min(1, (o.sits - 0.12) / 0.36)), was = c.globalAlpha; him(y - 900, y - 36 * goes, false); if (goes < 1) { c.globalAlpha = was * (1 - goes); him(y, y + 344, true); c.globalAlpha = was; }
    c.save(); c.translate(x, top); c.rotate(swing); c.translate(-x, -top); lunchPic(c, 'napkin', x, cy, u); lunchPic(c, face, x, cy, u); c.restore(); return;
  }
  const a = o.spear > 0 ? o.armed : 0, arm = a > 0.5 ? 'arm-up' : 'arm-low', low = under(arm), sway = 0.02 * Math.sin(o.t * 1.7);
  // (under the water: all of him but his head, green with it, once baked)
  c.save(); c.beginPath(); c.rect(x - 260 * u, y, 520 * u, 344); c.clip(); c.translate(x, cy); c.rotate(sway); c.scale(o.side, 1); if (low) c.drawImage(low, UNDER.x * u, UNDER.y * u, UNDER.w * u, UNDER.h * u); c.globalAlpha *= 0.72; lunchPic(c, face, 0, 0, u); c.restore();
  const was = c.globalAlpha; if (o.spear > 0) { c.globalAlpha = was * a; shaftDown(c, x - LINE * u * o.side, y - o.spear - 14, y, u, o.side); c.globalAlpha = was; }
  c.save(); c.beginPath(); c.rect(x - 260 * u, y - 900, 520 * u, 900); c.clip(); c.translate(x, cy); c.rotate(sway); c.scale(o.side, 1); lunchPic(c, 'body-noon', 0, 0, u); if (a < 1) { c.globalAlpha = was * (1 - a); lunchPic(c, 'arm-low', 0, 0, u); } if (a > 0) { c.globalAlpha = was * a; lunchPic(c, 'arm-up', 0, 0, u); } c.globalAlpha = was; lunchPic(c, 'napkin', 0, 0, u); lunchPic(c, face, 0, 0, u); c.restore();
}
/** it stands in the fruit whose lower edge is at y0: a dark place, and shaft from there to y1 */
function stuck(c: G, x: number, y0: number, y1: number, k: number): void { if (y1 <= y0) return; c.fillStyle = '#4d4517'; c.beginPath(); c.ellipse(x, y0, 11, 4.6, 0, 0, 7); c.fill(); shaftOnly(c, x, y0, y1, k); }
function shaftOnly(c: G, x: number, y0: number, y1: number, k: number): void { c.save(); c.beginPath(); c.rect(x - 14, y0, 28, y1 - y0); c.clip(); lunchPic(c, 'spear', x, y0 - 110 * k, k); c.restore(); }
/** his spear, its point at (x, y0), and as much shaft as there is to y1 */
export function shaftDown(c: G, x: number, y0: number, y1: number, k: number, side: 1 | -1 = 1): void {
  if (y1 <= y0) return; const long = 350 * k, more = 230 * k; c.save(); c.beginPath(); c.rect(x - 40 * k, y0 - 8, 80 * k, y1 - y0 + 8); c.clip();
  for (let n = Math.ceil(Math.max(0, y1 - y0 - long) / more); n >= 0; n--) { if (n > 0) { c.save(); c.beginPath(); c.rect(x - 40 * k, y0 + n * more + 100 * k, 80 * k, long); c.clip(); } lunchPic(c, 'spear', x, y0 + n * more, k, side); if (n > 0) c.restore(); }
  c.restore();
}
/** himself under the gray, so big (`k`), the spear's line at x, his head on the side `side` of it, all of him under it, down into the dark. `deep`: so far under the skin of it (px); `there`: how clearly one sees him (0.62: far down) */
export function drawHim(c: G, x: number, y: number, side: 1 | -1, there: number, o: { k: number; look: Look; arm: boolean; deep: number; t: number }): void {
  if (there <= 0 || !lunchIn()) return; const u = GRAY * o.k, was = c.globalAlpha, clear = Math.max(0, Math.min(1, (there - 0.62) / 0.38)), low = murky(); c.save(); c.translate(x + BESIDE * o.k * side, y + o.deep + 74 * u); c.rotate(0.022 * Math.sin(o.t * 1.7)); if (side < 0) c.scale(-1, 1);
  // (each piece dark first and clear over it: solid all the while, only the water before him thins)
  const both = (what: LunchPic, dy = 0) => { c.globalAlpha = was; if (clear < 1) lunchPic(c, what, 0, dy, u, 1, low); if (clear > 0) { c.globalAlpha = was * clear; lunchPic(c, what, 0, dy, u); } };
  both('body-gray'); both(o.arm ? 'arm-up' : 'arm-low'); both(faceOf(o.look, o.t), o.look === 'glad' ? 2.4 * Math.sin(o.t * 22) : 0); c.restore();
}
/** bubbles in a row, up the line where the spear will come (0..1) */
export function drawRow(c: G, x: number, y: number, u: number): void { c.strokeStyle = 'rgba(243, 248, 246, 0.95)'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const v = u * 1.5 - i * 0.12; if (v <= 0 || v > 1) continue; c.beginPath(); c.arc(x + (i % 2 ? 3 : -3), y + 120 * (1 - v), 4 + 3 * v, 0, 7); c.stroke(); } }
/** two ropes from a plank's ends up out of the picture */
export function drawRopes(c: G, x0: number, x1: number, y: number, top: number): void { for (const x of [x0 + 16, x1 - 16]) for (const [s, w] of [[INK, 6], ['#a98a5c', 3.2]] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y + 4); c.stroke(); } }
/** the old root his raft lies on, from the bed */
export function drawStump(c: G, x: number, y: number, bed: number): void { const k = (bed - y) / 350; lunchPic(c, 'root', x, y, k); }
/** the water thrown up as the spear or he himself comes out of it, `u` through (0..1): a crown of drops, white */
export function drawSplash(c: G, x: number, y: number, u: number): void { const was = c.globalAlpha; c.globalAlpha = was * (1 - u * u); c.fillStyle = '#f3f8f6'; c.strokeStyle = 'rgba(38, 38, 43, 0.55)'; c.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, h = (70 - 26 * Math.abs(a)) * 4 * u * (1 - u * 0.62), r = 7 - 4 * u; c.beginPath(); c.ellipse(x + a * (22 + 44 * u), y - h, r * 0.75, r * 1.25, a * 0.6, 0, 7); c.fill(); c.stroke(); } c.globalAlpha = was; }
/** the juice of the jackfruit as it thumps on to his plate, in front of his chest, `u` through (0..1): it bursts, stands a moment, and is gone in drops */
export function drawJuice(c: G, x: number, y: number, u: number): void {
  const was = c.globalAlpha, k = Math.min(1, 0.55 + u * 1.6), thin = Math.max(0, (u - 0.6) / 0.4); c.save(); c.translate(x, y); c.lineJoin = 'round'; c.globalAlpha = was * (1 - thin * thin);
  // (round lobes, long and short: with points it was a bang out of a comic, and no juice)
  const blob = (r: number) => { const at = (i: number) => { const a = (i / 18) * Math.PI * 2 - 1.6, q = r * k * (i % 2 ? 0.76 : 1.08 + 0.16 * Math.sin(i * 2.7)); return [Math.cos(a) * q * 78, Math.sin(a) * q * 46] as const; }; c.beginPath(); for (let i = 0; i < 18; i++) { const [x0, y0] = at(i), [x1, y1] = at(i + 1); if (!i) { const [xl, yl] = at(17); c.moveTo((xl + x0) / 2, (yl + y0) / 2); } c.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); } c.closePath(); };
  blob(1.12 - 0.45 * thin); c.fillStyle = '#eeb82f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); blob(0.7 - 0.3 * thin); c.fillStyle = '#f8d569'; c.fill();
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + (0.88 * i) / 8), q = 58 + 56 * u + 9 * Math.sin(i * 5.1), r = (5.5 - 2.5 * u) * (i % 3 ? 1 : 1.4); c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q * 0.8 + 34 * u * u, r * 0.8, r * 1.2, a + 1.57, 0, 7); c.fillStyle = '#f2c544'; c.fill(); c.lineWidth = 1.4; c.stroke(); } c.restore(); c.globalAlpha = was;
}
