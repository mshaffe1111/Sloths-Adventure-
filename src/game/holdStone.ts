/**
 * holdStone — 7-9 "HOLD HANDS" in stone: the great sleeper's halls, his hands, the door that counts, and his brow (ART-W6; hold.webp; how it is made: reference/art/w7-hold/ on t-art-w6). hallArt.ts and
 * browArt.ts say where everything stands and what it does; here is only how it looks. Every function says whether it drew: false while the picture is not in, and their gray is drawn. Stamps out of small
 * canvases, each cut once at load. What the house is built of runs on into itself and is laid by the world's own measure, so nothing swims.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/hold.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
const URL_ = new URL('../assets/w7/hold.webp', import.meta.url).href, at = AT as unknown as Record<string, readonly number[]>;
export type HoldPart = keyof typeof AT;
const cuts = new Map<string, HTMLCanvasElement>();
let im: HTMLImageElement | null = null, there = false;
/** asked by every draw too: whatever let it go, it comes back */
export function loadHold(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, URL_, () => {
    for (const n of Object.keys(at)) { const p = at[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** a part, its own (0, 0) at x, y, so many times its size */
export function holdPut(g: G, n: HoldPart, x: number, y: number, kx = 1, ky = kx) { const c = cuts.get(n), p = at[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); }
/** the same, so far there (0..1) */
export function holdFade(g: G, n: HoldPart, a: number, x: number, y: number, kx = 1, ky = kx) { if (a <= 0.01) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, a); holdPut(g, n, x, y, kx, ky); g.globalAlpha = was; }
/** the same, looking the other way: what lies to its right lies to its left */
export function holdFlip(g: G, n: HoldPart, x: number, y: number) { g.save(); g.translate(x, y); g.scale(-1, 1); holdPut(g, n, 0, 0); g.restore(); }
/** a long part (its length `long` down from its (0, 0)) as a bone from p to q, `k` times as thick */
export function holdBone(g: G, n: HoldPart, long: number, p: readonly [number, number], q: readonly [number, number], k = 1) {
  const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); if (l < 1) return;
  g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(y, x) - Math.PI / 2); holdPut(g, n, 0, 0, k, l / long); g.restore();
}
/** what runs on into itself, over x0..x1, y0..y1, by the measure of its own picture */
export function holdLay(g: G, n: 'mass' | 'inside' | 'roof' | 'beam' | 'side' | 'postLong' | 'dark', x0: number, x1: number, y0: number, y1: number, ox = 0, oy = 0) {
  const c = cuts.get(n), p = at[n]; if (!c || x1 <= x0 || y1 <= y0) return;
  const W = p[6], H = p[7], sx = c.width / W, sy = c.height / H;
  for (let y = oy + Math.floor((y0 - oy) / H) * H; y < y1; y += H) for (let x = ox + Math.floor((x0 - ox) / W) * W; x < x1; x += W) {
    const a = Math.max(x0, x), b = Math.min(x1, x + W), u = Math.max(y0, y), v = Math.min(y1, y + H);
    if (b - a > 0.01 && v - u > 0.01) g.drawImage(c, (a - x) * sx, (u - y) * sy, (b - a) * sx, (v - u) * sy, a, u, b - a + (b < x1 ? 1 : 0), v - u + (v < y1 ? 1 : 0));
  }
}

/** a floor's stones from a to b, their walking line at y; `free`: the ends nobody built on (left, right). 44 deep */
export function holdFloor(g: G, a: number, b: number, y: number, free: readonly [boolean, boolean]) {
  const w = b - a;
  if (w < 46) { holdPut(g, 'post', a, y, w / 22, 1); return; }
  const l = free[0] ? 24 : 0, r = free[1] ? 24 : 0, c = cuts.get('beam'), p = at.beam;
  if (c) for (let x = a + l; x < b - r; x += 240) { const q = Math.min(240, b - r - x); g.drawImage(c, 0, 0, (q / 240) * c.width, c.height, x, y + p[5], q + (x + q < b - r ? 1 : 0), p[7]); }
  if (l) holdPut(g, 'beamL', a, y);
  if (r) holdPut(g, 'beamR', b, y);
}
/** a wall's stones where they end at a room; d: the side the ROOM is on (1: to the right of x) */
export function holdSide(g: G, x: number, d: 1 | -1, y0: number, y1: number) {
  const c = cuts.get('side'), p = at.side; if (!c || y1 <= y0) return;
  g.save(); g.translate(x, 0); g.scale(-d, 1);
  for (let y = Math.floor(y0 / 240) * 240; y < y1; y += 240) { const u = Math.max(y0, y), v = Math.min(y1, y + 240); g.drawImage(c, 0, (u - y) * 2, c.width, (v - u) * 2, p[4], u, p[6], v - u + (v < y1 ? 1 : 0)); }
  g.restore();
}
/** a hand that reaches to the right of (x, y): how far (0..1), how closed (0..1) */
export function holdHand(g: G, x: number, y: number, d: number, out: number, shut: number) {
  const k = 1 + 0.3 * Math.min(1, out * 1.2), l = 26 * (0.45 + 0.55 * out);
  g.save(); g.translate(x, y); g.scale(d * k, k);
  for (let i = 0; i < 4; i++) {
    const a = l * (1 - shut * 0.55), b = l * (1 - shut * 1.05);
    g.save(); g.translate(out * 30 + 4, -14 + i * 9.4); g.rotate((i - 1.5) * 0.13 * (1 - shut));
    holdPut(g, 'seg', 0, 0, a / 12, 1); g.translate(a, 0); g.rotate(shut * 2.4); holdPut(g, 'segTip', 0, 0, Math.max(0.5, Math.hypot(b - a, shut * 7) / 12), 1); g.restore();
  }
  holdPut(g, 'reach', out * 30 - 24, 0, 1, 1);
  g.restore();
}
/** THE DOOR THAT COUNTS: its middle x at the floor y; the four eyes, each so far open; where it looks (-1..1); its teeth so far up (0..1) */
const EYES = [[-20, -118, 1], [20, -118, 1], [-9.6, -143, 0.6], [9.6, -143, 0.6]] as const;
export function holdDoor(g: G, x: number, y: number, eyes: readonly number[], to: number, up: number, glow: number) {
  const t = cuts.get('tooth'), p = at.tooth;
  holdFade(g, 'doorLight', 0.45 + 0.55 * up, x, y);
  if (t) for (let i = 0; i < 4; i++) { const l = 97 - (i % 3 ? 0 : 7) - 82 * up; g.drawImage(t, 0, t.height * (1 - l / 101), t.width, (t.height * l) / 101, x - 17.6 + i * 11.7 + p[4], y - 98, p[6], l); }
  holdPut(g, 'door', x, y);
  for (const [i, [ex, ey, k]] of EYES.entries()) {
    const o = eyes[i];
    if (o < 0.12) { holdPut(g, 'doorLid', x + ex, y + ey, k); continue; }
    holdPut(g, 'doorEye', x + ex, y + ey, k, k * o); holdPut(g, 'doorPupil', x + ex + to * 5 * k, y + ey + 1.5 * k, k, k * o);
  }
  holdFade(g, 'doorGlow', glow, x, y);
}
/** what makes a great wall more than its stones, laid by the place itself: moss under a joint, a round stone with his sign. x0..x1, y0..y1 as in holdLay */
export function holdDress(g: G, x0: number, x1: number, y0: number, y1: number) {
  for (let i = Math.floor(y0 / 240) - 1; i * 240 < y1; i++) for (let k = Math.floor(x0 / 240) - 1; k * 240 < x1; k++) {
    const n = (((k * 73 + i * 151) % 11) + 11) % 11, x = k * 240, y = i * 240;
    if (n % 3 === 0) { const a = x + 40 + n * 17, b = y + (n === 3 ? 62 : 116); if (a > x0 + 28 && a < x1 - 28 && b > y0 + 8 && b < y1 - 36) holdPut(g, 'tuft', a, b, n === 6 ? -1 : 1, 1); }
    else if (n === 5) { const a = x + 134, b = y + 149; if (a > x0 + 60 && a < x1 - 60 && b > y0 + 36 && b < y1 - 36) holdPut(g, 'sign', a, b); }
  }
}
/** a great wall goes into the dark away from the room, whose side d it lies on (1: to the right of x) */
export function holdDim(g: G, x: number, d: 1 | -1, far: number, y0: number, y1: number) {
  if (far < 60 || y1 <= y0) return;
  const was = g.globalAlpha; g.save(); g.globalAlpha = was * 0.62; g.translate(x + d * 60, 0); g.scale(-d, 1);
  holdPut(g, 'fade', -420, y0, 420 / 160, (y1 - y0) / 8);
  if (far > 480) { g.fillStyle = '#090a0e'; g.fillRect(-far + 60, y0, far - 480 + 0.5, y1 - y0); }
  g.restore();
}
