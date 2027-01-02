/** The light over Pokey and Meeca, the same on the page's still and on their living clips (ART-W6: src/assets/front/worlds.json "heroes"), so nothing jumps when one takes over from the other. */
import W from '../assets/front/worlds.json';
type Three = number[];
export interface Air { wash: Three; fog: Three; glow: Three; o: number; sink: number }
/** the finished game's sunrise has its light painted into its own pieces: only its air is laid on */
const SUNRISE: Air = { wash: [1, 1, 1], fog: [0.9, 0.8, 0.64], glow: [1, 0.9, 0.66], o: 0.3, sink: 0 };
export const air = (world: number): Air => (world ? (W.worlds as Record<string, Air>)[world] : SUNRISE) ?? SUNRISE;
export const ink = (c: Three, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)).join()},${a})`;
const to = (a: Three, b: Three, t: number): Three => a.map((v, i) => v + (b[i] - v) * t);

let pad: HTMLCanvasElement | null = null;
/** draws one of the two on `g`, his feet at (x, y), `high` px tall: `put` draws him on a canvas of his own, where (0, 0) are his feet and a px is a px of `g` at the scale `D` */
export function lit(g: CanvasRenderingContext2D, world: number, x: number, y: number, high: number, D: number, put: (c: CanvasRenderingContext2D) => void): void {
  const w = Math.ceil(high * 1.5 * D), h = Math.ceil(high * 1.25 * D), fx = w / 2, fy = h - 4 * D, c = (pad ??= document.createElement('canvas')).getContext('2d')!;
  if (pad.width < w || pad.height < h) { pad.width = Math.max(pad.width, w); pad.height = Math.max(pad.height, h); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, pad.width, pad.height);
  c.setTransform(D, 0, 0, D, fx, fy); c.imageSmoothingQuality = 'high'; put(c);
  const H = W.heroes[world ? 'calm' : 'sunrise'], bw = high * 0.59, a = { x: -bw / 2, y: -high };
  // (along t = .72 x/w + .38 y/h over his box: warm from its near corner, cool on the far side)
  const nx = 0.72 / bw, ny = 0.38 / high, n2 = nx * nx + ny * ny, line = (t0: number, t1: number) => c.createLinearGradient(a.x + (nx / n2) * t0, a.y + (ny / n2) * t0, a.x + (nx / n2) * t1, a.y + (ny / n2) * t1);
  c.globalCompositeOperation = 'source-atop';
  const cool = line(0.45, 1), dark = to([0, 0, 0], H.cool, 0.35); cool.addColorStop(0, ink(dark, 0)); cool.addColorStop(1, ink(dark, (1 - H.cool[1]) * H.mul * 1.5)); c.fillStyle = cool; c.fillRect(-high, -high * 1.3, high * 2, high * 1.4);
  const warm = line(0, 0.42); warm.addColorStop(0, ink(H.warm, H.scr)); warm.addColorStop(1, ink(H.warm, 0)); c.fillStyle = warm; c.fillRect(-high, -high * 1.3, high * 2, high * 1.4);
  // (and a little of the world's own colour)
  const k = air(world).wash, d = 1 - Math.min(...k); if (d > 0.03) { c.fillStyle = ink(to([0, 0, 0], k, 0.5), d * 0.45); c.fillRect(-high, -high * 1.3, high * 2, high * 1.4); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pad, 0, 0, w, h, Math.round(x * D - fx), Math.round(y * D - fy), w, h); g.restore();
}
/** the dark under a pair of feet on the moss */
export function shadow(g: CanvasRenderingContext2D, x: number, y: number, wide: number) {
  g.save(); g.translate(x, y); g.scale(1, 0.2); const r = g.createRadialGradient(0, 0, 0, 0, 0, wide); r.addColorStop(0, 'rgba(25,14,4,.5)'); r.addColorStop(1, 'rgba(25,14,4,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, wide, 0, 7); g.fill(); g.restore();
}
