/**
 * sleepArt: WHO WALKS IN THEIR SLEEP AND THE TREE THEY CLIMB, painted (sleepwalk.ts; pieces/sleepwalkPiece.ts asks here first and draws its gray while the picture is not in; ENG-W6HERD).
 * One picture, w8/sleepers.webp, all of it made of what the game had (reference/art/w8-sleepers/sleepers.py). What a frame draws is stamps: the long things (a bough of its own length, the
 * steps of one stair) are put together once, the first time they are asked for, and kept. Nothing here is a floor, and nothing here moves by itself.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Box, Ladder, SleepRow } from './sleepwalk.ts';
import AT from '../assets/w8/sleepers.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
export const SLEEPERS_URL = new URL('../assets/w8/sleepers.webp', import.meta.url).href;
/** in the picture x, y, w, h; its box from its own (0, 0), px of the world: x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
/** so far down under the ground the moon is gone (px) */ const DEEP = 260;
/** the rim of the trunk goes from the light into the shade over so long (px) */ const SOFT = 40;
/** px of a put-together picture for one of the world */ const SHARP = 2.5;
let im: HTMLImageElement | null = null, there = false;
const made = new Map<string, HTMLCanvasElement>();
/** asked by every draw too: whatever let it go, it comes back */
export function loadSleepers(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image()); trackAtlas(img, SLEEPERS_URL, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; made.clear(); }); return there;
}
const put = (c: G, n: string, x: number, y: number, k = 1) => { const p = PARTS[n]; c.drawImage(im!, p[0], p[1], p[2], p[3], x + p[4] * k, y + p[5] * k, p[6] * k, p[7] * k); };
const once = (key: string, w: number, h: number, f: (c: G) => void): HTMLCanvasElement => {
  let q = made.get(key); if (!q) { q = document.createElement('canvas'); q.width = Math.ceil(w * SHARP); q.height = Math.ceil(h * SHARP); const c = q.getContext('2d'); if (c) { c.scale(SHARP, SHARP); f(c); } made.set(key, q); } return q;
};
/** the same numbers for the same place, always */
const dice = (n: number) => { let a = Math.imul(n | 0, 2654435761) >>> 0; return () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296); };

/** the bark's own two ends, and what lies between them: it runs on by being turned round every other time, so nothing jumps (px of the world) */
const END = 27, THICK = 28.5, FEATHER = 26, /** a bough's picture: over its floor, and in all */ OVER = 17, HIGH = 62;
/** one whole bough of just this length, its floor at y: its own two ends, its leaves somewhere else than its neighbour's */
export function drawBough(c: G, q: Pick<Box, 'x0' | 'x1' | 'y'>) {
  const w = q.x1 - q.x0 + 6;
  const pic = once(`bough ${q.x0} ${q.x1} ${q.y}`, w, HIGH, (g) => {
    const r = dice(q.x0 * 3 + q.y * 7 + q.x1), p = PARTS.bark, k = p[2] / p[6], all = p[6], mid = all - 2 * END, end = Math.min(END, w / 3), join = Math.min(FEATHER, w / 3), bark = (from: number, to: number, x: number, on = g) => on.drawImage(im!, p[0] + from * k, p[1], (to - from) * k, p[3], x, OVER - 1, to - from, THICK);
    g.save(); if (r() < 0.5) { g.translate(w, 0); g.scale(-1, 1); }
    let x = Math.min(END + mid, w); bark(0, x, 0); for (let back = true; x < w - end; back = !back) { const n = Math.min(mid, w - x); if (back) { g.save(); g.translate(x, 0); g.scale(-1, 1); bark(END + mid - n, END + mid, -n); g.restore(); } else bark(END, END + n, x - 0.3); x += n; }
    // (its other end over it, running out into the bark)
    const tail = document.createElement('canvas'); tail.width = Math.ceil((join + end) * SHARP); tail.height = Math.ceil(HIGH * SHARP); const t = tail.getContext('2d'); g.clearRect(w - end / 2, 0, end, HIGH);
    if (t) { t.scale(SHARP, SHARP); bark(all - end - join, all, 0, t); t.globalCompositeOperation = 'destination-out'; const f = t.createLinearGradient(0, 0, join, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); t.fillStyle = f; t.fillRect(0, 0, join, HIGH); g.drawImage(tail, w - end - join, 0, join + end, HIGH); }
    const n = 2 * Math.max(1, Math.round(w / 100)); for (let i = 0; i < n; i++) { const l = Math.floor(r() * 5); g.save(); g.translate(8 + ((i + 0.15 + r() * 0.7) / n) * (w - 16), OVER + (l < 3 ? 0.5 : THICK - 2.5)); if (r() < 0.5) g.scale(-1, 1); put(g, `leaf${l}`, 0, 0); g.restore(); }
    g.restore();
  });
  c.drawImage(pic, q.x0 - 3, q.y - OVER, w, HIGH);
}
/** where a foot goes on a stair, from the bottom up (the gray has its pegs there too) */
export const stepsOf = (l: Pick<Ladder, 'x' | 'x1' | 'y0' | 'y1'>): Array<{ x: number; y: number }> => { const out: Array<{ x: number; y: number }> = []; for (let y = l.y0 - 14; y > l.y1 + 4; y -= 16) out.push({ x: l.x + ((l.x1 ?? l.x) - l.x) * ((l.y0 - y) / (l.y0 - l.y1)) + (Math.round((l.y0 - y) / 16) % 2 ? 6 : -6), y }); return out; };
/** how near him or one of them a step shines (px) */ const NEAR = 150;
/** one stair: shelves of fungus out of the bark, three kinds of them, no two alike beside one another, each just where a foot goes */
function drawStair(c: G, l: Ladder, who: ReadonlyArray<{ x: number; y: number }>) {
  const x0 = Math.min(l.x, l.x1 ?? l.x) - 26, w = Math.abs((l.x1 ?? l.x) - l.x) + 52, y0 = l.y1 - 8, h = l.y0 - l.y1 + 16;
  c.drawImage(once(`stair ${l.x} ${l.x1 ?? 0} ${l.y0}`, w, h, (g) => { const r = dice(l.x * 5 + l.y0 + (l.x1 ?? 0)); let last = -1, i = 0; for (const s of stepsOf(l)) { let n = Math.floor(r() * 3); if (n === last || (n === 2 && r() < 0.4)) n = last === 0 ? 1 : 0; last = n; g.save(); g.translate(s.x - x0, s.y - y0); if (r() < 0.5) g.scale(-1, 1); put(g, `step${n}`, 0, -2, i++ % 2 ? 0.66 : 0.98); g.restore(); }
    // (they sink into the bark: the loudest thing in the tree is who climbs it)
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38,54,112,.66)'; g.fillRect(0, 0, w, h); }), x0, y0, w, h);
  // (and only near him, or near one of them, their upper edge shines)
  for (const [k, s] of stepsOf(l).entries()) { let near = 1; for (const q of who) near = Math.min(near, Math.hypot(q.x - s.x, (q.y - 20 - s.y) * 0.9) / NEAR); if (near >= 1) continue; c.globalAlpha = Math.min(1, (1 - near) * 1.6) * 0.85; c.fillStyle = '#ffdf9e'; const b = k % 2 ? 7.5 : 11; c.beginPath(); c.ellipse(s.x, s.y - 0.6, b, 1.5, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
}
/** the trunk, behind the ground and everything on it: up out of the picture; its rims run on from top to foot, in the light where they are walls, in the shade where he can go in and out */
export function drawTrunk(c: G, row: SleepRow, v: { x: number; y: number; w: number; h: number }) {
  const T = row.tree; if (!T || T.x0 - 14 > v.x + v.w || T.x1 + 14 < v.x) return;
  const w = T.x1 - T.x0 - 12, p = PARTS.trunk, h = (w * p[3]) / p[2]; for (let k = Math.floor(v.y / h); k * h < v.y + v.h; k++) { c.save(); c.translate(T.x0 + 6, (k & 1 ? k + 1 : k) * h); c.scale(1, k & 1 ? -1 : 1); c.drawImage(im!, p[0], p[1] + 0.5, p[2], p[3] - 1, 0, -0.4, w, h + 0.8); c.restore(); }
  // (its dark sides are in its picture: laid over it they were one more whole screen of paint a frame)
  const high = PARTS.riml1[7], strip = (n: string, x: number, a: number, b: number, on = c) => { const q = PARTS[n]; for (let k = Math.floor(a / high); k * high < b; k++) { const y0 = Math.max(a, k * high), y1 = Math.min(b, (k + 1) * high), up = k & 1 ? (k + 1) * high - y1 : y0 - k * high, s = q[3] / high; if (y1 - y0 < 0.5) continue; on.save(); if (k & 1) { on.translate(0, y0 + y1); on.scale(1, -1); } on.drawImage(im!, q[0], q[1] + up * s, q[2], (y1 - y0) * s, x, y0 - 0.3, q[6], y1 - y0 + 0.6); on.restore(); } };
  for (const side of ['l', 'r'] as const) {
    const x = side === 'l' ? T.x0 - 12 : T.x1 - 26, at = side === 'l' ? T.x0 + 12 : T.x1 - 12, walls = row.boxes.filter((b) => b.bottom - b.y > b.x1 - b.x0 && b.x1 - b.x0 < 60 && Math.abs((b.x0 + b.x1) / 2 - at) < 6); strip(`rim${side}0`, x, v.y, v.y + v.h);
    for (const b of walls) { const top = b.y < row.nest.y - 100 ? v.y : b.y, low = b.bottom; if (top >= v.y + v.h || low <= v.y) continue; const soft = b.y === top ? SOFT : 0; strip(`rim${side}1`, x, Math.max(v.y, top + soft), Math.min(v.y + v.h, low - SOFT));
      // (from the light into the shade, no hard edge: each such end is painted once)
      const w1 = PARTS.riml1[6], end = (y: number, up: boolean) => { if (y < v.y + v.h && y + SOFT > v.y) c.drawImage(once(`rim ${side} ${T.x0} ${y}`, w1, SOFT, (g) => { g.save(); g.translate(0, -y); strip(`rim${side}1`, 0, y, y + SOFT, g); g.restore(); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, up ? SOFT : 0, 0, up ? 0 : SOFT); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, w1, SOFT); }), x, y, w1, SOFT); }; end(low - SOFT, false); if (soft) end(top, true); }
  }
  // (and under the ground, between its banks, no moon comes)
  let foot = Infinity; for (const b of row.boxes) if (b.bottom - b.y > 200 && b.x1 - b.x0 > 100 && b.x1 > T.x0 && b.x0 < T.x1) foot = Math.min(foot, b.y);
  const below = v.y + v.h - foot; if (below > 0 && foot < Infinity) { c.drawImage(once('under', 4, DEEP, (g) => { const f = g.createLinearGradient(0, 0, 0, DEEP); f.addColorStop(0, 'rgba(8,14,40,0)'); f.addColorStop(0.25, 'rgba(8,14,40,.55)'); f.addColorStop(1, 'rgba(8,14,40,.94)'); g.fillStyle = f; g.fillRect(0, 0, 4, DEEP); }), T.x0 - 14, foot, T.x1 - T.x0 + 28, DEEP); if (below > DEEP) { c.fillStyle = 'rgba(8,14,40,.94)'; c.fillRect(T.x0 - 14, foot + DEEP, T.x1 - T.x0 + 28, below - DEEP); } }
}
const seen = (v: { x: number; y: number; w: number; h: number }, x0: number, x1: number, y0: number, y1: number) => x1 > v.x && x0 < v.x + v.w && y1 > v.y && y0 < v.y + v.h;
/** what is in the tree and on the ground: boughs, stairs, doors, the nest. `row`: the tree's, `boxes`: every floor of the stage */
export function drawTree(c: G, row: SleepRow, v: { x: number; y: number; w: number; h: number }, /** him and them */ who: ReadonlyArray<{ x: number; y: number }> = []) {
  for (const d of row.dens) if (row.tree && !row.meets?.includes(d.y) && seen(v, d.x - 40, d.x + 40, d.y - 100, d.y)) put(c, 'knot', Math.max(row.tree.x0 + 46, d.x), d.y - 1);
  for (const b of row.boxes) if (b.bottom - b.y === 24 && b.x1 - b.x0 > 62 && seen(v, b.x0 - 4, b.x1 + 4, b.y - 20, b.y + 46)) drawBough(c, b);
  for (const l of row.ladders ?? []) if (seen(v, Math.min(l.x, l.x1 ?? l.x) - 26, Math.max(l.x, l.x1 ?? l.x) + 26, l.y1 - 8, l.y0 + 8)) drawStair(c, l, who);
}
/** a whole tree with its foot at (x, y), the left side of its bark at x: up out of the picture, the upper half of its picture turned over again and again */
export function drawTall(c: G, x: number, y: number, v: { x: number; y: number; w: number; h: number }) {
  const p = PARTS.tree, w = p[6], h = p[7], mid = x + w * 0.36; if (mid + w / 2 < v.x || mid - w / 2 > v.x + v.w) return;
  // (over its flare it is of one width: so much of it runs on)
  const run = 0.5, rh = h * run; for (let k = 0, top = y - h; top > v.y; k++) { c.save(); c.translate(mid - w / 2, k & 1 ? top - rh : top); c.scale(1, k & 1 ? 1 : -1); c.drawImage(im!, p[0], p[1], p[2], p[3] * run, 0, -0.4, w, rh + 0.8); c.restore(); top -= rh; }
  put(c, 'tree', mid, y);
}
export const drawNest = (c: G, x: number, y: number) => put(c, 'nest', x, y + 8);
/** the nest's front rim, over who lies in it */
export function drawNestFront(c: G, x: number, y: number) { const p = PARTS.nest, x0 = x + p[4], y0 = y + 8 + p[5], w = p[6], h = p[7]; c.save(); c.beginPath(); c.moveTo(x0, y0 + h * 0.3); c.quadraticCurveTo(x0 + w * 0.16, y0 + h * 0.6, x0 + w * 0.5, y0 + h * 0.62); c.quadraticCurveTo(x0 + w * 0.84, y0 + h * 0.6, x0 + w, y0 + h * 0.3); c.lineTo(x0 + w, y0 + h); c.lineTo(x0, y0 + h); c.clip(); put(c, 'nest', x, y + 8); c.restore(); }
/** number `k` in the bed, its face's middle from the nest's own (0, 0): four in front, three behind them, and the small one always in front */
export const bedOf = (k: number): { x: number; y: number } => (k < 4 ? { x: -37 + k * 24.5, y: -27 } : { x: -25 + (k - 4) * 25, y: -46 });
/** 'stump' | 'post' | 'float' | 'bush' | 'knot': a thing of the ground, its foot's middle at (x, y) */
export const drawThing = (c: G, n: 'stump' | 'post' | 'float' | 'bush' | 'knot', x: number, y: number, k = 1) => put(c, n, x, y, k);
/** the pond at night: deep, a line of moonlight where the air begins */
export function drawPond(c: G, x0: number, x1: number, y: number, t: number) {
  // (behind the banks: it runs in under them on both sides)
  const a = x0 - 60, w = x1 - x0 + 120, deep = once('pond', 4, 460, (g) => { const f = g.createLinearGradient(0, 0, 0, 460); f.addColorStop(0, '#2a6d9e'); f.addColorStop(0.08, '#1b5484'); f.addColorStop(0.35, '#133c66'); f.addColorStop(1, '#0b2346'); g.fillStyle = f; g.fillRect(0, 0, 4, 460); });
  c.drawImage(deep, a, y, w, 460); c.fillStyle = 'rgba(206,230,255,.8)'; c.fillRect(a, y - 1, w, 2.5);
  for (let k = 0; k < 4; k++) { const n = 16 + 9 * (k % 3), x = x0 + 6 + ((k * 37 + t * (k % 2 ? 5 : -5) + 1e4) % Math.max(1, x1 - x0 - n - 12)); c.fillStyle = 'rgba(176,216,250,.3)'; c.fillRect(x, y + 8 + k * 8, n, 1.8); }
}
export type Pose = /** a walking step, and the other */ 'a' | 'b' | /** up a stair */ 'c' | /** sitting down */ 's';
/** number `i` of the seven (2: the smallest, in the striped cap, on all fours: it has one step, and sits as it stands), its foot at (x, y), looking to `dir`; on a stair its middle at (x, y) */
export function drawSleeper(c: G, i: number, pose: Pose, x: number, y: number, dir: number, k = 1) { const n = i % 7, name = `${n}${n === 2 && pose !== 'c' ? 'a' : pose}`; c.save(); c.translate(x, y); c.scale(dir < 0 ? -k : k, k); put(c, name, 0, 0); c.restore(); }
/** only its head and shoulders, the middle of its face at (x, y): over the rim of the nest, in a door */
export function drawFace(c: G, i: number, x: number, y: number, dir: number) {
  const n = i % 7, p = PARTS[`${n}${n === 2 ? 'a' : 's'}`], part = n === 2 ? 1 : 0.62, k = n === 2 ? 0.8 : 0.86; c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1); c.drawImage(im!, p[0], p[1], p[2], p[3] * part, p[4] * k, -13 - (n === 2 ? 4 : p[7] * 0.16), p[6] * k, p[7] * part * k); c.restore();
}
/** Dot on her feet, asleep, foot at (x, y) (in the picture she looks to the left) */
export function drawDotAsleep(c: G, x: number, y: number, dir: number) { c.save(); c.translate(x, y); if (dir > 0) c.scale(-1, 1); put(c, 'dot', 0, 0); c.restore(); }

export type HamFace = 'look' | /** nobody is on him */ 'soft' | 'oh' | 'gasp' | 'smile';
/** POKEY AS THE HAMMOCK, belly up over a gap from `x0` to `x1` whose edges are at `y`: his body in slices along his belly's own line, so that it bends and gives as he does. One foot over the edge, one
 *  under it, a paw over the other edge. `u` 0..1: how far he is stretched; `full` 0..1: his cheeks; `tilt`: his head */
export function drawHammock(c: G, x0: number, x1: number, y: number, line: (x: number) => number, u: number, face: HamFace, full = 0, tilt = 0) {
  const mid = (x0 + x1) / 2, at = (x: number) => mid + (x - mid) * (0.35 + 0.65 * u), a = at(x0 - 8), b = at(x1 - 31), B = PARTS.ham, N = 26, w = (b - a) / N, hx = at(x1 - 27), hy = line(hx) + 19, px = at(x1 + 9);
  const arm = (dy: number, k: number) => { const P = PARTS.hama, sx = hx - 4, sy = hy + 2 + dy, ex = px, ey = y + 2 + dy * 0.4; c.save(); c.translate(sx, sy); c.rotate(Math.atan2(ey - sy, ex - sx)); c.drawImage(im!, P[0], P[1], P[2], P[3], 0, -P[7] * k * 0.55, Math.hypot(ex - sx, ey - sy), P[7] * k); c.restore(); };
  arm(8, 1.05);
  // (each slice leans as the line does there, so that its edge meets the next one's: no steps along his back)
  const top = (x: number) => line(Math.max(x0, x)) - 1 - 11 * Math.max(0, 1 - (x - a) / 24) ** 1.5;
  for (let i = 0; i < N; i++) { const x = a + i * w, y0 = top(x), lean = (top(x + w) - y0) / w; c.save(); c.transform(1, lean, 0, 1, x, y0); c.drawImage(im!, B[0] + (B[2] * i) / N, B[1], B[2] / N, B[3], 0, 0, w + (i < N - 1 ? 0.6 : 0), B[7] * 0.94); c.restore(); }
  arm(0, 1.15);
  c.save(); c.translate(hx, hy); c.rotate(0.14 + tilt); put(c, `ham${face}`, 0, 0);
  if (full > 0) { c.globalAlpha = 0.75; c.fillStyle = '#e58f7c'; for (const [x, r] of [[-13, 4.2], [7, 4.8]]) { c.beginPath(); c.ellipse(x, 7, r * (0.7 + 0.5 * full), r * (0.6 + 0.4 * full), 0, 0, 7); c.fill(); } }
  c.restore();
}
/** curled up asleep, looking `dir`, his underside at (x, y); `k`: how high (he breathes) */
export function drawCurled(c: G, x: number, y: number, dir: 1 | -1, k = 1) { c.save(); c.translate(x, y); c.scale(dir, k); put(c, 'curl', 0, 0); c.restore(); }
/** his great yawn, `n` 0..4, his feet at (x, y) */
export const drawYawn = (c: G, x: number, y: number, n: number) => put(c, `yawn${n}`, x, y);
let veil: HTMLCanvasElement | null = null;
/** him, pale and seen through, as the moon would paint him there: what `draw` paints in this box of the world, turned to moonlight. As light before the dark wood as before the trunk */
export function drawPale(c: G, x: number, y: number, w: number, h: number, a: number, draw: (g: G) => void) {
  const q = (veil ??= document.createElement('canvas')), W = Math.ceil(w * SHARP), H = Math.ceil(h * SHARP); if (q.width !== W || q.height !== H) { q.width = W; q.height = H; }
  const g = q.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(SHARP, 0, 0, SHARP, -x * SHARP, -y * SHARP); g.save(); draw(g); g.restore();
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(204,222,255,.5)'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over'; c.save(); c.globalAlpha = a; c.drawImage(q, x, y, W / SHARP, H / SHARP); c.restore();
}
