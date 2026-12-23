/**
 * waterLightArt — LIGHT CLEARS GRAY WATER drawn (waterLight.ts, ENG-W6A): a clear patch inside gray, in the light's own shape, under what the light comes from.
 * Every picture is a NAMED STAND-IN (LIGHT_FRAMES), baked once and stamped. The lit water itself, in the light's shape, and the bed that lies still under
 * its murk: openWaterArt.ts drawDeep, drawCones. No frame makes a gradient, a filter or a clip (PERFORMANCE-RULES §2).
 * Told apart by SHAPE first: lit water has a scalloped top, sand and fish at the bottom of it, and a shaft standing on it; the gray has a ruler's line.
 */
import { drawBands } from './openWaterArt.ts';
import { layHour, skyHour, skyHourKey, thin } from './skyHours.ts';

export const LIGHT_FRAMES = {
  shaft: { w: 200, h: 256, what: 'a shaft of the hour\'s own light: narrow at the top, wide where it falls, soft at both sides' },
  flyShaft: { w: 200, h: 256, what: 'the same, a firefly\'s: yellow at every hour' },
  roofLeaf: { w: 230, h: 78, what: 'one great leaf in the roof, seen from under, its stalk at the left: folded open it hangs down, shut it lies flat' },
  roofHole: { w: 600, h: 300, what: 'the underside of a dark crown with a hole in it, the hour\'s own light in the hole, leaves hanging in round its rim' },
  crown: { w: 600, h: 260, what: 'the same crown on up out of the picture: it repeats upward' },
  firefly: { w: 84, h: 84, what: 'a firefly and its glow' },
} as const;
/** how far a hole's crown reaches to each side (px) */
export const CROWN_HALF = LIGHT_FRAMES.crown.w / 2;
export type LightFrame = keyof typeof LIGHT_FRAMES;
const DENSITY = 2;
const baked = new Map<LightFrame, HTMLCanvasElement>();
let madeIn = '';
function pic(name: LightFrame): HTMLCanvasElement | null {
  // (another stage's hour makes them again: skyHours.ts)
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); baked.clear(); }
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = LIGHT_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY;
  c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
export function warmLight(): void { for (const n of Object.keys(LIGHT_FRAMES) as LightFrame[]) pic(n); }
export function paintLight(name: LightFrame, g: CanvasRenderingContext2D): void { PAINT[name](g, LIGHT_FRAMES[name].w, LIGHT_FRAMES[name].h); }

type G = CanvasRenderingContext2D;
/** a leaf's outline, w wide, from its stalk at the left */
const leaf = (g: G, x: number, y: number, w: number, h: number, a: number, col: string, vein: string) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.22, -h * 0.75, w * 0.72, -h * 0.6, w, 0); g.bezierCurveTo(w * 0.72, h * 0.6, w * 0.22, h * 0.75, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = '#16241a'; g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = vein; g.lineWidth = 2; g.beginPath(); g.moveTo(2, 0); g.lineTo(w * 0.92, 0);
  for (let k = 1; k < 6; k++) { const u = (k / 6) * w; g.moveTo(u, 0); g.lineTo(u + w * 0.1, -h * 0.34 * (1 - Math.abs(k - 3) / 5)); g.moveTo(u, 0); g.lineTo(u + w * 0.1, h * 0.34 * (1 - Math.abs(k - 3) / 5)); }
  g.stroke(); g.restore();
};
/** the hole's middle, from its picture's top (px), and its half width and height */
const HOLE = { y: 186, w: 96, h: 40 } as const;
const SUN = '#fff8d8', CROWN = ['#15291d', '#1a3222', '#1f3b28', '#183021', '#234430'] as const;
/** what is painted so far goes the hour's way, as the wood in the water does */
const inHour = (g: G, w: number, h: number) => { const hour = skyHour(); if (hour) layHour(g, hour.wood, 0, 0, w, h); };
/** the crown's mass from y a to b, dark right through, its sides ragged with leaves; `wrap`: it meets itself again that far on */
const mass = (g: G, w: number, a: number, b: number, seed: number, wrap = 0) => {
  let r = seed;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#12241a'; g.fillRect(64, a, w - 128, b - a);
  for (let row = 0, n = Math.round((b - a) / 37); row < n; row++) for (let k = 0; k < 7; k++) {
    const u = (k + 0.5 + (row % 2) * 0.4 - 0.2) / 7, y = a + ((row + 0.3 + rnd() * 0.4) / n) * (b - a), l = 104 + rnd() * 56, out = k < 1 ? 1 : k > 5 ? -1 : rnd() < 0.5 ? 1 : -1;
    // (at the sides they hang outward and down)
    const x = 70 + u * (w - 140), t = (out > 0 ? Math.PI - 0.5 : 0.5) + (rnd() - 0.5) * 0.5, c = CROWN[(row * 3 + k * 2) % 5];
    for (const dy of wrap ? [-wrap, 0, wrap] : [0]) leaf(g, x + (k < 1 ? 46 : k > 5 ? -46 : 0), y + dy, l, 48, t, c, '#2d5236');
  }
};
/** how wide the shaft is `u` of the way down, a share of its width at the water */
const shaftAt = (u: number) => 0.34 + 0.66 * u;
const shaftIn = (g: G, w: number, h: number, sun: string) => {
  // (built of thin upright slices, each fading toward its side; widening from a third of its width to all of it)
  for (let y = 0; y < h; y += 2) {
    const half = (w / 2) * shaftAt(y / h), s = g.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0), a = (0.5 - 0.16 * (y / h)) * Math.min(1, y / (h * 0.3));
    s.addColorStop(0, thin(sun, 0)); s.addColorStop(0.22, thin(sun, +(a * 0.75).toFixed(3))); s.addColorStop(0.5, thin(sun, +a.toFixed(3))); s.addColorStop(0.78, thin(sun, +(a * 0.75).toFixed(3))); s.addColorStop(1, thin(sun, 0));
    g.fillStyle = s; g.fillRect(w / 2 - half, y, half * 2, 2);
  }
};
const PAINT: Record<LightFrame, (g: G, w: number, h: number) => void> = {
  shaft(g, w, h) { shaftIn(g, w, h, skyHour()?.sun ?? SUN); },
  flyShaft(g, w, h) { shaftIn(g, w, h, '#fff6c8'); },
  roofLeaf(g, w, h) { leaf(g, 6, h / 2, w - 14, h * 0.9, 0, '#2f5a36', '#6f9a58'); inHour(g, w, h); },
  roofHole(g, w, h) {
    const m = w / 2, y = HOLE.y;
    mass(g, w, 0, 214, 11);
    // (its underside: leaves hanging off it, no two alike, over any straight edge)
    for (let k = 0; k < 11; k++) leaf(g, 74 + (k / 10) * (w - 148), 196 + ((k * 37) % 23), 82 + ((k * 53) % 44), 40, (k % 2 ? 0.95 : Math.PI - 0.95) + (((k * 29) % 13) - 6) * 0.04, CROWN[k % 5], '#2d5236');
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.ellipse(m, y, HOLE.w, HOLE.h, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
    for (const [x, up, l, th, a, c] of [[-150, -14, 98, 34, 0.26, '#274b30'], [150, -16, 98, 34, Math.PI - 0.26, '#2b5234'], [-112, -40, 100, 30, 0.2, '#1f3f28'], [112, -40, 100, 30, Math.PI - 0.2, '#234630'], [-20, -58, 74, 26, 0.5, '#1f3f28'], [-152, 24, 92, 28, -0.1, '#2f5a36'], [152, 26, 94, 28, Math.PI + 0.1, '#2f5a36'], [-70, 50, 80, 26, -0.18, '#274b30'], [76, 52, 80, 26, Math.PI + 0.16, '#274b30']] as const) leaf(g, m + x, y + up, l, th, a, c, '#4d7a4a');
    inHour(g, w, h);
    // (and the hour's own light behind all of it, whole in the hole: it is never seen past the crown)
    const sun = skyHour()?.sun ?? SUN, s = g.createRadialGradient(m, y, 8, m, y, HOLE.w + 6);
    s.addColorStop(0, '#ffffff'); s.addColorStop(0.5, sun); s.addColorStop(1, sun);
    g.globalCompositeOperation = 'destination-over';
    g.fillStyle = s; g.beginPath(); g.ellipse(m, y, HOLE.w + 4, HOLE.h + 4, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
  },
  crown(g, w, h) { mass(g, w, 0, h, 29, h); inHour(g, w, h); },
  firefly(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, h / 2, 2, m, h / 2, m);
    s.addColorStop(0, 'rgba(250, 255, 190, 0.95)'); s.addColorStop(0.25, 'rgba(222, 244, 120, 0.6)'); s.addColorStop(1, 'rgba(200, 230, 90, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(240, 248, 236, 0.85)'; g.strokeStyle = '#2a3320'; g.lineWidth = 1.4;
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(m + d * 8, h / 2 - 9, 9, 4.6, d * -0.5, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#4b3a24'; g.beginPath(); g.ellipse(m, h / 2 - 3, 4.6, 6.6, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f7ff9c'; g.beginPath(); g.ellipse(m, h / 2 + 6, 4.8, 6.4, 0, 0, 7); g.fill(); g.stroke();
  },
};

/** ground a shaft falls on: a..b, its top */
export interface Land { a: number; b: number; y: number }
/** a shaft is this many times as wide as the water it lights */
export const SHAFT = 1.12;
/** what the light comes from, and its shaft down onto the water: `half` its lit half width now, `k` how far open, hung `up` px over the water; `sky`: the picture's top;
 *  `lands`: the ground standing in the shaft past the water's ends, left to right: there it falls on the ground's top, not down to the water's height inside the earth */
export function drawLight(ctx: G, from: 'leaf' | 'firefly' | 'roof' | 'none', x: number, y: number, half: number, k: number, up: number, t: number, sky: number, lands: readonly Land[] = []): void {
  if (from === 'none') return;
  const g = ctx.globalAlpha, top = y - up;
  const s = pic(from === 'firefly' ? 'flyShaft' : 'shaft');
  if (s && half > 4) {
    ctx.globalAlpha = g * (0.35 + 0.5 * k) * (from === 'firefly' ? 0.75 : 1);
    let a = -Infinity;
    for (const l of lands) {
      if (l.a > a) drawBands(ctx, s, x, half * SHAFT, top, up + 4, shaftAt, a, l.a);
      drawBands(ctx, s, x, half * SHAFT, top, up + 4, shaftAt, Math.max(a, l.a), l.b, l.y + 2);
      a = Math.max(a, l.b);
    }
    drawBands(ctx, s, x, half * SHAFT, top, up + 4, shaftAt, a);
    ctx.globalAlpha = g;
  }
  if (from === 'roof') return;
  if (from === 'firefly') {
    const c = pic('firefly'), f = LIGHT_FRAMES.firefly;
    if (c) ctx.drawImage(c, x - f.w / 2 + Math.sin(t * 2.1) * 5, top - f.h / 2 + Math.sin(t * 3.3) * 4, f.w, f.h);
    return;
  }
  const hole = pic('roofHole'), leafy = pic('roofLeaf'), fh = LIGHT_FRAMES.roofHole, fl = LIGHT_FRAMES.roofLeaf;
  // (the hole is IN something: a dark crown round it, on up out of the picture)
  const crown = pic('crown'), fc = LIGHT_FRAMES.crown, y0 = top - HOLE.y;
  if (hole) ctx.drawImage(hole, x - fh.w / 2, y0, fh.w, fh.h);
  if (crown) for (let b = y0 + 1; b > sky; b -= fc.h) { const cut = Math.min(fc.h, b - sky); ctx.drawImage(crown, 0, (fc.h - cut) * DENSITY, crown.width, cut * DENSITY, x - fc.w / 2, b - cut, fc.w, cut); }
  if (!leafy) return;
  // (it hinges on its stalk: flat over the hole when shut, hanging down beside it when open)
  ctx.save();
  ctx.translate(x - fl.w * 0.47, top - 6);
  ctx.rotate(k * 1.28 + Math.sin(t * 1.2) * 0.03 * k);
  ctx.drawImage(leafy, 0, -fl.h / 2, fl.w, fl.h);
  ctx.restore();
}
