/**
 * wallWaterArt — the green water in the old wall, drawn (wallWater.ts, ENG-W6LEAF). STAND-INS made from pictures the game has, each baked once as the stage
 * starts, through the ONE lookup `waterPic` (a painted frame of the same name drops in there):
 *   the water    World 4's own falling water (falls.webp), its middle only, its whites turned to green light, soft at both sides, thinner, slower
 *   the stone    World 7's old temple wall (temple-walls.webp), a shade darker than what he stands on; never the strip with the sloth's face: in this world a
 *                stone with a face hears him
 *   the channel  that stone, course by course worn back round the water, wet and lit green near it
 * In a frame it is stamps alone: no path, gradient, clip or filter. Both sheets are let go as soon as they are baked from (11 MB and 4 MB decoded).
 */
import { FALL_FRAMES } from './w4FallsData.ts';
import { WALL_WATER, broken, type WallWaterRow } from './wallWater.ts';
import { canvasLost } from './canvasLost.ts';
import type { Platform } from './types.ts';

const URLS = { falls: new URL('../assets/w4/falls.webp', import.meta.url).href, walls: new URL('../assets/w7/temple-walls.webp', import.meta.url).href } as const;
export const WALL_WATER_URLS: readonly string[] = [URLS.falls, URLS.walls];
/** the old wall's strips (temple-walls.json), without the one with a face; each repeats top to bottom and sits beside any other */
const STRIPS = [0, 224, 672, 900] as const, SW = 220, SH = 900;
/** the water's tile is this tall (falls.webp's bodies repeat at it) */
const TH = FALL_FRAMES.fallNarrow.h;
/** how much darker the wall is than what he stands on */
const BACK = 0.34;
type G = CanvasRenderingContext2D;
const sheets: { falls?: HTMLImageElement; walls?: HTMLImageElement } = {};
let asked: Promise<void> | null = null;
/** both sheets in, or on their way; `then` once they are */
export function wallWaterLoad(): Promise<void> {
  return (asked ??= typeof Image === 'undefined' ? Promise.resolve() : Promise.all((['falls', 'walls'] as const).map(async (k) => {
    const im = new Image();
    im.src = URLS[k];
    await im.decode();
    sheets[k] = im;
  })).then(() => undefined, () => { asked = null; }));
}

const baked = new Map<string, HTMLCanvasElement>();
const make = (key: string, w: number, h: number, paint: (g: G) => void): HTMLCanvasElement | null => {
  const had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  paint(g);
  baked.set(key, c);
  return c;
};
const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** its whites to pale moss light, its greys to deep green, its ink kept as ink; `solid` of it left; `fade`: soft at both sides */
const RAMP: ReadonlyArray<readonly [number, number, number, number]> = [[0, 12, 30, 25], [0.3, 24, 62, 50], [0.62, 62, 120, 88], [0.82, 122, 174, 124], [1, 214, 236, 190]];
function greened(g: G, w: number, h: number, solid: number, fade: boolean) {
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const l = Math.min(1, ((p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255) ** 1.35), n = Math.max(1, RAMP.findIndex((q) => q[0] >= l)), lo = RAMP[n - 1], hi = RAMP[n], u = (l - lo[0]) / (hi[0] - lo[0]);
    for (let c = 0; c < 3; c++) p[i + c] = lo[c + 1] + (hi[c + 1] - lo[c + 1]) * u;
    const x = (i / 4) % w, side = Math.min(1, Math.min(x, w - 1 - x) / (w * 0.2));
    p[i + 3] *= solid * (fade ? side * side * (3 - 2 * side) : 1);
  }
  g.putImageData(d, 0, 0);
}
/** its strands made to wander a little from side to side, and the straight light down its middle broken in three places, each at its own height across it: one straight
 *  still stripe read as a beam of light on a small picture (the lead). Whole turns down the tile, so it still repeats */
function wander(g: G, w: number, h: number) {
  const d = g.getImageData(0, 0, w, h), from = new Uint8ClampedArray(d.data), p = d.data, turn = (Math.PI * 2) / h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const by = 5 * Math.sin(y * turn * 2 + x * 0.024) + 3 * Math.sin(y * turn * 5 + 1 - x * 0.041);
      const o = (y * w + x) * 4, sx = Math.max(0, Math.min(w - 1, Math.round(x + by))), q = (y * w + sx) * 4;
      let dim = 0;
      for (const [at, tall] of BREAKS) { const c = at * h + 26 * Math.sin(x * 0.21) + 14 * Math.sin(x * 0.47 + 2), off = Math.abs(((((y - c) % h) + h * 1.5) % h) - h / 2) / tall; if (off < 1) dim = Math.max(dim, Math.min(1, (1 - off) * 2.6)); }
      const mid = Math.max(0, 1 - Math.abs(sx / w - 0.5) / 0.26), k = 1 - 0.52 * dim * Math.min(1, mid * 3);
      p[o] = from[q] * k; p[o + 1] = from[q + 1] * (1 - (1 - k) * 0.72); p[o + 2] = from[q + 2] * (1 - (1 - k) * 0.8); p[o + 3] = from[q + 3];
    }
  }
  g.putImageData(d, 0, 0);
}
/** where the light is broken (a share of the tile) and how tall each break is (px) */
const BREAKS = [[0.14, 46], [0.45, 74], [0.8, 58]] as const;
/** the picture of this name (null: its sheets are not in yet) */
export function waterPic(name: 'water' | 'film' | 'splash0' | 'splash1' | 'mist' | 'drop' | 'thread' | 'strip', i = 0): HTMLCanvasElement | null {
  const had = baked.get(name + i);
  if (had) return had;
  const F = sheets.falls, W = sheets.walls;
  if (name === 'strip') return W ? make(name + i, SW, SH, (g) => { g.drawImage(W, STRIPS[i], 0, SW, SH, 0, 0, SW, SH); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(14, 24, 22, ${BACK})`; g.fillRect(0, 0, SW, SH); }) : null;
  if (name === 'drop') return make(name + i, 12, 16, (g) => { g.beginPath(); g.moveTo(6, 1); g.quadraticCurveTo(12, 9, 6, 15); g.quadraticCurveTo(0, 9, 6, 1); g.fillStyle = '#bfeeb0'; g.fill(); g.strokeStyle = '#1d4a38'; g.lineWidth = 1.4; g.stroke(); });
  if (!F) return null;
  const cut = (f: { x: number; y: number; w: number; h: number }, w: number, h: number, solid: number, fade: boolean, inset = 0) => make(name + i, w, h, (g) => { g.drawImage(F, f.x + f.w * inset, f.y, f.w * (1 - 2 * inset), f.h, 0, 0, w, h); greened(g, w, h, solid, fade); });
  if (name === 'water') {
    const f = FALL_FRAMES[(['fallNarrow', 'fallMedium', 'fallWide'] as const)[i]];
    return make(name + i, f.w, TH, (g) => { g.drawImage(F, f.x, f.y, f.w, f.h, 0, 0, f.w, TH); greened(g, f.w, TH, 0.94, false); wander(g, f.w, TH); });
  }
  if (name === 'film') return cut(FALL_FRAMES.fallWide, 240, TH, 0.3, true, 0.2);
  // (a dribble off a ledge's end: the ragged side of the narrow fall, thinning away to nothing)
  if (name === 'thread') return make(name + i, 40, 150, (g) => {
    const f = FALL_FRAMES.fallNarrow, s = g.createLinearGradient(0, 0, 0, 150);
    g.drawImage(F, f.x + 100, f.y + 190, 62, 230, 0, 0, 40, 150); greened(g, 40, 150, 0.95, true);
    s.addColorStop(0, '#000'); s.addColorStop(0.35, '#000'); s.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = s; g.fillRect(0, 0, 40, 150);
  });
  if (name === 'mist') return cut(FALL_FRAMES.mist1, 242, 95, 0.5, false);
  return cut(FALL_FRAMES[name === 'splash0' ? 'splash1' : 'splash2'], 254, 92, 0.92, true);
}
/** which strip stands with its left side at x: by its place in the world, so no two beside each other are the same, whichever water's stone they are */
const stripAt = (x: number): number => ((Math.round(x / SW) % 4) + 4) % 4;

/** THE CHANNEL: the old stone either side worn back round the water course by course, wet and green near it; repeats top to bottom with the wall */
function channel(w: WallWaterRow): HTMLCanvasElement | null {
  const wide = w.x1 - w.x0, E = WALL_WATER.edge, A = stripAt(w.x0 - E), B = stripAt(w.x1), a = waterPic('strip', A), b = waterPic('strip', B), key = `channel${A}${B}:${wide}`, had = baked.get(key);
  if (had) return had;
  if (!a || !b) return null;
  return make(key, wide + 2 * E, SH, (g) => {
    g.drawImage(a, 0, 0); g.drawImage(b, E + wide, 0);
    // (wet: darker close to it, and its green light on the stone, both gone before the stone's far side)
    for (const d of [-1, 1]) {
      const at = d < 0 ? E : E + wide, x = d < 0 ? 0 : at, wet = g.createLinearGradient(at, 0, at + d * 130, 0), lit = g.createLinearGradient(at, 0, at + d * 170, 0);
      wet.addColorStop(0, 'rgba(5, 20, 18, 0.62)'); wet.addColorStop(0.35, 'rgba(5, 20, 18, 0.36)'); wet.addColorStop(1, 'rgba(5, 20, 18, 0)');
      lit.addColorStop(0, 'rgba(126, 196, 124, 0.3)'); lit.addColorStop(0.4, 'rgba(116, 186, 120, 0.12)'); lit.addColorStop(1, 'rgba(116, 186, 120, 0)');
      g.fillStyle = wet; g.fillRect(x, 0, E, SH); g.fillStyle = lit; g.fillRect(x, 0, E, SH);
      // (where it seeps over the stone's lip: short wet runs close beside it, fading out below)
      for (let k = 0; k < 7; k++) {
        const rx = at + d * (18 + 26 * hash(k * 2.3 + d)), rh = 26 + 44 * hash(k * 9.7), ry = (SH - rh) * hash(k * 6.1 + d * 3), r = g.createLinearGradient(0, ry, 0, ry + rh);
        r.addColorStop(0, 'rgba(190, 224, 172, 0.26)'); r.addColorStop(1, 'rgba(190, 224, 172, 0)');
        g.fillStyle = r; g.fillRect(rx, ry, 2, rh);
      }
    }
    // (how far each course has worn back into the stone, or still stands out over the water; the last meets the first)
    const cuts: Array<{ y: number; h: number; l: number; r: number }> = [];
    for (let y = 0, k = 0; y < SH; k++) { const h = Math.min(SH - y, 54 + 62 * hash(k * 3.7 + wide)), left = SH - y - h < 40 ? SH - y : h; cuts.push({ y, h: left, l: -4 + 15 * hash(k * 5.1 + 2), r: -4 + 15 * hash(k * 7.9 + 4) }); y += left; }
    const film = waterPic('film');
    for (const c of cuts) {
      const x0 = E - c.l, x1 = E + wide + c.r;
      g.fillStyle = '#0d1614'; g.beginPath(); g.roundRect(x0 - 3, c.y - 1.5, x1 - x0 + 6, c.h + 3, 7); g.fill();
      const b2 = g.createLinearGradient(x0, 0, x1, 0);
      b2.addColorStop(0, '#0a1a17'); b2.addColorStop(0.5, '#1a3b30'); b2.addColorStop(1, '#0a1a17');
      g.fillStyle = b2; g.fillRect(x0, c.y, x1 - x0, c.h);
      // (the worn corner takes a little light)
      g.fillStyle = 'rgba(168, 206, 150, 0.34)'; g.fillRect(x0 - 5, c.y + 8, 2, c.h - 16); g.fillRect(x1 + 3, c.y + 8, 2, c.h - 16);
    }
    // (and the thin wet film down the back of it, which does not run)
    if (film) for (let y = 0; y < SH; y += TH) g.drawImage(film, E, y, wide, TH);
  });
}
/** THE OLD WALL'S OWN END, against the open air: its last courses broken back, each its own way, with the painted ink along the break: a strip cut by a ruler stood in the sky.
 *  `x` its outer side, `d` 1: the stone goes on to the right of it. Repeats top to bottom with the wall */
const END = 64;
/** whether this side of a row reaches past the channel's own stone far enough to have an end of its own */
const ends = (reach: number): boolean => reach > WALL_WATER.edge + END;
function wallEnd(x: number, d: 1 | -1): HTMLCanvasElement | null {
  const at = Math.round(d > 0 ? x : x - END), turn = ((at % (SW * 4)) + SW * 4) % (SW * 4), key = `end${turn}:${d}`, had = baked.get(key);
  if (had) return had;
  const from = Math.floor(turn / SW) * SW, a = waterPic('strip', stripAt(from)), b = waterPic('strip', stripAt(from + SW));
  if (!a || !b) return null;
  return make(key, END, SH, (g) => {
    g.drawImage(a, from - turn, 0); g.drawImage(b, from + SW - turn, 0);
    // (from its top down: how far each course is broken back, its face a little out of true, its corners knocked off; the last meets the first)
    const line: Array<[number, number]> = [];
    for (let y = 0, k = 0; y < SH; k++) {
      const h = SH - y < 84 ? SH - y : 44 + 40 * hash(k * 3.1 + turn), back = 5 + (k % 2 ? 24 : 0) + 18 * hash(k * 7.3 + turn + d), lean = 5 * (hash(k * 1.9 + turn) - 0.5);
      line.push([back + 5, y + 1], [back, y + 7], [back + lean, y + h * 0.55], [back + lean + 1, y + h - 8], [back + lean + 6, y + h - 1]);
      y += h;
    }
    const px = (q: readonly [number, number]): [number, number] => [d > 0 ? q[0] : END - q[0], q[1]], out = d > 0 ? -4 : END + 4, first = px(line[0]), last = px(line[line.length - 1]);
    const path = () => { g.beginPath(); g.moveTo(first[0], -4); for (const q of line) g.lineTo(...px(q)); g.lineTo(last[0], SH + 4); };
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; path(); g.lineTo(out, SH + 4); g.lineTo(out, -4); g.closePath(); g.fill();
    // (its ink lies on the stone alone; inside it the broken side is in shade)
    g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; path();
    g.strokeStyle = 'rgba(8, 14, 13, 0.3)'; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#14201c'; g.lineWidth = 5; g.stroke();
  });
}
/** THE BROKEN CROWN over a row's top (wallWater.ts `crown`): the same strips as the wall under it, its upper line fallen in steps from both sides to the middle */
function wallCrown(w: WallWaterRow): HTMLCanvasElement | null {
  const c = w.crown!, wide = Math.round(c.x1 - c.x0), key = `crown${Math.round(c.x0)}:${wide}:${c.h}`, had = baked.get(key);
  if (had) return had;
  if (!waterPic('strip', 0)) return null;
  return make(key, wide, c.h, (g) => {
    // (its courses go on from the wall's: the strips count their rows from the world's own zero)
    const foot = (((w.top % SH) + SH) % SH) - c.h;
    for (let x = Math.floor(c.x0 / SW) * SW; x < c.x1; x += SW) for (const y of [-foot, -foot - SH]) g.drawImage(waterPic('strip', stripAt(x))!, x - c.x0, y);
    const line: Array<[number, number]> = [];
    for (let x = 0, k = 0; x < wide; k++) {
      const s = 34 + 30 * hash(k * 4.7 + wide), side = Math.min(1, Math.abs((x + s / 2) / wide - 0.5) / 0.5), y = Math.max(6 + (c.h - 40) * (1 - side) ** 0.8 * 0.8 + 26 * hash(k * 2.9 + 1), c.fall ? c.h * (1 - (x + s / 2) / c.fall) : 0);
      line.push([x, y + 4], [x + 5, y], [Math.min(wide, x + s - 6), y + 5 * (hash(k * 8.3) - 0.5)], [Math.min(wide, x + s), y + 6]); x += s;
    }
    const path = () => { g.beginPath(); g.moveTo(-6, line[0][1]); for (const q of line) g.lineTo(q[0], q[1]); g.lineTo(wide + 6, line[line.length - 1][1]); };
    g.globalCompositeOperation = 'destination-out'; path(); g.lineTo(wide + 6, -6); g.lineTo(-6, -6); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; path(); g.strokeStyle = 'rgba(8, 14, 13, 0.3)'; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#14201c'; g.lineWidth = 5; g.stroke();
  });
}
/** THE SHADE UNDER A LEDGE this wide: darkest at its foot and gone below; it frays out sideways, never a straight edge, and two threads of water cross it */
const SHADE = { h: 124, fray: 14 } as const;
function shade(wide: number): HTMLCanvasElement | null {
  const n = Math.round(wide), W = n + 2 * SHADE.fray, H = SHADE.h;
  return make(`shade${n}`, W, H, (g) => {
    const d = g.createImageData(W, H), p = d.data, smooth = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
    for (let y = 0; y < H; y++) {
      // (each side's edge wanders in and out by itself, further in the lower it is)
      const l = SHADE.fray + 7 * Math.sin(y * 0.11 + n) + 4 * Math.sin(y * 0.29) + y * 0.09, r = W - SHADE.fray - 7 * Math.sin(y * 0.13 + 2) - 4 * Math.sin(y * 0.23 + n) - y * 0.09;
      const t1 = W * 0.31 + 5 * Math.sin(y * 0.07 + n), t2 = W * 0.68 + 6 * Math.sin(y * 0.06 + 3);
      for (let x = 0; x < W; x++) {
        const side = smooth((x - l + 9) / 18) * smooth((r + 9 - x) / 18), thread = 1 - 0.62 * Math.max(0, 1 - Math.abs(x - t1) / 3.2) * smooth(y / 16) - 0.5 * Math.max(0, 1 - Math.abs(x - t2) / 2.4) * smooth(y / 26);
        // (no longer everywhere the same either: it hangs lower in some places)
        const low = H * (0.72 + 0.2 * Math.sin(x * 0.09 + n) + 0.08 * Math.sin(x * 0.27)), o = (y * W + x) * 4;
        p[o] = 8; p[o + 1] = 22; p[o + 2] = 18; p[o + 3] = 235 * side * thread * (1 - smooth(y / Math.max(30, Math.min(H, low))) ** 0.8);
      }
    }
    g.putImageData(d, 0, 0);
  });
}
const ALL = ['water0', 'water1', 'water2', 'film0', 'splash00', 'splash10', 'mist0', 'drop0', 'thread0', 'strip0', 'strip1', 'strip2', 'strip3'] as const;
/** bake all a stage's water needs (its sheets are in), then let both sheets go */
export function warmWallWater(rows: readonly WallWaterRow[], ledges: ReadonlyArray<readonly Platform[]> = []): void {
  if (!ALL.every((k) => baked.has(k)) && (!sheets.falls || !sheets.walls)) return;
  for (const k of ALL) waterPic(k.slice(0, -1) as Parameters<typeof waterPic>[0], Number(k.slice(-1)));
  rows.forEach((w, i) => { channel(w); if (w.crown) wallCrown(w); if (ends(w.stone?.[0] ?? 0)) wallEnd(w.x0 - w.stone![0], 1); if (ends(w.stone?.[1] ?? 0)) wallEnd(w.x1 + w.stone![1], -1); for (const q of ledges[i] ?? []) { const { a, b } = broken(w, q); shade(b - a); } });
  delete sheets.falls; delete sheets.walls;
}
let tended = 0;
/** ONE baked picture looked at a frame, in turn: one the phone has taken back (canvasLost.ts) is let go, and made again from its sheets */
export function tendWallWater(rows: readonly WallWaterRow[], ledges: ReadonlyArray<readonly Platform[]>): void {
  if (!baked.size) return;
  const keys = tended % 30 === 0 || !tendKeys.length ? (tendKeys = [...baked.keys()]) : tendKeys, key = keys[tended++ % keys.length], c = baked.get(key);
  if (!c || !canvasLost(c, `wall water ${key}`)) return;
  baked.delete(key); tendKeys = []; asked = null;
  void wallWaterLoad().then(() => warmWallWater(rows, ledges));
}
let tendKeys: string[] = [];
/** (TEST) the baked pictures by name */
export const wallWaterBaked = (): ReadonlyMap<string, HTMLCanvasElement> => baked;
export const wallWaterReady = (): boolean => baked.has('water0') && baked.has('strip0');

/** a picture repeated down x..x+w from `y0` to `y1`, its rows counted from `from` (so it runs): only what is in the view */
function down(ctx: G, p: HTMLCanvasElement, x: number, w: number, tall: number, from: number, y0: number, y1: number) {
  const k = p.height / tall;
  for (let y = y0 - ((((y0 - from) % tall) + tall) % tall); y < y1; y += tall) {
    const a = Math.max(y, y0), b = Math.min(y + tall, y1);
    if (b > a) ctx.drawImage(p, 0, (a - y) * k, p.width, (b - a) * k, x, a, w, b - a);
  }
}
export interface Seen { x0: number; x1: number; y0: number; y1: number }
/** the old stone and the channel in it */
export function drawOldWall(ctx: G, w: WallWaterRow, v: Seen): void {
  const c = channel(w), E = WALL_WATER.edge, y0 = Math.max(w.top, v.y0), y1 = Math.min(w.bottom, v.y1), [L, R] = w.stone ?? [0, 0];
  if (w.crown && w.top > v.y0 && w.top - w.crown.h < v.y1) { const k = wallCrown(w); if (k) ctx.drawImage(k, w.crown.x0, w.top - w.crown.h, k.width, k.height + 0.5); }
  if (!c || y1 <= y0) return;
  // (the channel's own worn stone, no further than the row's stone reaches: unset, its lit edge alone)
  const l = Math.min(E, L || 40), r = Math.min(E, R || 40), wide = w.x1 - w.x0;
  for (let y = y0 - (((y0 % SH) + SH) % SH); y < y1; y += SH) { const a = Math.max(y, y0), b = Math.min(y + SH, y1); ctx.drawImage(c, E - l, a - y, wide + l + r, b - a, w.x0 - l, a, wide + l + r, b - a); }
  const far = w.x1 + R - (ends(R) ? END : 0), near = w.x0 - L + (ends(L) ? END : 0);
  for (let x = w.x1 + E; x < far; x += SW) strip(ctx, waterPic('strip', stripAt(x)), x, Math.min(SW, far - x), 0, y0, y1, v);
  for (let x = w.x0 - E - SW; x + SW > near; x -= SW) { const off = Math.max(0, near - x); strip(ctx, waterPic('strip', stripAt(x)), x + off, SW - off, off, y0, y1, v); }
  if (ends(R)) strip(ctx, wallEnd(w.x1 + R, -1), far, END, 0, y0, y1, v);
  if (ends(L)) strip(ctx, wallEnd(w.x0 - L, 1), w.x0 - L, END, 0, y0, y1, v);
}
function strip(ctx: G, p: HTMLCanvasElement | null, x: number, wide: number, sx: number, y0: number, y1: number, v: Seen) {
  if (!p || x > v.x1 || x + wide < v.x0) return;
  for (let y = y0 - (((y0 % SH) + SH) % SH); y < y1; y += SH) { const a = Math.max(y, y0), b = Math.min(y + SH, y1); ctx.drawImage(p, sx, a - y, wide, b - a, x, a, wide, b - a); }
}
/** the water, and where the ledges break it */
export function drawWallWater(ctx: G, w: WallWaterRow, ledges: readonly Platform[], t: number, v: Seen): void {
  const wide = w.x1 - w.x0, p = waterPic('water', wide > 200 ? 2 : wide > 120 ? 1 : 0), y0 = Math.max(w.top, v.y0), y1 = Math.min(w.bottom, v.y1);
  if (!p || y1 <= y0) return;
  // (one body with a torn edge at either side, running into the dark of its channel)
  const body = wide * 0.94, k = body / p.width;
  down(ctx, p, w.x0 + (wide - body) / 2, body, TH * k * 1.5, t * WALL_WATER.speed + w.x0, y0, y1);
  for (const q of ledges) {
    if (q.broken || q.y > v.y1 + 40 || q.y + q.height + 180 < v.y0) continue;
    const { a, b } = broken(w, q), foot = q.y + q.height, sh = shade(b - a), th = waterPic('thread');
    if (b - a < WALL_WATER.into) continue;
    if (sh) { const h = Math.min(SHADE.h, w.bottom - foot); ctx.drawImage(sh, 0, 0, sh.width, h, a - SHADE.fray, foot, b - a + 2 * SHADE.fray, h); }
    // (what runs off the ledge's own ends, where they stand in the water)
    if (th) for (const [x, on] of [[a - 9, q.x > w.x0 + 4], [b - 9, q.x + q.width < w.x1 - 4]] as const) if (on) ctx.drawImage(th, x, q.y + 6, 18, Math.min(w.bottom - q.y - 6, q.height + 48 + 9 * Math.sin(t * 5.3 + x)));
  }
}
/** the splash on every ledge that breaks it, and at its foot: over the ledge's top, behind him */
export function drawWallSplash(ctx: G, w: WallWaterRow, ledges: readonly Platform[], t: number, v: Seen): void {
  for (const q of ledges) if (!q.broken && q.y > v.y0 - 20 && q.y < v.y1 + 60) { const { a, b } = broken(w, q); if (b - a >= WALL_WATER.into) splash(ctx, (a + b) / 2, q.y + 5, b - a + 26, 0.8, t, q.id); }
  if (w.foot === 'pool' && w.bottom < v.y1 + 60 && w.bottom > v.y0 - 20) {
    const m = waterPic('mist'), A = ctx.globalAlpha, wide = w.x1 - w.x0;
    splash(ctx, (w.x0 + w.x1) / 2, w.bottom + 8, wide + 50, 1.1, t, 7);
    if (m) { ctx.globalAlpha = A * (0.55 + 0.12 * Math.sin(t * 0.9)); ctx.drawImage(m, w.x0 - 60 + 8 * Math.sin(t * 0.6), w.bottom - 40, wide + 120, 58); ctx.globalAlpha = A; }
  }
}
function splash(ctx: G, x: number, y: number, wide: number, size: number, t: number, id: number) {
  const p = waterPic(Math.floor(t * 5 + id * 0.7) % 2 ? 'splash1' : 'splash0'), d = waterPic('drop'), h = 30 * size * (1 + 0.07 * Math.sin(t * 9 + id));
  if (p) ctx.drawImage(p, x - wide / 2, y - h, wide, h);
  // (four drops thrown up off it, each on its own beat)
  if (d) for (let k = 0; k < 4; k++) {
    const u = (t * (1.3 + 0.2 * k) + hash(k * 3.3 + id)) % 1, side = k % 2 ? 1 : -1, s = (7 - k * 0.7) * size;
    ctx.drawImage(d, x + side * (wide * 0.14 + (10 + 9 * k) * u) - s / 2, y - h * 0.5 - (90 * u - 100 * u * u) * size, s, s * 1.33);
  }
}
