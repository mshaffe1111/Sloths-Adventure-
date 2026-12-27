/**
 * homeFlowersArt — 8-4 LANTERN RUN IN PAINT (homeFlowers.ts; pieces/homeFlowersPiece.ts; DIRECT-68). One sheet, src/assets/w8/home.webp, made by tools/art/w8/home84.py of pictures the game already
 * owned: World 5's moonflower open, shut and cold, the firefly tree's crown, World 8's great trunk, its gate, the jar and the moth. By code only what moves with him: the stalks, which bend, and the
 * light, which lies AROUND a petal and never on it. Every soft light is one picture made once: no gradient in a frame.
 */
import AT from '../assets/w8/home.json' with { type: 'json' };
import { canvasLost } from './canvasLost.ts';
import { WOOD } from './homeFlowers.ts';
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
export function stalk(g: G, x: number, floor: number, tall: number, top: number, hx: number, hy: number, w: number, asleep: boolean, /** it stands in the water: no leaves at its foot, but two rings round it */ wet = false): void {
  g.lineCap = 'round';
  for (const [c, q, o] of [['#1a2026', w + 3.5, 0], [asleep ? '#3a4548' : '#5f7a48', w, 0], [asleep ? '#4e5b62' : '#93ae6c', w * 0.32, -w * 0.2]] as const) {
    g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(x + 34 + o, floor); g.bezierCurveTo(x + 50 + o, floor - tall * 0.8, x + 46 + o, top, hx + o, hy); g.stroke();
  }
  if (wet) { const on = g.globalAlpha; g.lineWidth = 2; g.strokeStyle = '#8fa8e0'; for (const [rx, a] of [[15, 0.5], [27, 0.25]] as const) { g.globalAlpha = on * a; g.beginPath(); g.ellipse(x + 34, floor - 2, rx, rx * 0.2, 0, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = on; return; }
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
/** a trunk he climbs, from `top` down to its foot: the same wood */
export function post(g: G, x: number, top: number, foot: number, v: { y: number; h: number }): void {
  const f = HOME_ART.parts.postFoot[7], w = HOME_ART.parts.post[7];
  for (let y = foot + 14 - f + 2; y > top; y -= w - 1) if (y > v.y - 10 && y - w < v.y + v.h + 10) HOME_ART.putDown(g, 'post', x, y, 1, Math.max(-w, top - y), 0);
  HOME_ART.put(g, 'postFoot', x, foot + 14);
}
/** A SLIM TREE under one of his landings, from its bough down to the water: the same wood, less than half as broad and deeper in the night than a trunk he climbs, so that nobody takes it for a way up */
export function slim(g: G, x: number, top: number, foot: number, v: { y: number; h: number }): void {
  const k = WOOD.slim / WOOD.climbed; g.save(); g.globalAlpha *= 0.72; g.translate(x, foot); g.scale(k, k); g.translate(-x, -foot);
  post(g, x, foot - (foot - top) / k, foot, { y: foot - (foot - v.y) / k, h: v.h / k }); g.restore();
}
/** GLINTS ON STILL WATER, far below in the dark: a few lens-thin lights, each its own breath, slower than the wood */
export function glints(g: G, v: { x: number; y: number; w: number; h: number }, t: number, a: number): void {
  const c = bake('glint', 120, 12, (q) => { q.save(); q.scale(10, 1); const l = q.createRadialGradient(6, 6, 0, 6, 6, 6); l.addColorStop(0, 'rgba(150, 185, 240, 0.95)'); l.addColorStop(0.5, 'rgba(120, 160, 225, 0.35)'); l.addColorStop(1, 'rgba(110, 150, 220, 0)'); q.fillStyle = l; q.fillRect(0, 0, 12, 12); q.restore(); });
  if (!c) return;
  for (let i = 0; i < 11; i++) {
    const deep = ((i * 7) % 11) / 10, par = 0.16 + 0.12 * deep, span = v.w + 260, x = ((((i * 173.3 - v.x * par) % span) + span) % span) - 130, w = (46 + ((i * 53) % 60)) * (0.8 + 0.5 * deep);
    g.globalAlpha = a * (0.13 + 0.13 * Math.max(0, Math.sin(t * 0.9 + i * 2.4))); g.drawImage(c, v.x + x, v.y + v.h * (0.76 + 0.2 * deep), w, 2.2 + 1.6 * deep);
    g.drawImage(c, v.x + x + w * 0.3, v.y + v.h * (0.76 + 0.2 * deep) + 7 + 4 * deep, w * 0.55, 1.6 + deep);
  }
  g.globalAlpha = 1;
}
/**
 * THE DARK LAID OVER THE PICTURE, the dearest thing in a frame of 8-4 (measured 12-25: half of it). It is a small picture stretched; but where no light falls it is one colour all over, and a colour is laid
 * for a fraction of what a stretched picture costs, and where only wide, gentle light falls the picture is stretched plainly, unsmoothed: its steps are too small to see. Round a small bright light and along a ledge they are not (a fine grid in the glow), so there it is
 * smoothed. So the screen is parted into squares: those a light touches get the picture, the others the colour, in whole device pixels, so that no seam shows between them.
 */
export class DarkSheet {
  private readonly boxes: number[] = [];
  private lit = new Uint8Array(0);
  clear(): void { this.boxes.length = 0; }
  /** a light in the sheet's own px: from (x0, y0) to (x1, y1); `steep`: it falls off so fast that it wants smoothing */
  add(x0: number, y0: number, x1: number, y1: number, steep = false): void { this.boxes.push(x0, y0, x1, y1, steep ? 2 : 1); }
  /** which squares of `cols` x `rows`, each `side` px, some light touches (a pixel of room round each): 1, and 2 where a steep one does */
  squares(cols: number, rows: number, side: number, ox = 0, oy = 0): Uint8Array {
    if (this.lit.length < cols * rows) this.lit = new Uint8Array(cols * rows); else this.lit.fill(0);
    for (let i = 0; i < this.boxes.length; i += 5) {
      const a = Math.max(0, Math.floor((this.boxes[i] - ox - 3) / side)), b = Math.min(cols - 1, Math.floor((this.boxes[i + 2] - ox + 3) / side)), c = Math.max(0, Math.floor((this.boxes[i + 1] - oy - 3) / side)), d = Math.min(rows - 1, Math.floor((this.boxes[i + 3] - oy + 3) / side));
      for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) { const q = y * cols + x; if (this.lit[q] < this.boxes[i + 4]) this.lit[q] = this.boxes[i + 4]; }
    }
    return this.lit;
  }
  /** the sheet `pic` (at `k` of its size) over the picture, its corner at (x0, y0) in the world; `dark`: its colour where no light is */
  lay(g: G, pic: HTMLCanvasElement, x0: number, y0: number, k: number, dark: string): void {
    const m = g.getTransform(), cw = g.canvas.width, ch = g.canvas.height;
    const whole = () => g.drawImage(pic, x0, y0, pic.width / k, pic.height / k);
    if (m.b || m.c || !m.a || m.a !== m.d) { whole(); return; }
    // (a square's side in device px, and the sheet's own px where the screen begins)
    const side = Math.max(24, Math.round(56 * m.a)), ox = -m.e / m.a - x0, oy = -m.f / m.a - y0, cols = Math.ceil(cw / side), rows = Math.ceil(ch / side), lit = this.squares(cols, rows, side / m.a, ox, oy);
    // (nearly all of it lit, up in the crown: then one whole piece is cheaper than many)
    let n = 0, steep = 0; for (let i = 0; i < cols * rows; i++) { if (lit[i]) n++; if (lit[i] === 2) steep++; }
    if (n > cols * rows * 0.68 && steep > n * 0.6) { whole(); return; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = dark;
    for (let y = 0; y < rows; y++) for (let x = 0, e = 0; x < cols; x = e) {
      const on = lit[y * cols + x]; for (e = x + 1; e < cols && lit[y * cols + e] === on; e++);
      const X = x * side, Y = y * side, w = Math.min(cw, e * side) - X, h = Math.min(ch, Y + side) - Y;
      if (!on) { g.fillRect(X, Y, w, h); continue; }
      g.imageSmoothingEnabled = on === 2;
      g.drawImage(pic, (X / m.a + ox) * k, (Y / m.a + oy) * k, (w / m.a) * k, (h / m.a) * k, X, Y, w, h);
    }
    g.restore();
  }
}
