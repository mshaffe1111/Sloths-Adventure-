/**
 * greatStoneBirdArt: World 7's GREAT stone bird, the big sister of the small one (stoneBirdArt.ts): the same stone, moss, ochre beak and feet. Drawn by code (ART-W6 for 7-2's end).
 * From the front she sleeps on the gate and wakes; a little from the side she flies, each wing in two parts (arm and hand), so she beats them, glides on them, and half shuts them in a dive.
 *
 * Units: the game's pixels. (0, 0) is the middle of the bar's top, y down; he hangs under the bar. Every part is baked once at twice its size: a frame is 16 to 19 drawImage calls.
 * Pictures only: her way, his grip and the breath are the engine's (greatBird.ts).
 * (stoneFacesArt.ts draws 7-2's stones and noses with the same stone, moss and cracks.)
 */
import { canvasLost } from './canvasLost.ts';
/** what the picture needs of the engine's BirdUp */
export interface GreatBirdPose { /** 0 asleep .. 1 awake */ open: number; /** 0 folded .. 1 spread; between them in the air: half shut, a dive */ wings: number; /** how hard she beats (0..1), 0 gliding */ beat: number; /** how she leans (rad) */ lean: number; phase: 'asleep' | 'leap' | 'breath' | 'fly' | 'top' }

type C = CanvasRenderingContext2D;
export const INK = '#17191a', BASE = '#969a92', DARK = '#5f6563', DEEP = '#444a4a', LIGHT = '#c6c9bd', WING = '#a1a59b', OCHRE = '#c0964c', OCHRE_DARK = '#8a672f', MOSS = '#7b9633', MOSS_DARK = '#566d22', MOSS_LIT = '#adc255';
const Q = 2;
export type Part = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number };
const parts = new Map<string, Part>();
/** where a part lies in its picture (x, y, w, h), and its box in the game's px */
export type PaintAt = Record<string, number[]>;
/** the pictures that are in, and the tables of those on their way: each level's own, several side by side (7-2's faces, 7-4's heads); a name is in one table only */
const paints = new Map<PaintAt, CanvasImageSource>(), waits = new Set<PaintAt>();
/** these parts' picture is on its way (false: it does not come): till then they are not drawn at all, so nobody sees the flat ones first */
export function awaitParts(at: PaintAt, on = true): void { if (on) waits.add(at); else waits.delete(at); }
const letGo = (at: PaintAt) => { for (const n of Object.keys(at)) parts.delete(n); };
/** parts out of the wall's own stone (stonePaint.ts), in place of the flat ones drawn here */
export function paintParts(img: CanvasImageSource, at: PaintAt): void { waits.delete(at); paints.set(at, img); letGo(at); }
/** their world is left: this picture goes, and what is baked of it; the others stay */
export function dropParts(at: PaintAt): void { paints.delete(at); letGo(at); }
export function bake(name: string, x: number, y: number, w: number, h: number, draw: (g: C) => void): Part | null {
  const had = parts.get(name);
  if (had && !canvasLost(had.c, `carved stone ${name}`)) return had;
  for (const at of waits) if (at[name]) return null;
  // (the tests' canvas knows no paths of its own)
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * Q); c.height = Math.ceil(h * Q);
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(Q, Q); g.translate(-x, -y); g.lineJoin = g.lineCap = 'round';
  let painted = false;
  for (const [at, img] of paints) { const q = at[name]; if (!q) continue; g.imageSmoothingQuality = 'high'; g.drawImage(img, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]); painted = true; break; }
  if (!painted) draw(g);
  const p = { c, x, y, w, h };
  parts.set(name, p);
  return p;
}
export const at = (ctx: C, p: Part | null, x: number, y: number, turn = 0, kx = 1, ky = 1) => { if (!p) return; ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); if (kx !== 1 || ky !== 1) ctx.scale(kx, ky); ctx.drawImage(p.c, p.x, p.y, p.w, p.h); ctx.restore(); };
export const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const line = (g: C, d: string, w: number, col: string) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(new Path2D(d)); };

/** a piece of carved stone: its colour, light from the upper left, shade at its foot, blotches and pits of old stone, whatever is cut into it, its ink */
export function stone(g: C, d: string, box: readonly [number, number, number, number], o: { base?: string; ink?: number; seed?: number; more?: () => void; dim?: number; rough?: number; /** how broad the darker line inside its edge is (a thin piece: less) */ edge?: number } = {}) {
  const p = new Path2D(d), [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, r = rand(o.seed ?? 7);
  g.save(); g.clip(p);
  g.fillStyle = o.base ?? BASE; g.fillRect(x0, y0, w, h);
  const n = Math.round(((w * h) / 520) * (o.rough ?? 1));
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.55 ? 'rgba(60, 66, 64, 0.10)' : 'rgba(222, 224, 208, 0.13)'; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 4 + r() * 13, 3 + r() * 7, r() * 3, 0, 7); g.fill(); }
  const lit = g.createLinearGradient(x0 + w * 0.2, y0, x0 + w * 0.65, y1);
  lit.addColorStop(0, 'rgba(226, 228, 212, 0.62)'); lit.addColorStop(0.35, 'rgba(200, 203, 190, 0.08)'); lit.addColorStop(0.62, 'rgba(70, 76, 75, 0.18)'); lit.addColorStop(1, 'rgba(50, 56, 56, 0.72)');
  g.fillStyle = lit; g.fillRect(x0, y0, w, h);
  o.more?.();
  for (let i = 0; i < n / 5; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 0.8 + r() * 1.5; g.fillStyle = 'rgba(45, 50, 50, 0.5)'; g.beginPath(); g.ellipse(x, y, s * 1.4, s, 0.4, 0, 7); g.fill(); g.fillStyle = 'rgba(228, 230, 216, 0.5)'; g.fillRect(x - s, y + s, s * 2, 0.8); }
  // (the edge that turns away from the light)
  g.strokeStyle = 'rgba(40, 46, 46, 0.34)'; const e = o.edge ?? 12; g.lineWidth = e; g.save(); g.translate(-e / 4, -e / 3); g.stroke(p); g.restore();
  if (o.dim) { g.fillStyle = `rgba(34, 40, 42, ${o.dim})`; g.fillRect(x0, y0, w, h); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = o.ink ?? 4.2; g.stroke(p);
}
/** a crack: ink, and the light on its lower lip */
export const crack = (g: C, d: string, w = 1.8) => { g.save(); g.translate(0.8, 1.2); line(g, d, w, 'rgba(226, 228, 214, 0.55)'); g.restore(); line(g, d, w, 'rgba(23, 25, 26, 0.85)'); };
/** a short breast feather, cut round */
export function scale(g: C, x: number, y: number, r: number) {
  g.beginPath(); g.moveTo(x - r, y - r * 0.5); g.quadraticCurveTo(x - r, y + r * 0.72, x, y + r * 0.86); g.quadraticCurveTo(x + r, y + r * 0.72, x + r, y - r * 0.5);
  const f = g.createLinearGradient(x, y - r * 0.6, x, y + r); f.addColorStop(0, 'rgba(52, 58, 58, 0)'); f.addColorStop(0.28, 'rgba(52, 58, 58, 0.26)'); f.addColorStop(0.6, 'rgba(160, 164, 154, 0)'); f.addColorStop(1, 'rgba(232, 234, 218, 0.4)');
  g.fillStyle = f; g.fill(); g.strokeStyle = 'rgba(23, 25, 26, 0.78)'; g.lineWidth = 1.9; g.stroke();
}
/** a long feather from (0, 0) to the tip `len` up, `w` wide, blunt, one corner chipped */
function quill(g: C, x: number, y: number, turn: number, len: number, w: number, seed: number, dim = 0) {
  g.save(); g.translate(x, y); g.rotate(turn);
  const h = w / 2, chip = seed % 3;
  stone(g, `M${-h * 0.7} 6 C${-h * 1.1} ${-len * 0.4} ${-h} ${-len * 0.8} ${-h * 0.8} ${-len + 9} L${-h * 0.3} ${-len} L${chip ? h * 0.35 : h * 0.1} ${-len + (chip ? 1 : 8)} L${h * 0.85} ${-len + 13} C${h * 1.05} ${-len * 0.7} ${h} ${-len * 0.3} ${h * 0.7} 6 Z`, [-w, -len - 4, w, 10], { base: WING, ink: 2.8, seed: 11 + seed, dim, rough: 1.3,
    more: () => { line(g, `M0 0 L${-h * 0.1} ${-len + 16}`, 1.8, 'rgba(23, 25, 26, 0.7)'); for (let i = 1; i < 5; i++) { const q = -len * (0.18 + i * 0.15); line(g, `M0 ${q} l${-h * 0.6} ${-h * 0.5}`, 1.1, 'rgba(23, 25, 26, 0.4)'); } } });
  g.restore();
}
/** moss that has grown over an edge: along the top line `p`, hanging `drop` at most */
export function moss(g: C, p: ReadonlyArray<readonly [number, number]>, drop: number, seed: number) {
  const r = rand(seed), a = p[0], z = p[p.length - 1];
  let d = `M${a[0]} ${a[1]}`;
  for (const [x, y] of p.slice(1)) d += ` L${x} ${y}`;
  const n = Math.max(4, Math.round(Math.abs(z[0] - a[0]) / 11));
  let px = z[0], py = z[1];
  for (let i = n - 1; i >= 0; i--) {
    const u = i / n, k = u * (p.length - 1), j = Math.min(p.length - 2, Math.floor(k)), f = k - j, x = p[j][0] + (p[j + 1][0] - p[j][0]) * f, y = p[j][1] + (p[j + 1][1] - p[j][1]) * f, hang = i ? drop * (0.35 + r() * 0.65) : 2;
    d += ` Q${(px + x) / 2 + 2} ${(py + y) / 2 + hang * 2} ${x} ${y + (i ? 5 : 0)}`; px = x; py = y;
  }
  const q = new Path2D(d + ' Z'), xs = p.map((v) => v[0]), ys = p.map((v) => v[1]), x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, y0 = Math.min(...ys) - 6, y1 = Math.max(...ys) + drop * 1.6;
  g.save(); g.clip(q); g.fillStyle = MOSS; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < (x1 - x0) / 2.2; i++) { g.fillStyle = r() < 0.5 ? MOSS_LIT : MOSS_DARK; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1.4 + r() * 2.6, 1.2 + r() * 1.6, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = MOSS_LIT; g.lineWidth = 4; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y + 3) : g.moveTo(x, y + 3))); g.stroke();
  g.restore(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(q);
}
/** World 7's triangles, cut in a row along an arc */
const triangles = (g: C, p: ReadonlyArray<readonly [number, number, number]>, s: number) => { for (const [x, y, t] of p) { g.save(); g.translate(x, y); g.rotate(t); crack(g, `M${-s} ${s * 0.7} L0 ${-s * 0.9} L${s} ${s * 0.7} Z`, 2.3); g.restore(); } };

// ---------------- what both views share
const bar = () => bake('bar', -72, -6, 144, 32, (g) => stone(g, 'M-65 1 L-60 0 L61 0 L66 3 L65 15 L58 18 L-57 18 L-66 14 Z', [-70, -2, 70, 22], { ink: 3.4, seed: 5, more: () => { g.fillStyle = 'rgba(236, 238, 222, 0.6)'; g.fillRect(-70, 0, 140, 4); triangles(g, [-24, -8, 8, 24].map((x) => [x, 10, 0] as const), 4.4); crack(g, 'M-50 2 L-46 9 L-49 16', 1.5); } }));
/** the toes alone, out of the leg's own picture, from 4 px over the bar's top down */
function toes(ctx: C, x: number, d: 1 | -1) { const p = leg(); if (!p) return; const cut = -4 - p.y, h = p.h - cut; ctx.save(); ctx.translate(x, 0); ctx.scale(d, 1); ctx.drawImage(p.c, 0, cut * Q, p.w * Q, h * Q, p.x, -4, p.w, h); ctx.restore(); }
/** one leg, its toes over the bar: (0, 0) on the bar's top */
const leg = () => bake('leg', -30, -96, 60, 118, (g) => {
  const ochre = (d: string, box: readonly [number, number, number, number], ink: number, more?: () => void) => { stone(g, d, box, { base: OCHRE, ink, seed: 23, rough: 1.4, more }); };
  ochre('M-12 -92 L12 -92 L10 -34 L12 -4 L-12 -4 L-10 -34 Z', [-14, -94, 14, 0], 3.4, () => { for (const y of [-52, -42, -32, -22]) line(g, `M-12 ${y} q12 6 24 0`, 1.8, 'rgba(60, 40, 12, 0.75)'); g.fillStyle = 'rgba(70, 46, 14, 0.35)'; g.fillRect(3, -94, 12, 94); });
  for (const [x, k] of [[-17, -1], [17, 1], [0, 0]] as const) ochre(`M${x - 8} -7 Q${x} -15 ${x + 8} -7 L${x + 7 + k} 9 Q${x + k * 2} 20 ${x - 7 + k} 9 Z`, [x - 12, -14, x + 12, 20], 2.8, () => { line(g, `M${x - 7} 0 q7 4 14 0`, 1.5, 'rgba(60, 40, 12, 0.7)'); g.fillStyle = OCHRE_DARK; g.beginPath(); g.moveTo(x - 6 + k, 9); g.lineTo(x + 6 + k, 9); g.lineTo(x + k * 2, 18); g.fill(); });
});
/** the inner half of a wing pointing UP, its shoulder at (0, 0), the trailing edge to the left */
const arm = (far: boolean) => bake(far ? 'armFar' : 'arm', -88, -128, 122, 156, (g) => {
  const dim = far ? 0.42 : 0;
  for (const [i, x, y, t, l] of [[0, -22, -18, -1.18, 60], [1, -22, -42, -1.02, 64], [2, -20, -66, -0.86, 66], [3, -16, -88, -0.68, 64]] as const) quill(g, x, y, t, l, 27, i, dim);
  stone(g, 'M14 18 C28 -8 30 -52 20 -96 C17 -112 4 -120 -10 -114 C-26 -106 -30 -80 -34 -54 C-38 -30 -34 0 -18 16 C-8 25 6 27 14 18 Z', [-40, -124, 34, 28], { base: WING, seed: 31, ink: 3.8, dim, more: () => {
    for (let r = 4; r >= 0; r--) for (let i = 0; i < 3; i++) scale(g, -26 + i * 17 + (r % 2) * 8, -90 + r * 21, 11);
    if (!far) triangles(g, [[15, -78, 0.12], [18, -52, 0.02], [17, -26, -0.12]], 6);
  } });
});
/** the outer half, five long feathers, its joint at (0, 0) */
const hand = (far: boolean) => bake(far ? 'handFar' : 'hand', -96, -146, 124, 172, (g) => {
  const dim = far ? 0.42 : 0;
  for (const [i, x, t, l] of [[4, -16, -0.92, 86], [3, -11, -0.68, 104], [2, -5, -0.44, 118], [1, 1, -0.2, 128], [0, 7, 0.02, 132]] as const) quill(g, x, 2, t, l, 25, i + 4, dim);
  stone(g, 'M17 10 C24 -10 22 -34 12 -50 C0 -46 -16 -36 -28 -22 C-32 -8 -24 10 -10 16 C0 20 12 18 17 10 Z', [-34, -54, 26, 22], { base: WING, seed: 37, ink: 3.6, dim, more: () => { for (const [x, y] of [[-14, -14], [3, -18], [-5, 1], [11, -2], [6, -34]] as const) scale(g, x, y, 9.5); } });
});

// ---------------- from the front
const breast = () => bake('breast', -106, -268, 212, 226, (g) => {
  stone(g, 'M0 -262 C58 -262 100 -214 100 -146 C100 -88 58 -48 0 -48 C-58 -48 -100 -88 -100 -146 C-100 -214 -58 -262 0 -262 Z', [-104, -266, 104, -44], { seed: 3, ink: 4.6, more: () => {
    for (let r = 6; r >= 0; r--) { const y = -176 + r * 18, n = 7 - Math.abs(r - 2) * 0.5; for (let i = 0; i < 9; i++) { const x = (i - 4 + (r % 2) * 0.5) * 21; if (Math.abs(x) < n * 14.5) scale(g, x, y, 12.5); } }
    // (her collar: the temple's triangles between two cut lines)
    crack(g, 'M-88 -214 Q0 -172 88 -214', 2.4); crack(g, 'M-94 -194 Q0 -150 94 -194', 2.4);
    triangles(g, [-3, -2, -1, 0, 1, 2, 3].map((i) => [i * 23, -183 - i * i * 2.4, -i * 0.13] as const), 7);
    crack(g, 'M52 -96 L44 -84 L50 -74 L40 -62 M44 -84 L34 -82', 2);
  } });
});
/** one wing folded at her side, its shoulder at (0, 0), the right one */
const fold = () => bake('fold', -34, -20, 74, 206, (g) => {
  for (const [i, x, y, t, l] of [[2, 14, 78, 3.32, 92], [1, 4, 74, 3.24, 102], [0, -6, 70, 3.16, 104]] as const) quill(g, x, y, t, l, 25, i);
  stone(g, 'M-10 -12 C14 -16 32 6 34 44 C36 78 26 104 8 114 C-8 108 -20 84 -22 50 C-24 20 -22 -8 -10 -12 Z', [-28, -18, 40, 118], { base: WING, seed: 41, ink: 3.8, more: () => { for (let r = 3; r >= 0; r--) for (let i = 0; i < 3; i++) scale(g, -11 + i * 16 + (r % 2) * 7, 34 + r * 20, 10.5); triangles(g, [[2, 8, 0.1], [18, 16, 0.5]], 6.5); } });
});
const headFront = () => bake('headFront', -66, -80, 132, 136, (g) => {
  for (const [x, t, l] of [[-22, -0.42, 34], [22, 0.42, 34], [0, 0, 40]] as const) quill(g, x, -34, t, l, 20, Math.abs(x));
  stone(g, 'M0 -50 C36 -50 57 -26 56 6 C55 34 32 50 0 50 C-32 50 -55 34 -56 6 C-57 -26 -36 -50 0 -50 Z', [-60, -54, 60, 54], { seed: 13, ink: 4.4, more: () => {
    // (the round of cut feathers about each eye, and her brow)
    for (const d of [-1, 1]) { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; line(g, `M${d * 25 + Math.cos(a) * 21} ${-3 + Math.sin(a) * 21} l${Math.cos(a) * 7} ${Math.sin(a) * 7}`, 1.7, 'rgba(23, 25, 26, 0.55)'); } g.fillStyle = 'rgba(48, 54, 54, 0.34)'; g.beginPath(); g.ellipse(d * 25, -3, 21, 20, 0, 0, 7); g.fill(); }
    crack(g, 'M0 -44 L0 -22 M-9 -40 L-5 -26 M9 -40 L5 -26', 2); crack(g, 'M40 24 L33 31 L37 38', 1.8);
    for (const [x, y] of [[-22, 36], [22, 36], [-36, 28], [36, 28]] as const) scale(g, x, y, 9);
  } });
  stone(g, 'M-14 4 Q0 -8 14 4 L9 22 L0 40 L-9 22 Z', [-18, -6, 18, 42], { base: OCHRE, seed: 19, ink: 3.4, rough: 1.4, more: () => { g.fillStyle = 'rgba(255, 238, 190, 0.45)'; g.beginPath(); g.moveTo(-10, 5); g.lineTo(0, -3); g.lineTo(0, 36); g.fill(); line(g, 'M-10 16 Q0 24 10 16', 1.9, 'rgba(60, 38, 10, 0.85)'); line(g, 'M-5 6 l1.4 3 M5 6 l-1.4 3', 2, INK); } });
});
/** an eye, its middle at (0, 0): shut (a heavy cut lid), half, open */
const eye = (k: 0 | 1 | 2) => bake('eye' + k, -22, -22, 44, 44, (g) => {
  if (!k) { stone(g, 'M-16 -3 Q0 -20 16 -3 Q14 11 0 13 Q-14 11 -16 -3 Z', [-18, -16, 18, 14], { seed: 29, ink: 2.4 }); line(g, 'M-16 0 Q0 17 16 0', 4.4, INK); return; }
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 17.5, k === 1 ? 10 : 17.5, 0, 0, 7); g.fill();
  const f = g.createRadialGradient(-3, -4, 2, 0, 0, 15); f.addColorStop(0, '#fdf1c2'); f.addColorStop(0.7, '#f0d88c'); f.addColorStop(1, '#c79a3e');
  g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 14, k === 1 ? 6.6 : 14, 0, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 1, 6.6, k === 1 ? 5.4 : 7.4, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-3, k === 1 ? -2 : -4, 2.3, 0, 7); g.fill();
  if (k === 1) line(g, 'M-18 -7 Q0 -15 18 -7', 4.6, INK);
});
const mossHead = () => bake('mossHead', -56, -60, 90, 54, (g) => moss(g, [[-50, -14], [-42, -32], [-26, -44], [-6, -50], [16, -48]], 13, 77));
const mossShoulder = () => bake('mossShoulder', -46, -18, 92, 66, (g) => moss(g, [[-38, 8], [-22, -4], [0, -8], [22, -2], [38, 12]], 17, 91));

// ---------------- a little from the side, she flies to the right
const tail = () => bake('tail', -176, -152, 110, 116, (g) => { for (const [i, t] of [[3, -1.98], [2, -1.84], [1, -1.7], [0, -1.56]] as const) quill(g, -78, -100 + i * 4, t, 86 - i * 3, 29, i + 2, i > 1 ? 0.16 : 0); });
const body = () => bake('body', -112, -232, 222, 190, (g) => {
  stone(g, 'M-104 -112 C-98 -166 -48 -206 16 -218 C66 -226 104 -196 104 -146 C104 -92 60 -52 0 -50 C-54 -48 -98 -72 -104 -112 Z', [-108, -226, 108, -46], { seed: 17, ink: 4.6, more: () => {
    for (let r = 6; r >= 0; r--) for (let i = 0; i < 5; i++) { const x = 90 - i * 21 - (r % 2) * 10 - Math.max(0, r - 3) * 9, y = -170 + r * 17; if (i < 5 - Math.max(0, 2 - r)) scale(g, x, y, 12); }
    crack(g, 'M22 -214 Q64 -186 100 -186', 2.4); crack(g, 'M6 -210 Q54 -168 104 -166', 2.4); triangles(g, [[34, -196, 0.55], [56, -184, 0.38], [80, -178, 0.14]], 6.5);
    crack(g, 'M-64 -74 L-52 -84 L-56 -94 L-42 -104 M-52 -84 L-42 -82', 2); crack(g, 'M-88 -110 L-76 -114 L-72 -106', 1.8);
  } });
});
const headSide = () => bake('headSide', -62, -86, 134, 142, (g) => {
  for (const [x, t, l] of [[-26, -0.86, 36], [-12, -0.46, 40], [6, -0.06, 38]] as const) quill(g, x, -30, t, l, 20, 5 - x);
  // (her far cheek and eye, just seen: she is turned a little toward us)
  stone(g, 'M34 -14 C52 -20 74 -6 68 6 L62 14 L56 8 L34 18 Z', [30, -20, 74, 22], { base: OCHRE, seed: 19, ink: 3.6, rough: 1.4, more: () => { line(g, 'M38 5 Q52 1 66 5', 2, 'rgba(60, 38, 10, 0.85)'); line(g, 'M46 -6 l4 -1', 2.2, INK); g.fillStyle = 'rgba(70, 46, 14, 0.4)'; g.fillRect(30, 5, 44, 18); } });
  stone(g, 'M-2 -50 C30 -50 50 -28 49 2 C48 32 26 50 -6 50 C-36 50 -54 30 -54 2 C-54 -28 -32 -50 -2 -50 Z', [-58, -54, 54, 54], { seed: 13, ink: 4.4, more: () => {
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; line(g, `M${17 + Math.cos(a) * 21} ${-7 + Math.sin(a) * 21} l${Math.cos(a) * 7} ${Math.sin(a) * 7}`, 1.7, 'rgba(23, 25, 26, 0.55)'); }
    g.fillStyle = 'rgba(48, 54, 54, 0.34)'; g.beginPath(); g.ellipse(17, -7, 21, 20, 0, 0, 7); g.fill();
    crack(g, 'M-34 -18 L-26 -10 L-30 0', 1.8); for (const [x, y] of [[-30, 26], [-10, 32], [10, 30], [-38, 10], [-20, 12]] as const) scale(g, x, y, 10);
  } });
});

const clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => v * v * (3 - 2 * v);
/** a wing: its shoulder at (x, y), `turn` 0 pointing up and turning back over her tail, `bend` what the hand is bent by */
function wing(ctx: C, x: number, y: number, turn: number, bend: number, far: boolean, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); if (k !== 1) ctx.scale(k, k);
  at(ctx, hand(far), 0, -100, bend); at(ctx, arm(far), 0, 0); ctx.restore();
}
/** her from the front: on the gate, waking, and wings out as she draws breath */
function front(ctx: C, b: GreatBirdPose, t: number) {
  const up = ease(clamp(b.open)), out = ease(clamp(b.wings)), sleep = (1 - up) * Math.sin(t * 1.7) * 1.4, rise = up * 6 + out * 7 + sleep;
  if (out > 0) for (const d of [-1, 1]) { ctx.save(); ctx.scale(-d, 1); wing(ctx, -66, -214 - rise, -2.75 + out * 1.42, (1 - out) * 1.5 - 0.1, false, 0.72 + out * 0.1); ctx.restore(); }
  for (const d of [-1, 1]) at(ctx, leg(), d * 40, 0, 0, d);
  ctx.save(); ctx.translate(0, -rise);
  at(ctx, breast(), 0, 0, 0, 1 + out * 0.03, 1);
  if (out <= 0.02) for (const d of [-1, 1]) at(ctx, fold(), d * 76, -226, 0, d);
  at(ctx, mossShoulder(), -66, -234, -0.42); at(ctx, mossShoulder(), 70, -232, 0.46, 0.8, 0.8);
  // (asleep it is sunk on her breast; awake it comes up)
  const hy = -236 - up * 26, tilt = (1 - up) * 0.09;
  ctx.translate(0, hy); ctx.rotate(tilt);
  at(ctx, headFront(), 0, 0); at(ctx, mossHead(), 0, 0);
  const k = b.open < 0.25 ? 0 : b.open < 0.6 ? 1 : 2;
  for (const d of [-1, 1]) at(ctx, eye(k), d * 25, -3, 0, k ? 1 : d);
  ctx.restore();
}
/** her a little from the side, flying to the right */
function flight(ctx: C, b: GreatBirdPose, t: number) {
  // (down fast, up slow; the hand comes after the arm; the less she beats, the stiller they lie; a dive draws them back along her)
  const u = (t * 1.5) % 1, s = u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.4) / 0.6), late = ((t * 1.5) - 0.13 + 1) % 1, l = late < 0.4 ? ease(late / 0.4) : 1 - ease((late - 0.4) / 0.6);
  const k = clamp(b.beat), shut = clamp((1 - b.wings) / 0.45), glide = -0.86, turn = (glide + (0.72 - s * 1.95) * k) * (1 - shut) - 1.32 * shut, bend = (-0.12 + (s - l) * 1.5 * k) * (1 - shut) - 0.62 * shut;
  ctx.save(); ctx.translate(0, (s - 0.5) * -9 * k);
  wing(ctx, 40, -196, turn * 0.92 + 0.34, bend, true, 0.86);
  ctx.restore();
  for (const x of [26, -34]) at(ctx, leg(), x, 0, 0, x < 0 ? 1 : -1);
  ctx.save(); ctx.translate(0, (s - 0.5) * -9 * k);
  at(ctx, tail(), 0, 0); at(ctx, body(), 0, 0); at(ctx, mossShoulder(), -46, -180, -0.42, 1.05, 1);
  ctx.save(); ctx.translate(74, -250); ctx.rotate(0.06 - shut * 0.12); at(ctx, headSide(), 0, 0); at(ctx, mossHead(), -4, 0); at(ctx, eye(2), 17, -7); ctx.restore();
  wing(ctx, -4, -176, turn, bend, false);
  ctx.restore();
}
/** half turned, between her front and her side: (`bake` has no drawn stand-in for these two: without the painted picture she shows her front's) */
const breastTurn = () => bake('breastTurn', -112, -268, 224, 230, (g) => { const p = breast(); if (p) g.drawImage(p.c, p.x, p.y, p.w, p.h); });
const headTurn = () => bake('headTurn', -66, -86, 140, 144, (g) => { const p = headFront(); if (p) g.drawImage(p.c, p.x, p.y, p.w, p.h); });
/** her half turned to the right, her wings out: the near one behind her, the far one before her, short */
function halfway(ctx: C, b: GreatBirdPose) {
  const shut = 1 - ease(clamp(b.wings)), up = ease(clamp(b.open)), rise = up * 6 + (1 - shut) * 7;
  ctx.save(); ctx.translate(60, -208 - rise); ctx.scale(-0.62, 0.9); wing(ctx, 0, 0, -1.02 - shut * 1.2, 0.02 + shut * 0.8, true, 0.86); ctx.restore();
  for (const d of [-1, 1]) at(ctx, leg(), d * 36 - 2, 0, 0, d);
  ctx.save(); ctx.translate(0, -rise); at(ctx, breastTurn(), 0, 0);
  ctx.save(); ctx.translate(26, -258); at(ctx, headTurn(), 0, 0); at(ctx, mossHead(), -6, 0); const k = b.open < 0.25 ? 0 : b.open < 0.6 ? 1 : 2; at(ctx, eye(k), -5, -4); at(ctx, eye(k), 39, -5, 0, 0.74, 0.94); ctx.restore();
  wing(ctx, -52, -196, -1.06 - shut * 1.1, 0.0 + shut * 0.5, false, 0.9);
  ctx.restore();
}
/**
 * The whole bird with the bar in her feet; the bar's top middle at (x, y). `dir`: the way she flies. `side`: 0 from the front .. 1 from the side (greatBird.ts turnAt): between them she
 * stands half turned; each of the three goes a little narrow as it gives way to the next, never to her edge. Round in the air (1 .. 0.5 .. 1) she comes to face us half turned, and goes.
 */
export const TURN = { from: 0.26, to: 0.74, narrow: 0.84 } as const;
export function drawGreatStoneBird(ctx: C, x: number, y: number, b: GreatBirdPose, t: number, dir: 1 | -1, side: number) {
  ctx.save(); ctx.translate(x, y); if (b.lean) ctx.rotate(b.lean);
  const s = clamp(side), how = s < TURN.from ? 0 : s < TURN.to ? 1 : 2, thin = (u: number) => 1 - (1 - TURN.narrow) * clamp(u), w = how === 0 ? thin(s / TURN.from) : how === 1 ? thin(Math.abs(s - 0.5) / 0.24) : thin((1 - s) / (1 - TURN.to)), kx = how ? dir * w : w;
  ctx.save(); ctx.scale(kx, 1); if (how === 2) flight(ctx, b, t); else if (how) halfway(ctx, b); else front(ctx, b, t); ctx.restore();
  at(ctx, bar(), 0, 0);
  // (her toes lie over the bar)
  ctx.save(); ctx.scale(kx, 1); for (const [q, d] of how === 2 ? [[26, -1], [-34, 1]] : how ? [[34, 1], [-38, -1]] : [[40, 1], [-40, -1]]) toes(ctx, q, d as 1 | -1); ctx.restore();
  ctx.restore();
}
const post = () => bake('post', -36, -126, 72, 132, (g) => {
  stone(g, 'M-21 -92 L21 -92 L24 -46 L26 0 L-26 0 L-23 -50 Z', [-28, -94, 28, 2], { seed: 47, ink: 3.6, more: () => { crack(g, 'M-23 -62 L24 -60 M-25 -30 L25 -31', 2.2); triangles(g, [[0, -45, 0]], 9); crack(g, 'M14 -90 L9 -80 L13 -72', 1.7); } });
  stone(g, 'M-31 -106 L30 -107 L32 -91 L-32 -90 Z', [-34, -108, 34, -88], { seed: 53, ink: 3.4 });
  moss(g, [[-31, -104], [-14, -108], [4, -108]], 12, 21);
});
/** the gate she sleeps on: two posts, their feet on the floor at (x, y), their tops 104 px up under the bar's ends */
export function drawGreatGate(ctx: C, x: number, y: number) { at(ctx, post(), x - 88, y); at(ctx, post(), x + 88, y, 0, -1); }
/** bakes everything before she is seen */
export function warmGreatStoneBird() { for (const f of [breastTurn, headTurn, bar, leg, breast, fold, headFront, mossHead, mossShoulder, tail, body, headSide, post]) f(); for (const q of [true, false]) { arm(q); hand(q); } eye(0); eye(1); eye(2); }
