/**
 * homeFlowersArt — 8-4 LANTERN RUN IN PAINT (homeFlowers.ts; pieces/homeFlowersPiece.ts; DIRECT-68). One sheet, src/assets/w8/home.webp, made by tools/art/w8/home84.py of pictures the game already
 * owned: World 5's moonflower open, shut and cold, the firefly tree's crown, World 8's great trunk, its gate, the jar and the moth. By code only what moves with him: the stalks, which bend, and the
 * light, which lies AROUND a petal and never on it. Every soft light is one picture made once: no gradient in a frame.
 */
import AT from '../assets/w8/home.json' with { type: 'json' };
import { canvasLost } from './canvasLost.ts';
import { glowPic } from './glow.ts';
import { PartSheet, type Part } from './partSheet.ts';

type G = CanvasRenderingContext2D;
export const HOME_ART = new PartSheet(new URL('../assets/w8/home.webp', import.meta.url).href, AT as unknown as Record<string, Part>, 'home84');

const baked = new Map<string, HTMLCanvasElement>();
/** a picture made once, and again only if the phone has let it go */
function bake(name: string, w: number, h: number, paint: (g: G) => void): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had && !canvasLost(had, name)) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), g = ((c.width = w), (c.height = h), c.getContext('2d'));
  if (!g) return null;
  paint(g); baked.set(name, c); return c;
}
/** a soft round light: `r` px to where it ends, `a` how strong */
export function soft(g: G, col: string, x: number, y: number, r: number, a: number): void {
  if (a <= 0.004 || typeof document === 'undefined') return;
  const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, a); g.drawImage(glowPic(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = was;
}
/** a hole in the dark: whole to a third of the way out, then thinner and thinner (the canvas is set to take away) */
export function hole(g: G, x: number, y: number, r: number, a: number): void {
  const c = bake('hole', 160, 160, (q) => { const l = q.createRadialGradient(80, 80, 28, 80, 80, 80); l.addColorStop(0, '#000'); l.addColorStop(1, 'rgba(0, 0, 0, 0)'); q.fillStyle = l; q.fillRect(0, 0, 160, 160); });
  if (c && a > 0) { g.globalAlpha = Math.min(1, a); g.drawImage(c, x - r, y - r, r * 2, r * 2); }
}
const LIP = { up: 4, h: 18, end: 30 } as const;
/** THE EDGE OF A LEDGE CATCHES THE LIGHT (the lead, 12-25: a leap may be hard, never blind): the moon along its top from end to end, brightest where it ends, and gone a hand's breadth down its bark */
export function lip(g: G, x: number, y: number, w: number, a: number, ends: readonly [boolean, boolean]): void {
  const side = (n: string, k: number) => bake(n, 60, 36, (q) => {
    const l = q.createLinearGradient(0, 0, 0, 36);
    for (const [u, v] of [[0, 0], [0.16, 0.05], [0.23, 1], [0.32, 0.72], [0.5, 0.26], [1, 0]]) l.addColorStop(u, `rgba(190, 210, 255, ${v * (k ? 1 : 0.62)})`);
    q.fillStyle = l; q.fillRect(0, 0, 60, 36);
    if (!k) return;
    // (an end is round, as the bough is: the light comes in from nothing over its last few px, and pales again to what the rest has)
    q.globalCompositeOperation = 'destination-in'; const e = q.createLinearGradient(0, 0, 60, 0); for (const [u, v] of [[0, 0], [0.1, 0.75], [0.25, 1], [1, 0.62]]) e.addColorStop(u, `rgba(0, 0, 0, ${v})`); q.fillStyle = e; q.fillRect(0, 0, 60, 36);
  });
  const mid = side('lip', 0), end = side('lipEnd', 1);
  if (!mid || !end) return;
  const e0 = ends[0] ? Math.min(LIP.end, w / 2) : 0, e1 = ends[1] ? Math.min(LIP.end, w / 2) : 0, y0 = y - LIP.up;
  g.globalAlpha = a;
  if (w - e0 - e1 > 0) g.drawImage(mid, x + e0, y0, w - e0 - e1, LIP.h);
  if (e0) g.drawImage(end, x, y0, e0, LIP.h);
  if (e1) { g.save(); g.translate(x + w, 0); g.scale(-1, 1); g.drawImage(end, 0, y0, e1, LIP.h); g.restore(); }
  g.globalAlpha = 1;
}
/** the bough he comes down to lights up, warm, from him to both sides and paler outward: its edge most, a breath of it over and under (never a box: all its ends are soft) */
export function warmGround(g: G, at: number, x0: number, x1: number, y: number, k: number): void {
  const c = bake('warm', 190, 86, (q) => {
    const l = q.createLinearGradient(0, 0, 0, 86); for (const [u, v] of [[0, 0], [0.3, 0.07], [0.5, 0.36], [0.535, 0.95], [0.58, 0.5], [0.72, 0.2], [1, 0]]) l.addColorStop(u, `rgba(255, 230, 160, ${v})`);
    q.fillStyle = l; q.fillRect(0, 0, 190, 86);
    q.globalCompositeOperation = 'destination-in'; const e = q.createLinearGradient(0, 0, 190, 0); for (const [u, v] of [[0, 1], [0.35, 0.8], [0.75, 0.22], [1, 0]]) e.addColorStop(u, `rgba(0, 0, 0, ${v})`); q.fillStyle = e; q.fillRect(0, 0, 190, 86);
  });
  if (!c) return;
  // (each side as long as the bough goes on, at the most its own length: a short side is the whole of it, narrower)
  g.globalAlpha = k;
  for (const [w, s] of [[x1 - at, 1], [at - x0, -1]] as const) if (w > 2) { g.save(); g.translate(at, 0); g.scale(s, 1); g.drawImage(c, 0, y - 46, Math.min(190, w + 14), 86); g.restore(); }
  g.globalAlpha = 1;
}

/** how big a head is, of its kind: a low one, a high one, and the tall old one nobody reaches */
export const BIG = { low: 1, high: 1.16, old: 1.32 } as const;
/** a stalk from its foot up over the road and down to its head: an ink line, its green, and the side the light is on; two leaves at its foot */
export function stalk(g: G, x: number, floor: number, tall: number, top: number, hx: number, hy: number, w: number, asleep: boolean): void {
  g.lineCap = 'round';
  for (const [c, q, o] of [['#1a2026', w + 3.5, 0], [asleep ? '#3a4548' : '#5f7a48', w, 0], [asleep ? '#4e5b62' : '#93ae6c', w * 0.32, -w * 0.2]] as const) {
    g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(x + 34 + o, floor); g.bezierCurveTo(x + 50 + o, floor - tall * 0.8, x + 46 + o, top, hx + o, hy); g.stroke();
  }
  const was = g.globalAlpha; if (asleep) g.globalAlpha = was * 0.45;
  HOME_ART.put(g, 'leaf', x + 38, floor - 20); g.save(); g.translate(x + 40, 0); g.scale(-1, 1); HOME_ART.put(g, 'leaf', 0, floor - 14, 0.86); g.restore(); g.globalAlpha = was;
}
/** a trunk up from its foot at (x, floor), `tall` high; its light side towards `side` */
export function trunk(g: G, x: number, floor: number, tall: number, side: 1 | -1, v: { y: number; h: number }): void {
  const foot = HOME_ART.parts.foot[7], wood = HOME_ART.parts.wood[7];
  g.save(); g.translate(x, 0); g.scale(-side, 1);
  for (let y = floor - foot + 3; y > floor - tall; y -= wood - 1) if (y > v.y - 10 && y - wood < v.y + v.h + 10) HOME_ART.put(g, 'wood', 0, y);
  HOME_ART.put(g, 'foot', 0, floor); g.restore();
}
