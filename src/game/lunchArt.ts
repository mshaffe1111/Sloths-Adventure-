/** 6-10's small things drawn: the fruits that hang there and go on his spear, and THE BAR, which is his spear lying down (lunchCast.ts; ENG-W6BASKET). Each picture is baked once and stamped: no path or gradient in a frame */
import { drawFriend, wearFriends } from './friendsPaint.ts';
import { drawLurk } from './theVArt.ts';
type G = CanvasRenderingContext2D;
export type Food = 'fig' | 'guava' | 'papaya' | 'jack';
/** half its width as it hangs (px); its picture's box */
export const FOOD: Record<Food, { r: number; w: number; h: number }> = { fig: { r: 17, w: 44, h: 52 }, guava: { r: 18, w: 46, h: 48 }, papaya: { r: 23, w: 56, h: 72 }, jack: { r: 44, w: 104, h: 128 } };
const INK = '#26262b', D = 3, baked = new Map<string, HTMLCanvasElement>();
type Tone = { base: string; dark: string; light: string };
const TONE: Record<Food, Tone> = { fig: { base: '#7a4a94', dark: '#54306c', light: '#b48acb' }, guava: { base: '#e0626a', dark: '#b13f52', light: '#ffb2a8' }, papaya: { base: '#f0983c', dark: '#c96a28', light: '#ffd58a' }, jack: { base: '#b9b441', dark: '#7f8230', light: '#e2dd7c' } };
const shape = (g: G, what: Food, w: number, h: number) => {
  g.beginPath(); const x = w / 2, a = w / 2 - 4, y0 = 6, y1 = h - 4, m = y1 - a * (what === 'papaya' ? 1.25 : 1);
  if (what === 'guava') g.ellipse(x, h / 2 + 1, a, (y1 - y0) / 2, 0, 0, 7); else { g.moveTo(x, y0); g.bezierCurveTo(x + a * 0.5, y0 + 4, x + a, m - a * 0.55, x + a, m); g.bezierCurveTo(x + a, y1 - 2, x + a * 0.5, y1, x, y1); g.bezierCurveTo(x - a * 0.5, y1, x - a, y1 - 2, x - a, m); g.bezierCurveTo(x - a, m - a * 0.55, x - a * 0.5, y0 + 4, x, y0); }
};
function pic(what: Food): HTMLCanvasElement | null {
  const had = baked.get(what); if (had) return had; if (typeof document === 'undefined') return null; const f = FOOD[what], c = document.createElement('canvas'); c.width = f.w * D; c.height = f.h * D; const g = c.getContext('2d'); if (!g) return null; g.scale(D, D); const T = TONE[what]; if (what === 'jack' && drawFriend(g, 'jackfruit', 0, f.w, f.h)) { baked.set(what, c); return c; }
  shape(g, what, f.w, f.h); g.save(); g.clip(); g.fillStyle = T.base; g.fillRect(0, 0, f.w, f.h); g.fillStyle = T.dark; g.beginPath(); g.ellipse(f.w * 0.8, f.h * 0.72, f.w * 0.42, f.h * 0.5, 0.3, 0, 7); g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 0.75; g.fillStyle = T.light; g.beginPath(); g.ellipse(f.w * 0.32, f.h * 0.46, f.w * 0.09, f.h * 0.17, 0.35, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
  shape(g, what, f.w, f.h); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#5b7a3a'; g.beginPath(); g.ellipse(f.w / 2, 6, 7, 3.4, 0, 0, 7); g.fill(); g.lineWidth = 1.6; g.stroke(); baked.set(what, c); return c;
}
/** (the jackfruit is World 6's own painted one, once its sheet is in) */
export const warmFood = (): void => wearFriends(() => { baked.delete('jack'); });
/** a fruit, its middle at (x, y); `vine`: it hangs from there. One that is gone leaves its stalk */
export function drawFood(c: G, what: Food, x: number, y: number, o: { vine?: number; /** and there it is tied (x) */ from?: number; hangs?: boolean; k?: number } = {}): void {
  const f = FOOD[what], k = o.k ?? 1, top = y - (f.h * k) / 2;
  if (o.vine !== undefined) { c.lineCap = 'round'; for (const [s, w] of [[INK, 6], ['#6c8f45', 3]] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(o.from ?? x, o.vine); c.lineTo(o.hangs ? x : o.from ?? x, o.hangs ? top + 6 : Math.min(top - 4, o.vine + 26)); c.stroke(); } }
  if (!o.hangs) return; const q = pic(what); if (q) c.drawImage(q, x - (f.w * k) / 2, top, f.w * k, f.h * k);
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
/** STAND-IN (ART-W6 paints it): his table on its raft, a white cloth, a plate, and one chair. `front`: the table alone, before him as he sits */
export function drawTable(c: G, x: number, y: number, t: number, front: boolean): void {
  const b = y + 2 * Math.sin(t * 1.4); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6; const box = (a: number, u: number, w: number, h: number, f: string, r = 4) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, u, w, h, r); c.fill(); c.stroke(); };
  if (!front) { const q = x + 34; box(q - 40, b - 118, 9, 108, '#7a5233'); box(q + 31, b - 118, 9, 108, '#7a5233'); box(q - 40, b - 112, 80, 14, '#93663f'); box(q - 40, b - 84, 80, 11, '#93663f'); box(x - 122, b - 12, 236, 18, '#7a5233', 7); }
  box(x - 102, b - 40, 8, 32, '#7a5233'); box(x + 78, b - 40, 8, 32, '#7a5233'); c.fillStyle = '#fbf7ea'; c.beginPath(); c.moveTo(x - 114, b - 48); c.lineTo(x + 96, b - 48); c.lineTo(x + 96, b - 34); for (let i = 0; i < 10; i++) c.lineTo(x + 96 - 21 * (i + 0.5), b - (i % 2 ? 34 : 24)); c.lineTo(x - 114, b - 34); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e4ebee'; c.beginPath(); c.ellipse(x - 70, b - 49, 38, 7, 0, 0, 7); c.fill(); c.stroke();
}
/** STAND-IN (ART-W6 paints it): himself, out of the water so far: his painted face from under it (theVArt.ts) on a plain body, a napkin round his neck, his arm up with the spear, its point `spear` px over the water */
export function drawReaver(c: G, x: number, y: number, out: number, o: { t: number; faces: 1 | -1; spear: number; looks: Look; kicks: boolean; sits: number; sea: number; /** so much bigger than he is drawn here */ k: number; /** his body is on this side of the spear */ side: 1 | -1 }): void {
  // (and the rest of him, through the clear water: he stands in it to his chest)
  const u = Math.max(0, 1 - Math.max(0, out - 110) / 120) * (1 - o.sits); if (u > 0) { const b = body(), was = c.globalAlpha; c.globalAlpha = was * 0.8 * u; if (b) c.drawImage(b, x - 84 * o.k + 3 * Math.sin(o.t * 1.7), y - Math.min(0, (110 - out) * 0.4), 168 * o.k, 300 * o.k); c.globalAlpha = was; }
  c.save(); c.translate(x, y); c.scale(o.k, o.k); c.translate(-x, -y); out /= o.k; o = { ...o, spear: o.spear / o.k };
  const head = y - out, sway = o.kicks ? 7 * Math.sin(o.t * 9) : 0; c.beginPath(); c.rect(x - 220, y - 700, 440, 700 + (o.sits > 0.3 ? 0 : 2)); c.clip(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.spear > 0) { const sx = x - 34 * o.side, top = y - o.spear; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(sx, top + 20); c.lineTo(sx, Math.min(y + 20, head + 120)); c.stroke(); c.strokeStyle = '#a5713f'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#dfe7ea'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(sx, top - 14); c.lineTo(sx + 11, top + 22); c.lineTo(sx - 11, top + 22); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#4b4140'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 46, head + 34); c.bezierCurveTo(x - 66, head + 90, x - 62 + sway, head + 170, x - 34 + sway, head + 206); c.lineTo(x + 34 + sway, head + 206); c.bezierCurveTo(x + 62 + sway, head + 170, x + 66, head + 90, x + 46, head + 34); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#766762'; c.beginPath(); c.ellipse(x + sway * 0.6, head + 122, 28, 62, 0, 0, 7); c.fill();
  if (o.kicks) for (const s of [-1, 1]) { c.fillStyle = '#4b4140'; c.beginPath(); c.ellipse(x + s * 22 + sway, head + 214 + 8 * Math.sin(o.t * 11 + s), 13, 24, s * 0.25 * Math.sin(o.t * 11), 0, 7); c.fill(); c.stroke(); }
  if (o.spear > 0) { c.strokeStyle = INK; c.lineWidth = 23; c.beginPath(); c.moveTo(x - 38 * o.side, head + 58); c.quadraticCurveTo(x - 62 * o.side, head + 30, x - 34 * o.side, head - 14); c.stroke(); c.strokeStyle = '#4b4140'; c.lineWidth = 17; c.stroke(); }
  c.translate(x, 0); c.scale(1.25, 1.25); drawLurk(c, 27, (head - 30) / 1.25, -1, 1, 0, o.looks === 'glad' ? SHUT : OPEN, o.looks === 'put'); if (o.looks === 'aims') { c.save(); c.beginPath(); c.rect(-62, (head - 30) / 1.25 + 14, 62, 44); c.clip(); drawLurk(c, 27, (head - 30) / 1.25, -1, 1, 0, SHUT); c.restore(); } c.scale(0.8, 0.8); c.translate(-x, 0);
  c.fillStyle = '#fbf7ea'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 34, head + 52); c.quadraticCurveTo(x, head + 66, x + 34, head + 52); c.lineTo(x, head + 104); c.closePath(); c.fill(); c.stroke(); c.restore();
}

export type Look = 'up' | 'aims' | 'put' | 'glad';
const OPEN = 0, SHUT = 1.06; /** (theVArt.ts drawLurk blinks by its clock: here the face is chosen) */
let long: HTMLCanvasElement | null = null;
/** STAND-IN (ART-W6 paints it): his long body going down into the dark, once baked */
function body(): HTMLCanvasElement | null {
  if (long || typeof document === 'undefined') return long; const c = document.createElement('canvas'), w = 190, h = 300; c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); if (!g) return null; g.scale(2, 2);
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(50, 44, 46, 0.9)'); f.addColorStop(0.35, 'rgba(46, 43, 47, 0.8)'); f.addColorStop(0.95, 'rgba(48, 54, 60, 0)'); g.fillStyle = f; g.beginPath(); g.moveTo(66, 0); g.bezierCurveTo(8, 22, 14, 120, 52, 188); g.bezierCurveTo(78, 236, 74, 268, 40, 298); g.lineTo(84, 298); g.bezierCurveTo(128, 262, 122, 226, 140, 186); g.bezierCurveTo(176, 118, 182, 22, 124, 0); g.closePath(); g.fill();
  const b = g.createRadialGradient(95, 80, 8, 95, 80, 78); b.addColorStop(0, 'rgba(128, 112, 108, 0.42)'); b.addColorStop(1, 'rgba(128, 112, 108, 0)'); g.fillStyle = b; g.fillRect(17, 0, 156, 170); return (long = c);
}
/** himself under the gray, so big (`k`), the spear's line at x, his head on the side `side` of it: his painted face (theVArt.ts) and all of him under it. `deep`: so far under the skin of it (px) */
export function drawHim(c: G, x: number, y: number, side: 1 | -1, there: number, o: { k: number; look: Look; arm: boolean; deep: number; t: number }): void {
  if (there <= 0) return; const b = body(), k = o.k, was = c.globalAlpha, hx = 33 * side; c.save(); c.translate(x, y + o.deep); c.scale(k, k); c.globalAlpha = was * there; if (b) c.drawImage(b, hx - 80 + 2 * Math.sin(o.t * 1.7), 44, 160, 300); c.globalAlpha = was;
  const f = (n: number, top: number, sulks = false) => drawLurk(c, 0, 0, side, there, top, n, sulks);
  if (o.look === 'put' && o.arm) { f(OPEN, 9); /* (his arm with the spear beside him, whole; and on the rest of him the other face) */ c.save(); c.beginPath(); c.rect(side > 0 ? 17 : -97, 0, 80, 104); c.clip(); f(OPEN, 0, true); c.restore(); } else if (o.look === 'put') f(OPEN, 0, true); else if (o.look === 'glad') f(SHUT, 0); else if (o.arm) f(OPEN, 9); else f(OPEN, 0);
  // (one eye shut as he aims: that half of his face from the picture with both shut)
  if (o.look === 'aims' && !o.arm) { c.beginPath(); c.rect(hx + (side > 0 ? 0 : -60), 14, 60, 44); c.clip(); f(SHUT, 0); }
  c.restore();
}
/** bubbles in a row, up the line where the spear will come (0..1) */
export function drawRow(c: G, x: number, y: number, u: number): void { c.strokeStyle = 'rgba(243, 248, 246, 0.95)'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const v = u * 1.5 - i * 0.12; if (v <= 0 || v > 1) continue; c.beginPath(); c.arc(x + (i % 2 ? 3 : -3), y + 120 * (1 - v), 4 + 3 * v, 0, 7); c.stroke(); } }
/** two ropes from a plank's ends up out of the picture */
export function drawRopes(c: G, x0: number, x1: number, y: number, top: number): void { for (const x of [x0 + 16, x1 - 16]) for (const [s, w] of [[INK, 6], ['#a98a5c', 3.2]] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x, top); c.lineTo(x, y + 4); c.stroke(); } }
/** STAND-IN (ART-W6 paints it): the old root his raft lies on, from the bed */
export function drawStump(c: G, x: number, y: number, bed: number): void { c.fillStyle = '#3d5048'; c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 58, y); c.bezierCurveTo(x - 22, y + 60, x - 30, y + 220, x - 96, bed); c.lineTo(x + 100, bed); c.bezierCurveTo(x + 28, y + 220, x + 20, y + 60, x + 58, y); c.closePath(); c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
/** the water thrown up as the spear or he himself comes out of it, `u` through (0..1): a crown of drops, white */
export function drawSplash(c: G, x: number, y: number, u: number): void { const was = c.globalAlpha; c.globalAlpha = was * (1 - u * u); c.fillStyle = '#f3f8f6'; c.strokeStyle = 'rgba(38, 38, 43, 0.55)'; c.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, h = (70 - 26 * Math.abs(a)) * 4 * u * (1 - u * 0.62), r = 7 - 4 * u; c.beginPath(); c.ellipse(x + a * (22 + 44 * u), y - h, r * 0.75, r * 1.25, a * 0.6, 0, 7); c.fill(); c.stroke(); } c.globalAlpha = was; }
