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
  pod: { w: 72, h: 92, ax: 0.5, ay: 0.55, what: 'a seed pod hung open like a lantern, EMPTY: a cup with a little seat in it, dull' },
  podLit: { w: 72, h: 92, ax: 0.5, ay: 0.55, what: 'the same pod with a light in it: its walls glow' },
  cord: { w: 10, h: 150, ax: 0.5, ay: 1, what: 'the root it hangs by, running up out of the picture' },
  rootBars: { w: 76, h: 280, ax: 0.5, ay: 1, what: 'mangrove roots standing close across the way, light between them: a firefly fits, a sloth does not. Solid 32 px wide in its middle' },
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
    g.strokeStyle = '#1b1512'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h); g.bezierCurveTo(w / 2 + 3, h * 0.66, w / 2 - 3, h * 0.33, w / 2, 0); g.stroke();
    g.strokeStyle = '#7d6650'; g.lineWidth = 3; g.stroke();
  },
  rootBars(g, w, h) {
    // (four roots from the ground up, leaning into one another; dark, pale-edged, as the root shelves are)
    const root = (x0: number, x1: number, wide: number, bend: number) => { for (const [c, k] of [['#1b1512', wide + 4], ['#5b4634', wide], ['#8a7054', wide * 0.34]] as const) { g.strokeStyle = c; g.lineWidth = k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0 - (k < wide ? wide * 0.2 : 0), h); g.bezierCurveTo(x0 + bend, h * 0.7, x1 - bend, h * 0.32, x1 - (k < wide ? wide * 0.2 : 0), 0); g.stroke(); } };
    root(w * 0.12, w * 0.3, 8, 5); root(w * 0.38, w * 0.44, 10, -5); root(w * 0.64, w * 0.58, 9, 5); root(w * 0.9, w * 0.72, 8, -4);
  },
  boat(g, w, h) {
    g.beginPath(); g.moveTo(3, h * 0.3); g.quadraticCurveTo(w * 0.5, h * 0.52, w - 3, h * 0.2); g.bezierCurveTo(w * 0.9, h * 1.02, w * 0.16, h * 1.06, 3, h * 0.3); g.closePath();
    g.fillStyle = '#6d4e33'; g.fill(); g.strokeStyle = '#1b1512'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = '#94704a'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.14, h * 0.62); g.quadraticCurveTo(w * 0.5, h * 0.84, w * 0.86, h * 0.56); g.stroke();
  },
};
/** the pod: a drop with its front open, a rim round the opening, a small perch across it */
function pod(g: G, w: number, h: number, lit: boolean) {
  const m = w / 2;
  g.lineJoin = 'round';
  g.beginPath(); g.moveTo(m, 3); g.bezierCurveTo(m + 10, 14, w - 4, h * 0.34, w - 5, h * 0.62); g.bezierCurveTo(w - 7, h * 0.9, m + 14, h - 4, m, h - 3); g.bezierCurveTo(m - 14, h - 4, 7, h * 0.9, 5, h * 0.62); g.bezierCurveTo(4, h * 0.34, m - 10, 14, m, 3); g.closePath();
  g.fillStyle = lit ? '#e8a94a' : '#8b8560'; g.fill(); g.strokeStyle = '#1b1512'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = lit ? '#fbd98a' : '#8d917a'; g.lineWidth = 2;
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(m + d * 4, 12); g.bezierCurveTo(m + d * 14, 24, w / 2 + d * (m - 11), h * 0.4, w / 2 + d * (m - 12), h * 0.64); g.stroke(); }
  g.beginPath(); g.ellipse(m, h * 0.57, 22, 25, 0, 0, 7); g.fillStyle = lit ? '#fff2bc' : '#3d3524'; g.fill(); g.strokeStyle = '#1b1512'; g.lineWidth = 5.6; g.stroke(); g.strokeStyle = lit ? '#ffe39a' : '#c98a3c'; g.lineWidth = 2.6; g.stroke();
  g.strokeStyle = lit ? '#8a5a1c' : '#e0a24a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(m - 17, h * 0.74); g.lineTo(m + 17, h * 0.74); g.stroke();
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
