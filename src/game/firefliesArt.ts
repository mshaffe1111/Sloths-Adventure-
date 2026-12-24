/**
 * firefliesArt — FIREFLIES AND THE POD-LANTERNS drawn (fireflies.ts, ENG-W6LIGHTS). Every picture but Flicker's own painted clips is a NAMED STAND-IN,
 * drawn at its true size against Pokey (89 px) through ONE lookup (BUG_FRAMES): paint drops in by name. Each is baked once and stamped; no frame
 * makes a gradient, a filter or a clip (PERFORMANCE-RULES §2).
 */
import { FLICKER_CLIPS } from './flickerClips.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';
import { FLICKER_ANIM_FPS, FLICKER_ANIM_H, FLICKER_SEQ } from './flickerAnimData.ts';

/** w, h: its size in the world (px); ax, ay: the point it is placed by, a share of them */
export const BUG_FRAMES = {
  fly: { w: 26, h: 26, ax: 0.5, ay: 0.5, what: 'one firefly and its glow, wings open' },
  flySit: { w: 18, h: 18, ax: 0.5, ay: 0.5, what: 'one firefly settled, wings shut, its light small' },
  halo: { w: 200, h: 200, ax: 0.5, ay: 0.5, what: 'a soft warm glow, for a bunch at home and for Flicker' },
  pod: { w: 72, h: 92, ax: 0.5, ay: 0.55, what: 'a dry seed pod torn open in front, EMPTY: a twig to sit on in it, its husk leaves turned down, a knot of cord on its stem' },
  podLit: { w: 72, h: 92, ax: 0.5, ay: 0.55, what: 'the same pod with a light in it: its walls glow' },
  cord: { w: 10, h: 150, ax: 0.5, ay: 1, what: 'the root it hangs by, running up out of the picture' },
  rootBars: { w: 108, h: 332, ax: 0.5, ay: 1, what: 'mangrove roots standing close across the way, crossed and leaning on each other, light between them, their feet gripping the ground: a firefly fits, a sloth does not. Solid 32 px wide in its middle and 280 high; over that their tips run out' },
  boat: { w: 104, h: 34, ax: 0.5, ay: 0.4, what: 'a curled seed shell that floats, no bigger than a hat: it carries one lantern' },
} as const;
export type BugFrame = keyof typeof BUG_FRAMES;
/** Flicker, his painted size (px high): a hummingbird's */
export const FLICKER_H = 40;

type G = CanvasRenderingContext2D;
const DENSITY = 2;
const PAINT: Record<BugFrame, (g: G, w: number, h: number) => void> = {
  fly(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, h / 2, 1, m, h / 2, m);
    s.addColorStop(0, 'rgba(255, 255, 214, 1)'); s.addColorStop(0.3, 'rgba(240, 248, 140, 0.75)'); s.addColorStop(1, 'rgba(214, 236, 96, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(244, 250, 240, 0.8)';
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(m + d * 4, h / 2 - 4, 4.4, 2.2, d * -0.5, 0, 7); g.fill(); }
    g.fillStyle = '#fbffb8'; g.beginPath(); g.ellipse(m, h / 2 + 1.5, 2.6, 3.6, 0, 0, 7); g.fill();
  },
  flySit(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, h / 2, 0.5, m, h / 2, m);
    s.addColorStop(0, 'rgba(255, 255, 206, 1)'); s.addColorStop(0.35, 'rgba(236, 244, 130, 0.6)'); s.addColorStop(1, 'rgba(214, 236, 96, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5a4326'; g.beginPath(); g.ellipse(m, h / 2 - 1.5, 1.9, 2.6, 0, 0, 7); g.fill();
    g.fillStyle = '#fcffbe'; g.beginPath(); g.ellipse(m, h / 2 + 1.5, 1.9, 2.4, 0, 0, 7); g.fill();
  },
  halo(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, h / 2, 4, m, h / 2, m);
    s.addColorStop(0, 'rgba(255, 238, 150, 0.5)'); s.addColorStop(0.35, 'rgba(250, 226, 120, 0.22)'); s.addColorStop(1, 'rgba(240, 214, 100, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  },
  pod(g, w, h) { pod(g, w, h, false); },
  podLit(g, w, h) { pod(g, w, h, true); },
  cord(g, w, h) {
    const way = () => { g.beginPath(); g.moveTo(w / 2, h); g.bezierCurveTo(w / 2 + 3, h * 0.66, w / 2 - 3, h * 0.33, w / 2, 0); g.stroke(); };
    g.lineCap = 'butt'; g.strokeStyle = '#1b1512'; g.lineWidth = 6; way(); g.strokeStyle = '#7d6650'; g.lineWidth = 3.4; way();
  },
  rootBars(g, w, h) { g.save(); rootBars(g, w, h); g.restore(); },
  boat(g, w, h) {
    g.beginPath(); g.moveTo(3, h * 0.3); g.quadraticCurveTo(w * 0.5, h * 0.52, w - 3, h * 0.2); g.bezierCurveTo(w * 0.9, h * 1.02, w * 0.16, h * 1.06, 3, h * 0.3); g.closePath();
    g.fillStyle = '#6d4e33'; g.fill(); g.strokeStyle = '#1b1512'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = '#94704a'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.14, h * 0.62); g.quadraticCurveTo(w * 0.5, h * 0.84, w * 0.86, h * 0.56); g.stroke();
  },
};
/** THE ROOT BARS: five mangrove roots grown up through one another, the thin ones behind. Each a limb with bark on it: thicker at its knuckles, light down one side and shade down the
 *  other, and a foot that parts into toes on the ground. `w` x `h` px, its foot at h, the top of what is solid BAR_TIPS under its own; the hour colours it (IN_HOUR). Baked once */
const BAR_TIPS = 52;
function rootBars(g: G, w: number, high: number) {
  const m = w / 2, h = high - BAR_TIPS, INKED = '#1b1512';
  g.translate(0, BAR_TIPS);
  g.lineJoin = g.lineCap = 'round';
  type Way = readonly [number, number, number, number, number, number, number, number];
  const at = (q: Way, u: number): [number, number] => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * q[0] + b * q[2] + c * q[4] + d * q[6], a * q[1] + b * q[3] + c * q[5] + d * q[7]]; };
  /** a limb along `q`, `r0` px to a side at its start and `r1` at its end, swelling at each of `knots`; it winds `sway` px as it goes */
  const limb = (q: Way, r0: number, r1: number, knots: readonly number[], tone: readonly [string, string, string], seed: number, sway = 0) => {
    const N = 60, way = (u: number): [number, number] => { const [x, y] = at(q, u); return [x + sway * Math.sin(u * 8.6 + seed) * Math.sin(Math.PI * Math.min(1, u * 1.15)), y]; }, L: Array<[number, number]> = [], R: Array<[number, number]> = [], C: Array<[number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, [x, y] = way(u), [x2, y2] = way(Math.min(1, u + 0.012)), [x1, y1] = way(Math.max(0, u - 0.012)), n = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / n, ny = (x2 - x1) / n;
      let r = r0 + (r1 - r0) * Math.pow(u, 0.55) + 0.4 * Math.sin(u * 17 + seed);
      for (const k of knots) r += 1.7 * Math.exp(-(((u - k) / 0.055) ** 2));
      if (q[7] < 0) r *= 0.16 + 0.84 * Math.pow(Math.min(1, (1 - u) / 0.24), 0.8); // (a tip)
      const s = nx > 0 ? 1 : -1; // (L is always its left side in the picture, where the light falls)
      L.push([x - nx * r * s, y - ny * r * s]); R.push([x + nx * r * s, y + ny * r * s]); C.push([x, y]);
    }
    const shape = () => { g.beginPath(); for (const [x, y] of L) g.lineTo(x, y); for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); };
    const along = (k: number, from: number, to: number) => { g.beginPath(); for (let i = Math.round(from * N); i <= Math.round(to * N); i++) g.lineTo(L[i][0] + (R[i][0] - L[i][0]) * k, L[i][1] + (R[i][1] - L[i][1]) * k); };
    shape(); g.strokeStyle = INKED; g.lineWidth = 3.4; g.stroke(); g.fillStyle = tone[1]; g.fill();
    g.save(); shape(); g.clip();
    g.strokeStyle = tone[2]; g.lineWidth = r0 * 0.95; along(0.98, 0, 1); g.stroke();
    g.strokeStyle = tone[0]; g.lineWidth = r0 * 0.5; along(0.13, 0.02, 0.98); g.stroke();
    // (bark: short lines that follow it, none the whole way, and a ring under each knuckle)
    g.strokeStyle = 'rgba(27, 21, 18, 0.55)'; g.lineWidth = 0.95;
    for (let i = 0; i < 9; i++) { const f = (i * 0.117 + seed * 0.071) % 0.9; along(0.34 + 0.13 * ((i * 2 + seed) % 4), f, Math.min(1, f + 0.05 + 0.03 * (i % 3))); g.stroke(); }
    // (an eye in the bark at a swelling)
    for (const k of knots) { const [x, y] = C[Math.round(k * N)]; g.lineWidth = 1; g.beginPath(); g.ellipse(x - 0.6, y, r1 * 0.34, r1 * 0.62, 0.2, 0, 7); g.stroke(); }
    g.restore();
  };
  const far = ['#7d6b5a', '#5f4f42', '#43372f'] as const, near = ['#c0ad94', '#8d7a66', '#5c4c40'] as const;
  // (behind: three thin ones, winding)
  limb([m - 44, h + 1, m - 12, h * 0.86, m - 30, h * 0.4, m + 13, -28], 4.2, 2.6, [], far, 1, 5);
  limb([m + 42, h + 1, m + 12, h * 0.82, m + 34, h * 0.42, m - 20, -20], 4.4, 2.8, [], far, 4, 5);
  limb([m + 4, h + 1, m + 16, h * 0.7, m - 16, h * 0.3, m + 34, -14], 3.4, 2.4, [], far, 2, 6);
  // (in front: each runs down into a foot of its own that parts in two, spread to grip)
  const toe = (x: number, y: number, dx: number, r: number, seed: number) => limb([x, y, x + dx * 0.1, y + (h - y) * 0.55, x + dx * 0.45, h - 3, x + dx, h + 1], r, 1.4, [], near, seed);
  toe(m + 23, h * 0.84, 25, 5, 3); toe(m - 20, h * 0.82, -27, 5.2, 8); toe(m + 1, h * 0.86, 15, 4.6, 5);
  limb([m - 7, h + 1, m + 6, h * 0.8, m - 16, h * 0.34, m - 5, -47], 6.6, 4.8, [0.62], near, 7, 5);
  // (two that go over the middle one, from the left into the right and back: they hold the rest together, their ends behind the outer two)
  limb([m - 21, h * 0.655, m - 14, h * 0.5, m + 10, h * 0.5, m + 17, h * 0.31], 3.7, 2.2, [], near, 6, 1.5);
  limb([m + 18, h * 0.385, m + 10, h * 0.24, m - 8, h * 0.24, m - 22, h * 0.07], 3, 1.9, [], near, 12, 1.5);
  limb([m + 12, h + 1, m + 34, h * 0.82, m + 2, h * 0.36, m + 33, -34], 5.4, 4.2, [0.44], near, 3, 4);
  limb([m - 32, h + 1, m - 14, h * 0.84, m - 28, h * 0.42, m - 30, -30], 5.8, 4.2, [0.33], near, 10, 4);
  // (root hairs)
  for (const [x, y, dx, dy] of [[m - 23, h * 0.44, -8, 17], [m + 22, h * 0.52, 8, 15], [m - 22, h * 0.72, -7, 12]] as const) { g.strokeStyle = INKED; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx, y + dy * 0.3, x + dx * 0.8, y + dy); g.stroke(); }
}
/** THE POD: a dry seed pod on a knotted cord, ribbed, its husk leaves turned down over its shoulders, its front torn open and the torn lip curling out, a twig across it to sit
 *  on. Lit, its walls glow through and the ribs stand dark in them. `w` x `h` px; the hole's middle is (w / 2, 0.57 h): Flicker sits there. Baked once: its gradients are never made in a frame */
function pod(g: G, w: number, h: number, lit: boolean) {
  const m = w / 2, cy = h * 0.57, INKED = '#1b1512';
  const line = (c: string, wide: number, ...at: number[]) => { g.strokeStyle = c; g.lineWidth = wide; g.beginPath(); g.moveTo(at[0], at[1]); g.bezierCurveTo(at[2], at[3], at[4], at[5], at[6], at[7]); g.stroke(); };
  const body = () => { g.beginPath(); g.moveTo(m - 5, 13); g.bezierCurveTo(m - 17, 17, 5, 33, 4.5, 55); g.bezierCurveTo(4.5, 72, 17, 84, m - 5, 88); g.quadraticCurveTo(m - 1, 91.5, m + 3, 88); g.bezierCurveTo(w - 15, 84, w - 4, 71, w - 4.5, 54); g.bezierCurveTo(w - 5, 33, m + 18, 17, m + 5, 13); g.closePath(); };
  g.lineJoin = g.lineCap = 'round';
  const skin = lit ? g.createRadialGradient(m, cy, 12, m, cy, 46) : g.createRadialGradient(m - 13, 34, 4, m, cy, 48);
  for (const [at, on, off] of [[0, '#ffe9a6', '#a08c62'], [0.45, '#f2b04e', '#7d6a48'], [0.8, '#b86f2b', '#584733'], [1, '#7a4420', '#3c3026']] as const) skin.addColorStop(at, lit ? on : off);
  body(); g.fillStyle = skin; g.fill();
  g.save(); body(); g.clip();
  // (its ribs, from the stem to the tip: dark in the groove, a light on the swell beside it)
  for (const d of [-29, -17, 17, 29]) { const x = m + d * 1.22, s = Math.sign(d); line(lit ? 'rgba(96, 48, 18, 0.75)' : 'rgba(34, 26, 20, 0.7)', 2.4, m + s * 3, 12, x, 26, x, 74, m + s * 2, 90); line(lit ? 'rgba(255, 226, 150, 0.6)' : 'rgba(190, 172, 126, 0.4)', 1.3, m + s * 3 - 2.6, 13, x - 3, 27, x - 3, 73, m + s * 2 - 2, 89); }
  // (its shaded side, in short strokes of the pen, as the roots round it have)
  for (let i = 0; i < 8; i++) { const y = 46 + i * 5, x = w - 5 - Math.max(0, i - 3) * 3.1; line(lit ? 'rgba(90, 44, 16, 0.5)' : 'rgba(27, 21, 18, 0.55)', 1.2, x, y, x - 3, y + 1.5, x - 5, y + 1.8, x - 8 - (i % 3) * 1.6, y + 1.2); }
  g.restore();
  body(); g.strokeStyle = INKED; g.lineWidth = 2.8; g.stroke();
  // (the hole it was torn open by: no two sides alike; the lip is thick and curls out, lighter than the skin)
  const hole = (k: number) => { const R = [23, 21.5, 23.5, 20.5, 22, 19.5, 22.5, 20, 23, 21, 22.5, 20.5], q = (i: number): [number, number] => { const a = (i / 12) * Math.PI * 2, r = R[(i + 12) % 12] + k; return [m + Math.cos(a) * r, cy + Math.sin(a) * r * 1.12]; }; g.beginPath(); for (let i = 0; i < 12; i++) { const [x, y] = q(i), [u, v] = q(i + 1); if (i) g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); else g.moveTo((x + u) / 2, (y + v) / 2); } { const [x, y] = q(0), [u, v] = q(1); g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } g.closePath(); };
  hole(2.4); g.fillStyle = lit ? '#e9b866' : '#a8946a'; g.fill(); g.strokeStyle = INKED; g.lineWidth = 2; g.stroke();
  hole(-1.6);
  const inside = lit ? g.createRadialGradient(m, cy + 3, 2, m, cy, 27) : g.createRadialGradient(m + 4, cy + 9, 3, m, cy, 27);
  for (const [at, on, off] of [[0, '#fffbe0', '#4b3c29'], [0.55, '#ffe08a', '#33291f'], [1, '#d98a34', '#1d1714']] as const) inside.addColorStop(at, lit ? on : off);
  g.fillStyle = inside; g.fill(); g.lineWidth = 1.8; g.stroke();
  // (threads of the husk still over the edge, and small tears in the lip)
  for (const [x, y, u, v] of [[m - 17, cy - 15, 5, 6], [m + 14, cy - 18, -3, 7], [m + 19, cy + 9, -7, 1], [m - 19, cy + 8, 6, 2]]) line(lit ? '#9a5a22' : '#6f5d42', 1.5, x, y, x + u * 0.3, y + v * 0.6, x + u * 0.8, y + v * 0.7, x + u, y + v);
  // (the twig across it, knotted at one end)
  for (const [c, wide] of [[INKED, 6.4], [lit ? '#8a5626' : '#83694a', 3.6]] as const) { line(c, wide, m - 23, cy + 17, m - 9, cy + 14.5, m + 8, cy + 18, m + 24, cy + 14); line(c, wide * 0.6, m + 13, cy + 16, m + 16, cy + 13, m + 17, cy + 11, m + 20, cy + 8.5); }
  line(lit ? '#e8b468' : '#a98e66', 1.1, m - 20, cy + 16, m - 9, cy + 13.6, m + 5, cy + 16.4, m + 14, cy + 15);
  // (its husk leaves, dry, turned down over its shoulders; the one in front last)
  for (const [dx, dy, bend] of [[-24, 22, -6], [24, 21, 6], [-13, 27, -5], [14, 26, 5], [1, 20, 2]]) {
    const x = m + dx, y = 11 + dy, s = dx < 0 ? -1 : 1;
    g.beginPath(); g.moveTo(m + s * 4 + dx * 0.12, 10); g.quadraticCurveTo(m + dx * 0.55 + bend + s * 4, 9 + dy * 0.25, x, y); g.quadraticCurveTo(m + dx * 0.42 - s * 5, 13 + dy * 0.55, m - s * 4 + dx * 0.12, 11); g.closePath();
    g.fillStyle = lit ? '#a5662c' : '#6e5d40'; g.fill(); g.strokeStyle = INKED; g.lineWidth = 1.7; g.stroke();
    line(lit ? '#d9a052' : '#9c8860', 1, m + dx * 0.14, 12, m + dx * 0.4 + bend * 0.5, 11 + dy * 0.28, m + dx * 0.7 + bend * 0.3, 11 + dy * 0.6, m + dx * 0.88, 11 + dy * 0.86);
  }
  // (the knot of the cord on its stem: two turns and an end left over)
  for (const [c, wide] of [[INKED, 6.6], ['#8a7154', 3.6]] as const) { line(c, wide * 0.7, m + 5, 9, m + 9, 11, m + 10, 15, m + 9, 19); line(c, wide, m - 6, 10.5, m - 2, 12.5, m + 2, 12, m + 6, 9); line(c, wide, m - 5, 6, m - 1, 8, m + 2, 7.6, m + 5, 4.6); }
}

const baked = new Map<BugFrame, HTMLCanvasElement>();
/** what is wood or shell takes the stage's hour, as every root round it does (skyHours.ts); what shines keeps its own colours */
const IN_HOUR: ReadonlySet<BugFrame> = new Set(['rootBars', 'cord', 'boat']);
let madeIn = '';
function pic(name: BugFrame): HTMLCanvasElement | null {
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); for (const n of IN_HOUR) baked.delete(n); }
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = BUG_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h);
  const hour = IN_HOUR.has(name) ? skyHour() : null;
  if (hour) layHour(g, hour.wood, 0, 0, f.w, f.h);
  baked.set(name, c);
  return c;
}
export function paintBug(name: BugFrame, g: G): void { PAINT[name](g, BUG_FRAMES[name].w, BUG_FRAMES[name].h); }
/** baked and loaded as the stage starts, never on a frame he plays */
export function warmFireflies(): void { for (const n of Object.keys(BUG_FRAMES) as BugFrame[]) pic(n); FLICKER_CLIPS.only(['glow', 'lead', 'happy']); FLICKER_CLIPS.ready(); }

/** one picture with its point at (x, y), `k` times its size */
export function stampBug(ctx: G, name: BugFrame, x: number, y: number, k = 1, a = 1, long = 1): void {
  const c = pic(name), f = BUG_FRAMES[name];
  if (!c || a <= 0.01) return;
  const g = ctx.globalAlpha;
  if (a < 1) ctx.globalAlpha = g * a;
  const fine = ctx.imageSmoothingQuality;
  if (name === 'halo') ctx.imageSmoothingQuality = 'low'; // (a soft light has nothing fine in it: plainDraw.ts)
  ctx.drawImage(c, x - f.w * f.ax * k, y - f.h * f.ay * k * long, f.w * k, f.h * k * long);
  ctx.imageSmoothingQuality = fine;
  if (a < 1) ctx.globalAlpha = g;
}

/** Flicker's middle at (x, y), facing `face`; `lit`: how much he shines (0..1; dimmed, he is a small gray bird that sits still) */
export function drawFlicker(ctx: G, x: number, y: number, face: number, how: 'glow' | 'lead' | 'happy', t: number, k = 1, lit = 1): void {
  stampBug(ctx, 'halo', x, y, 0.62 * k * (1 + 0.05 * Math.sin(t * 3.1)), lit);
  const seq = FLICKER_SEQ[how], name = seq[Math.floor(t * FLICKER_ANIM_FPS) % seq.length];
  ctx.save();
  ctx.translate(x, y);
  if (face < 0) ctx.scale(-1, 1);
  if (lit < 1) ctx.globalAlpha *= 0.25 + 0.75 * lit;
  const drew = FLICKER_CLIPS.draw(ctx, name, (FLICKER_H * k) / FLICKER_ANIM_H);
  ctx.restore();
  if (!drew) stampBug(ctx, 'fly', x, y, 1.4 * k);
}
