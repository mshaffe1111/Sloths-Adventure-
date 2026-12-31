/** 6-10's small things drawn: the fruits that hang there and go on his spear, and THE BAR, which is his spear lying down (lunchCast.ts; ENG-W6BASKET). Each picture is baked once and stamped: no path or gradient in a frame */
type G = CanvasRenderingContext2D;
export type Food = 'fig' | 'guava' | 'papaya' | 'jack';
/** half its width as it hangs (px); its picture's box */
export const FOOD: Record<Food, { r: number; w: number; h: number }> = { fig: { r: 17, w: 44, h: 52 }, guava: { r: 18, w: 46, h: 48 }, papaya: { r: 23, w: 56, h: 72 }, jack: { r: 60, w: 140, h: 170 } };
const INK = '#26262b', D = 3, baked = new Map<string, HTMLCanvasElement>();
type Tone = { base: string; dark: string; light: string };
const TONE: Record<Food, Tone> = { fig: { base: '#7a4a94', dark: '#54306c', light: '#b48acb' }, guava: { base: '#e0626a', dark: '#b13f52', light: '#ffb2a8' }, papaya: { base: '#f0983c', dark: '#c96a28', light: '#ffd58a' }, jack: { base: '#b9b441', dark: '#7f8230', light: '#e2dd7c' } };
const shape = (g: G, what: Food, w: number, h: number) => {
  g.beginPath(); const x = w / 2, a = w / 2 - 4, y0 = 6, y1 = h - 4, m = y1 - a * (what === 'papaya' ? 1.25 : 1);
  if (what === 'guava') g.ellipse(x, h / 2 + 1, a, (y1 - y0) / 2, 0, 0, 7); else { g.moveTo(x, y0); g.bezierCurveTo(x + a * 0.5, y0 + 4, x + a, m - a * 0.55, x + a, m); g.bezierCurveTo(x + a, y1 - 2, x + a * 0.5, y1, x, y1); g.bezierCurveTo(x - a * 0.5, y1, x - a, y1 - 2, x - a, m); g.bezierCurveTo(x - a, m - a * 0.55, x - a * 0.5, y0 + 4, x, y0); }
};
function pic(what: Food): HTMLCanvasElement | null {
  const had = baked.get(what); if (had) return had; if (typeof document === 'undefined') return null; const f = FOOD[what], c = document.createElement('canvas'); c.width = f.w * D; c.height = f.h * D; const g = c.getContext('2d'); if (!g) return null; g.scale(D, D); const T = TONE[what];
  shape(g, what, f.w, f.h); g.save(); g.clip(); g.fillStyle = T.base; g.fillRect(0, 0, f.w, f.h); g.fillStyle = T.dark; g.beginPath(); g.ellipse(f.w * 0.8, f.h * 0.72, f.w * 0.42, f.h * 0.5, 0.3, 0, 7); g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 0.75; g.fillStyle = T.light; g.beginPath(); g.ellipse(f.w * 0.32, f.h * 0.46, f.w * 0.09, f.h * 0.17, 0.35, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
  shape(g, what, f.w, f.h); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#5b7a3a'; g.beginPath(); g.ellipse(f.w / 2, 6, 7, 3.4, 0, 0, 7); g.fill(); g.lineWidth = 1.6; g.stroke(); baked.set(what, c); return c;
}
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
  let n = 0; needs.forEach((q, i) => { for (let k = 0; k < q; k++, n++) { const at = x1 - 12 * px - step * (n + 0.5 + 0.8 * i); if (n < on.length) { const f = FOOD[on[n]], s = (26 * px) / f.h * (on[n] === 'papaya' ? 1.15 : 1); drawFood(c, on[n], at, y, { hangs: true, k: s }); } else { c.fillStyle = INK; c.beginPath(); c.arc(at, y, 2.6 * px, 0, 7); c.fill(); } } }); c.restore();
}
