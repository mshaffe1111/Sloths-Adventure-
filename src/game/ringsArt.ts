/**
 * ringsArt — RINGS, THEN UP drawn (ringsUp.ts, ENG-W6A). Every picture here is a NAMED STAND-IN (RINGS_FRAMES) for the painted frame of the same
 * name, baked once at its drawn size and stamped: no gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2). The otter is cut from
 * Matt's own runner sheet (reference/prop-sheets/w6/runners.jpg: rising, startled, diving), a light rim round it so it shows on the dark trees.
 * The warning reads by SHAPE and MOTION first, from its first moment: three rings that open to the whole width of the gap, one after another, drops
 * hopping off their middle, and the water itself standing up in a hump, higher and higher. Dark line and light line side by side, so it shows on any water, and with no colour at all.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawFriend, wearFriends } from './friendsPaint.ts'; // (ART-W6)
import { RISERS, type Riser, type RingsPhase } from './ringsUp.ts';

/** the stand-ins by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const RINGS_FRAMES = {
  warnRing: { w: 136, h: 46, n: 6, what: 'one warning ring lying on gray water, at six sizes as it opens (its line as thick at each): bright, a dark line outside it, 5 px thick toward us' },
  hump: { w: 96, h: 26, n: 1, what: 'the water standing up in a hump just before something comes: gray, a light rim along its top' },
  crown: { w: 96, h: 44, n: 1, what: 'the splash thrown round it as it breaks the water, and as it falls back in' },
  hop: { w: 9, h: 13, n: 1, what: 'one drop hopping off the middle of the rings' },
  spear: { w: 30, h: 200, n: 1, what: 'a cook\'s spear, point up: a leaf blade, its binding, a long shaft going down into the water' },
  fish: { w: 104, h: 112, n: 3, what: 'a big cross-eyed fish leaping straight up; hanging, looking at him; going down head first' },
  otter: { w: 128, h: 128, n: 3, what: 'a runner (an otter) leaping straight up out of the water; hanging, startled, with a basket of fish; diving back in. Matt\'s own sheet' },
  piranha: { w: 128, h: 128, n: 3, what: 'a dark, long, warm-bellied piranha leaping straight up, mouth open; hanging, one eye on him; going down head first. Cut from the sheet the game ships (tools/art/w6/rings_piranha.py)' },
} as const;
export type RingsFrame = keyof typeof RINGS_FRAMES;
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();
/** the sheets, three cells across, each picture's top at the cell's top */
const CELL = 256;
const SHEETS = { otter: new URL('../assets/w6/rings-otter.webp', import.meta.url).href, piranha: new URL('../assets/w6/rings-piranha.webp', import.meta.url).href } as const;
type Sheeted = keyof typeof SHEETS;
const sheets = new Map<Sheeted, { im: HTMLImageElement; ok: boolean }>();
function sheetOf(up: Riser): HTMLImageElement | null {
  if (!(up in SHEETS)) return null;
  const n = up as Sheeted, had = sheets.get(n);
  if (had) return had.ok ? had.im : null;
  if (typeof Image === 'undefined') return null;
  const q = { im: new Image(), ok: false }, gone = () => { sheets.delete(n); };
  sheets.set(n, q);
  trackAtlas(q.im, SHEETS[n], () => { q.ok = true; }, gone, gone);
  return q.ok ? q.im : null;
}

function pic(name: RingsFrame, i = 0): HTMLCanvasElement | null {
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = RINGS_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY;
  c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  if (!drawFriend(g, name, i, f.w, f.h)) PAINT[name](g, f.w, f.h, i);
  baked.set(key, c);
  return c;
}
/** bake what a stage's rows need as it starts, never in play */
/** the spear, the warning, the splash and the fish in paint (ART-W6), once */
let painted = false;
export function warmRings(ups: Iterable<Riser>): void {
  for (const n of ['warnRing', 'hump', 'crown', 'hop'] as const) for (let i = 0; i < RINGS_FRAMES[n].n; i++) pic(n, i);
  if (!painted) wearFriends(() => { if (!painted) { painted = true; const had = [...baked.keys()]; baked.clear(); for (const k of had) pic(k.slice(0, -1) as RingsFrame, +k.slice(-1)); } });
  for (const u of new Set(ups)) { sheetOf(u); for (let i = 0; i < RINGS_FRAMES[u].n; i++) pic(u, i); }
}
export function paintRings(name: RingsFrame, i: number, g: CanvasRenderingContext2D): void {
  PAINT[name](g, RINGS_FRAMES[name].w, RINGS_FRAMES[name].h, i);
}

const INK = '#232b2e', PALE = '#f3f8f6';
type G = CanvasRenderingContext2D;
const PAINT: Record<RingsFrame, (g: G, w: number, h: number, i: number) => void> = {
  warnRing(g, w, h, i) {
    // (its near side thicker: a ring lying flat, seen from a little over it. The same line at every size: a small one is no thinner)
    const rx = (RING_W[i] / 2), ry = Math.max(5, rx * 0.27);
    const line = (col: string, lw: number, a0 = 0, a1 = 7) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.ellipse(w / 2, h / 2, rx - 3, ry, 0, a0, a1); g.stroke(); };
    line('rgba(28, 36, 40, 0.92)', 7);
    line('rgba(28, 36, 40, 0.92)', 9, 0.3, Math.PI - 0.3);
    line('#ffffff', 3.4);
    line('#ffffff', 5, 0.3, Math.PI - 0.3);
  },
  hump(g, w, h) {
    const top = () => { g.beginPath(); g.moveTo(0, h); g.bezierCurveTo(w * 0.22, h, w * 0.26, 3, w / 2, 3); g.bezierCurveTo(w * 0.74, 3, w * 0.78, h, w, h); };
    top(); g.closePath(); g.fillStyle = '#8b989a'; g.fill();
    top(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    top(); g.strokeStyle = PALE; g.lineWidth = 2.6; g.stroke();
  },
  crown(g, w, h) {
    const tongues: Array<[number, number, number]> = [[-0.42, 0.5, 7], [-0.24, 0.86, 9], [-0.07, 0.62, 8], [0.1, 0.72, 8], [0.26, 0.92, 9], [0.43, 0.46, 7]];
    for (const [u, t, b] of tongues) {
      const x = w / 2 + u * w * 0.62, tx = w / 2 + u * w, ty = h - t * (h - 6);
      g.beginPath(); g.moveTo(x - b, h); g.quadraticCurveTo(x - b * 0.4, h - (h - ty) * 0.55, tx, ty); g.quadraticCurveTo(x + b * 0.7, h - (h - ty) * 0.45, x + b, h); g.closePath();
      g.fillStyle = PALE; g.fill(); g.strokeStyle = 'rgba(35, 43, 46, 0.75)'; g.lineWidth = 1.6; g.stroke();
    }
  },
  hop(g, w, h) {
    g.beginPath(); g.moveTo(w / 2, 1); g.bezierCurveTo(w / 2 + 1, h * 0.4, w - 1, h * 0.5, w - 1, h * 0.68); g.arc(w / 2, h * 0.68, w / 2 - 1, 0, Math.PI); g.bezierCurveTo(1, h * 0.5, w / 2 - 1, h * 0.4, w / 2, 1);
    g.fillStyle = PALE; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke();
  },
  spear(g, w, h) {
    const m = w / 2;
    // the shaft: a dark stick, light along one side, a knot or two
    g.fillStyle = INK; g.fillRect(m - 5, 50, 10, h - 50);
    g.fillStyle = '#7a5433'; g.fillRect(m - 3.4, 50, 6.8, h - 50);
    g.fillStyle = '#a97c4f'; g.fillRect(m - 2.6, 50, 2.2, h - 50);
    g.fillStyle = '#5b3c24'; for (const y of [92, 137, 171]) g.fillRect(m - 3.4, y, 6.8, 3);
    // the blade: a leaf of pale stone, a ridge down its middle
    const blade = () => { g.beginPath(); g.moveTo(m, 2); g.bezierCurveTo(m + 5, 14, m + 13, 24, m + 8, 42); g.lineTo(m + 4, 50); g.lineTo(m - 4, 50); g.lineTo(m - 8, 42); g.bezierCurveTo(m - 13, 24, m - 5, 14, m, 2); g.closePath(); };
    blade(); g.fillStyle = '#c3cfce'; g.fill();
    g.beginPath(); g.moveTo(m, 4); g.bezierCurveTo(m + 5, 14, m + 12, 24, m + 7, 42); g.lineTo(m, 48); g.closePath(); g.fillStyle = '#8d9c9d'; g.fill();
    blade(); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = PALE; g.lineWidth = 1.4; g.beginPath(); g.moveTo(m - 1.5, 9); g.bezierCurveTo(m - 6, 20, m - 9, 28, m - 6, 39); g.stroke();
    // the binding, its two ends loose
    g.fillStyle = INK; g.fillRect(m - 7.5, 47, 15, 15);
    g.fillStyle = '#c99a4a'; for (let k = 0; k < 3; k++) g.fillRect(m - 6.2, 48.6 + k * 4.4, 12.4, 3);
    g.strokeStyle = '#c99a4a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(m + 5, 60); g.quadraticCurveTo(m + 12, 64, m + 10, 74); g.moveTo(m + 4, 61); g.quadraticCurveTo(m + 7, 68, m + 5, 78); g.stroke();
  },
  fish(g, w, h, i) {
    g.save();
    // (going down it is the same fish, head first)
    if (i === 2) { g.translate(w / 2, h / 2); g.rotate(Math.PI); g.translate(-w / 2, -h / 2); }
    const m = w / 2;
    g.lineJoin = 'round';
    // the tail, the fins
    g.fillStyle = '#4f7d78'; g.strokeStyle = INK; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(m - 7, 86); g.quadraticCurveTo(m - 12, 98, m - 27, 109); g.quadraticCurveTo(m - 6, 107, m, 99); g.quadraticCurveTo(m + 6, 107, m + 27, 109); g.quadraticCurveTo(m + 12, 98, m + 7, 86); g.closePath(); g.fill(); g.stroke();
    for (const d of [-1, 1]) { const up = i === 1 ? -14 : 8; g.beginPath(); g.moveTo(m + d * 27, 48); g.quadraticCurveTo(m + d * 47, 48 + up, m + d * 49, 60 + up); g.quadraticCurveTo(m + d * 38, 66 + up * 0.4, m + d * 26, 62); g.closePath(); g.fill(); g.stroke(); }
    // the body: a fat drop, its belly toward us
    const body = () => { g.beginPath(); g.moveTo(m - 15, 7); g.bezierCurveTo(m - 40, 22, m - 39, 66, m - 7, 90); g.lineTo(m + 7, 90); g.bezierCurveTo(m + 39, 66, m + 40, 22, m + 15, 7); g.closePath(); };
    body(); g.fillStyle = '#6aa39a'; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = '#e3dcc0'; g.beginPath(); g.ellipse(m, 60, 19, 36, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(35, 43, 46, 0.35)'; g.lineWidth = 1.6; for (const y of [52, 62, 72]) { g.beginPath(); g.arc(m, y - 10, 15, 0.5, Math.PI - 0.5); g.stroke(); }
    g.restore();
    body(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // the mouth: open wide going up, a small round one as it looks at him
    g.fillStyle = '#5d2430'; g.beginPath(); if (i === 1) g.ellipse(m, 44, 6, 7, 0, 0, 7); else g.ellipse(m, 9, 15, 7, 0, 0, 7); g.fill(); g.lineWidth = 2.6; g.stroke();
    // the eyes, crossed
    for (const d of [-1, 1]) {
      const big = i === 1 ? 11.5 : 9.5;
      g.fillStyle = '#fbfaf2'; g.beginPath(); g.arc(m + d * 13, 27, big, 0, 7); g.fill(); g.lineWidth = 2.4; g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(m + d * 7.5, i === 1 ? 29 : 24, 4.2, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(m + d * 7.5 - 1.3, (i === 1 ? 29 : 24) - 1.4, 1.3, 0, 7); g.fill();
    }
    g.restore();
  },
  // (only until its sheet is here: the fish's own outline)
  piranha(g, w, h, i) { g.translate((w - 104) / 2, 0); PAINT.fish(g, 104, 112, i); },
  // (only until his sheet is here: a plain dark otter's outline, so what can hurt him is never unseen)
  otter(g, w, h, i) {
    g.save();
    if (i === 2) { g.translate(w / 2, 52); g.rotate(Math.PI); g.translate(-w / 2, -52); }
    const m = w / 2;
    g.fillStyle = '#4a3632'; g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(m - 11, 14); g.bezierCurveTo(m - 13, 0, m + 13, 0, m + 11, 14); g.bezierCurveTo(m + 21, 44, m + 20, 74, m + 6, 86); g.lineTo(m, 104); g.lineTo(m - 6, 86); g.bezierCurveTo(m - 20, 74, m - 21, 44, m - 11, 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#cbb8a4'; g.beginPath(); g.ellipse(m, 44, 9, 24, 0, 0, 7); g.fill();
    g.fillStyle = INK; for (const d of [-1, 1]) { g.beginPath(); g.arc(m + d * 4.5, 11, 1.8, 0, 7); g.fill(); }
    g.restore();
  },
};

const put = (ctx: G, name: RingsFrame, x: number, y: number, sx: number, sy = sx, a = 1) => {
  const c = pic(name);
  if (!c || a <= 0) return;
  const f = RINGS_FRAMES[name], was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  ctx.drawImage(c, x - (f.w * sx) / 2, y - f.h * sy, f.w * sx, f.h * sy);
  ctx.globalAlpha = was;
};

/** the ring's own width at each of its sizes (px) */
const RING_W = [22, 44, 66, 88, 110, 130] as const;
/** one ring, `half` px a side, its middle on the water's top at y: the picture of its size, pulled the little way to fit */
function putRing(ctx: G, x: number, y: number, half: number, a: number, flat = 1): void {
  let i = 0;
  while (i < RING_W.length - 1 && RING_W[i + 1] / 2 <= half + 4) i++;
  const c = pic('warnRing', i), f = RINGS_FRAMES.warnRing;
  if (!c || a <= 0) return;
  const s = half / (RING_W[i] / 2), was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  ctx.drawImage(c, x - (f.w * s) / 2, y + 2 - (f.h * flat) / 2, f.w * s, f.h * flat);
  ctx.globalAlpha = was;
}
/** three rings go out, one after another, each opening to the whole width of the gap, over this share of the warning; the first at once */
const WAVES = 3, OPEN = 0.5;
/** the warning at x on water whose top is at y, `u` through it (0..1), `t` s in, its rings opening to `room` px a side */
export function drawWarning(ctx: G, x: number, y: number, u: number, t: number, room: number): void {
  const R = Math.min(room, RINGS_FRAMES.warnRing.w / 2 - 1), narrow = Math.min(1, R / 62);
  // the water's top bulges from the first moment, more and more, and never quite still
  put(ctx, 'hump', x, y + 3, Math.max(0.55, narrow * 1.2), 0.34 + 0.86 * Math.pow(u, 1.4) + 0.05 * Math.sin(t * 19));
  for (let k = 0; k < WAVES; k++) {
    const v = (u - (k / WAVES) * (1 - OPEN * 0.55)) / OPEN;
    if (v < 0 || v >= 1) continue;
    putRing(ctx, x, y, R * (0.3 + 0.7 * Math.sqrt(v)), v < 0.72 ? 1 : (1 - v) / 0.28);
  }
  // drops hop off the middle, higher and higher
  for (let k = 0; k < 3; k++) {
    const v = (t * 2.6 + k * 0.37) % 1, up = (12 + 20 * u) * 4 * v * (1 - v);
    put(ctx, 'hop', x + (k - 1) * 12 * narrow, y - 4 - 14 * u - up, 1.15);
  }
}

/** the frame of a picture for what it is doing */
const FRAME: Record<RingsPhase, number> = { quiet: 0, rings: 0, rise: 0, hang: 1, drop: 2 };
/** what comes up, its top `top` px over the water at y: drawn down to the water's top and no further */
export function drawRiser(ctx: G, up: Riser, x: number, y: number, top: number, phase: RingsPhase, u: number, /** its water alone: its owner draws it himself (6-10) */ wet = false): void {
  if (top <= 0) return;
  const f = RINGS_FRAMES[up], i = Math.min(f.n - 1, FRAME[phase]), h = Math.min(f.h, top);
  const sheet = sheetOf(up);
  if (wet) { /* drawn by its owner */ } else if (sheet) ctx.drawImage(sheet, i * CELL, 0, CELL, h * (CELL / f.h), x - f.w / 2, y - top, f.w, h);
  else { const c = pic(up, i); if (c) ctx.drawImage(c, 0, 0, f.w * DENSITY, h * DENSITY, x - f.w / 2, y - top, f.w, h); }
  // the splash: up round it as it comes, and again as its top goes under
  const s = RISERS[up].half < 14 ? 0.6 : 0.95;
  if (phase === 'rise') put(ctx, 'crown', x, y + 3, s * (0.7 + 0.4 * u), s * (0.5 + u), 1 - 0.3 * u);
  else if (phase === 'hang' && u < 0.4) put(ctx, 'crown', x, y + 3, s * 1.15, s * 1.5 * (1 - u / 0.4), 0.7);
  else if (phase === 'drop' && u > 0.6) put(ctx, 'crown', x, y + 3, s * (0.8 + 0.4 * u), s * ((u - 0.6) / 0.4) * 1.2);
}
/** one plain ring opening where it went under, `u` through (0..1) */
export function drawAfter(ctx: G, x: number, y: number, u: number, room: number): void {
  putRing(ctx, x, y, Math.min(room, RINGS_FRAMES.warnRing.w / 2 - 1) * (0.5 + 0.5 * u), 0.7 * (1 - u), 0.8);
}
