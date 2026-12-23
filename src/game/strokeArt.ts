/**
 * strokeArt — HIS CLIMB PAINTS THE PICTURE, drawn (stroke.ts; ENG-W6STROKE). Every picture is a NAMED STAND-IN (INK_FRAMES, one lookup) cut from
 * Matt's own World 6 sheets, baked once at the size it is drawn, in ink and in colour. No frame makes a gradient, a filter, a clip or a readback
 * (PERFORMANCE-RULES §2). What a frame costs: one small sheet of paper stretched over the view (or a plain fill), the roots in view, his line.
 *
 * THE PAPER lies over the forest. It is one small sheet for the whole climb (SHEET px of world to a texel), and colour is let in by pressing soft
 * dabs OUT of it: the forest is never drawn twice, and not at all where the paper is still solid (stroke.ts PaperGrid, backdropOpen.ts).
 */
import { trackAtlas } from './atlasLoader.ts';
import { STROKE, type InkClimb, type InkRoot, type StrokeLine } from './stroke.ts';

type Ctx = CanvasRenderingContext2D;
export const INK = { paper: '#e4e1da', blotch: ['#d9d5cc', '#eeece6'], ink: '#24222b', streak: 'rgba(255, 250, 235, 0.5)' } as const;
/** his line's colour from the foot of the climb to its top */
export const HUES: ReadonlyArray<readonly [number, number, number]> = [[96, 78, 158], [150, 74, 140], [206, 92, 98], [232, 142, 72], [244, 196, 82]];
export const HUE_STEPS = 60;
const hueNames = Array.from({ length: HUE_STEPS + 1 }, (_, i) => {
  const u = (i / HUE_STEPS) * (HUES.length - 1), k = Math.min(HUES.length - 2, Math.floor(u)), f = u - k, a = HUES[k], b = HUES[k + 1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(', ')})`;
});
/** the same hues, deep: his line over its own wash, in the look back */
export const deepAt = (u: number): string => deepNames[Math.max(0, Math.min(HUE_STEPS, Math.round(u * HUE_STEPS)))];
const deepNames = hueNames.map((c) => `rgb(${c.slice(4, -1).split(', ').map((v) => Math.round(+v * 0.52)).join(', ')})`);
/** the hue `u` (0 the foot, 1 the top) of the climb */
export const hueAt = (u: number): string => hueNames[Math.max(0, Math.min(HUE_STEPS, Math.round(u * HUE_STEPS)))];

/** world px to one texel of the paper */
export const SHEET = 8;
const canvas = (w: number, h: number): HTMLCanvasElement | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
};
/** a steady scatter: the same number for the same i */
const rnd = (i: number): number => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ───────────── the roots: ink and colour
const SHEETS = {
  set: new URL('../assets/w6/ledges.webp', import.meta.url).href,
  d: new URL('../assets/w6to10/props-made/w6d.webp', import.meta.url).href,
} as const;
/** each stand-in by name: its sheet and frame, where its walkable top is (px down the frame), how much wider than its root it is drawn */
export const INK_FRAMES = {
  shelf: { sheet: 'set', x: 0, y: 0, w: 600, h: 200, top: 12.2, over: 1.12, what: 'a mossy root shelf, its own roots running on below' },
  plank: { sheet: 'set', x: 0, y: 770, w: 600, h: 200, top: 51.3, over: 1.0, what: 'a wedged branch' },
  arch: { sheet: 'd', x: 0, y: 0, w: 469, h: 305, top: 8, over: 1.06, what: 'a root arch' },
  climb: { sheet: 'set', x: 54, y: 631, w: 62, h: 120, top: 0, over: 1, what: 'a climbing root, laid again and again' },
} as const;
export type InkFrame = keyof typeof INK_FRAMES;
/** a climbing root's width, and one laid length of it (px) */
export const CLIMB = { w: 44, len: 85 } as const;
/** a picture is baked at this many px to a world px (the game's own screen at its sharpest is a little under 2) */
const DENSE = 1.6;
const imgs: Partial<Record<keyof typeof SHEETS, HTMLImageElement>> = {}, ready = new Set<string>();
function load(s: keyof typeof SHEETS): boolean {
  if (!imgs[s] && typeof Image !== 'undefined') {
    const im = (imgs[s] = new Image());
    trackAtlas(im, SHEETS[s], () => ready.add(s), () => { delete imgs[s]; }, () => { delete imgs[s]; ready.delete(s); });
  }
  return ready.has(s);
}
export const inkReady = (): boolean => (Object.keys(SHEETS) as Array<keyof typeof SHEETS>).map(load).every(Boolean);

/**
 * INK MADE FROM THE PAINT, once, as it is baked: the same drawing in brush and ink. Its own darkest lines stay black, its middle goes to a wash and
 * its lights to thin gray, by the picture's own spread of light and dark, so any painted frame gives its ink without being painted twice.
 * It reads pixels, so on a canvas of its own, never one a frame draws (PERFORMANCE-RULES §2.9). false: no pixels to be had
 */
export function inkOf(from: HTMLCanvasElement, to: Ctx): boolean {
  const c = canvas(from.width, from.height), g = c?.getContext('2d', { willReadFrequently: true });
  if (!c || !g) return false;
  g.drawImage(from, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, hist = new Uint32Array(256);
  let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { hist[(d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) >> 8]++; n++; }
  const at = (u: number) => { let k = 0, sum = 0; while (k < 255 && (sum += hist[k]) < n * u) k++; return k; };
  const lo = at(0.12), hi = Math.max(lo + 24, at(0.97));
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const u = Math.max(0, Math.min(1, (((d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) >> 8) - lo) / (hi - lo))), v = u * u * 0.62;
    for (let k = 0; k < 3; k++) d[i + k] = INK_RGB[k] + (PAPER_RGB[k] - INK_RGB[k]) * v;
  }
  g.putImageData(im, 0, 0);
  to.drawImage(c, 0, 0);
  c.width = c.height = 0;
  return true;
}
const INK_RGB = [30, 28, 38], PAPER_RGB = [228, 225, 218];

interface Pair { ink: HTMLCanvasElement; paint: HTMLCanvasElement; w: number; h: number; top: number }
const pairs = new Map<string, Pair>();
/** a stand-in `w` px wide in the world, in ink and in colour (made once a size, sizes in steps of 40 px) */
function pairOf(name: InkFrame, w: number): Pair | null {
  const f = INK_FRAMES[name], key = `${name}:${Math.round(w)}`, had = pairs.get(key);
  if (had) return had;
  if (!load(f.sheet)) return null;
  const k = w / f.w, paint = canvas(w * DENSE, f.h * k * DENSE), ink = canvas(w * DENSE, f.h * k * DENSE);
  const a = paint?.getContext('2d'), b = ink?.getContext('2d');
  if (!paint || !ink || !a || !b) return null;
  a.imageSmoothingQuality = 'high';
  a.drawImage(imgs[f.sheet]!, f.x, f.y, f.w, f.h, 0, 0, paint.width, paint.height);
  if (!inkOf(paint, b)) return null;
  const p = { ink, paint, w, h: f.h * k, top: f.top * k };
  pairs.set(key, p);
  return p;
}
export function freeInk(): void {
  for (const p of pairs.values()) p.ink.width = p.paint.width = 0;
  pairs.clear();
}
export const inkBytes = (): number => [...pairs.values()].reduce((n, p) => n + p.ink.width * p.ink.height * 8, 0);

/** one laid piece of root: what it is, where, and how much colour it has (0 ink, 1 painted). `mid` is where his line has to come near */
export interface InkPiece { name: InkFrame; x: number; y: number; w: number; h: number; pic: number; k: number; on: boolean; mx0: number; mx1: number; my: number; put?: true }
/** a row's roots as pieces: a long root is several pictures side by side, a climb one picture a length */
export function inkPieces(roots: readonly InkRoot[], climbs: readonly InkClimb[]): InkPiece[] {
  const out: InkPiece[] = [];
  for (const c of climbs) {
    const n = Math.max(1, Math.round((c.bottom + 30 - c.top) / CLIMB.len)), h = (c.bottom + 30 - c.top) / n;
    for (let i = 0; i < n; i++) out.push({ name: 'climb', x: c.x - CLIMB.w / 2, y: c.top + i * h, w: CLIMB.w, h: h + 0.6, pic: CLIMB.w, k: 0, on: false, mx0: c.x, mx1: c.x, my: c.top + (i + 0.5) * h });
  }
  for (const r of roots) {
    const name = r.look ?? 'shelf', f = INK_FRAMES[name], w = r.x1 - r.x0, n = Math.max(1, Math.round(w / 330)), one = w / n, pic = Math.ceil((one * f.over) / 40) * 40;
    for (let i = 0; i < n; i++) {
      const m = r.x0 + (i + 0.5) * one, k = pic / f.w;
      out.push({ name, x: m - pic / 2, y: r.y - f.top * k, w: pic, h: f.h * k, pic, k: 0, on: false, mx0: r.x0 + i * one, mx1: r.x0 + (i + 1) * one, my: r.y });
    }
  }
  return out;
}
type View = { x0: number; x1: number; y0: number; y1: number };
/** the pieces in view; ink, painted, or for a moment one coming in over the other */
export function drawInk(ctx: Ctx, all: readonly InkPiece[], v: View): void {
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  for (const p of all) {
    if (p.x > v.x1 || p.x + p.w < v.x0 || p.y > v.y1 || p.y + p.h < v.y0) continue;
    const pic = pairOf(p.name, p.pic);
    if (!pic) continue;
    if (p.k < 1) ctx.drawImage(pic.ink, p.x, p.y, p.w, p.h);
    if (p.k > 0) {
      if (p.k < 1) ctx.globalAlpha = p.k;
      ctx.drawImage(pic.paint, p.x, p.y, p.w, p.h);
      ctx.globalAlpha = 1;
    }
  }
  ctx.imageSmoothingQuality = q;
}
/** every size the pieces need, baked before play */
export function warmInk(all: readonly InkPiece[]): void { if (inkReady()) for (const p of all) pairOf(p.name, p.pic); }

// ───────────── the paper
/** a soft brush's print, `r` texels round, its rim uneven as wet paper takes it. `col`: a wash of that colour; none: a hole */
function print(r: number, seed: number, col?: string): HTMLCanvasElement | null {
  const c = canvas(r * 2 + 4, r * 2 + 4), g = c?.getContext('2d');
  if (!c || !g) return null;
  const m = r + 2;
  // (a round heart, and small pools all round its rim: an edge that ran and dried, not a mist)
  for (let i = 0; i < 34; i++) {
    const a = (i / 33) * Math.PI * 2 + rnd(seed + i) * 0.3, b = i ? r * (0.17 + 0.15 * rnd(seed + 80 + i)) : r * 0.84, d = i ? r * 0.97 - b * (1 + 0.55 * rnd(seed + 40 + i)) : 0, x = m + Math.cos(a) * d, y = m + Math.sin(a) * d;
    const w = g.createRadialGradient(x, y, 0, x, y, b);
    w.addColorStop(0, 'rgba(0, 0, 0, 1)'); w.addColorStop(i ? 0.3 : 0.72, 'rgba(0, 0, 0, 1)'); w.addColorStop(i ? 0.68 : 0.88, 'rgba(0, 0, 0, 0.42)'); w.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = w;
    g.fillRect(x - b, y - b, b * 2, b * 2);
  }
  if (col) { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); }
  return c;
}
const PRINTS = 4;
export interface Dab { x: number; y: number; age: number }

/** THE SHEET: one small picture of the paper for the whole climb. 'patch' presses holes in it, 'band' lays washes on it */
export class PaperSheet {
  readonly cv: HTMLCanvasElement | null;
  private readonly g: Ctx | null;
  private readonly prints: Array<HTMLCanvasElement | null>;
  private readonly washes: Array<Array<HTMLCanvasElement | null>>;
  readonly r: number;
  constructor(w: number, h: number, private readonly row: { top: number; foot: number }, private readonly wash: boolean) {
    this.cv = canvas(w / SHEET + 1, h / SHEET + 1);
    this.g = this.cv?.getContext('2d') ?? null;
    this.r = (wash ? STROKE.band : STROKE.round) / SHEET;
    this.prints = wash ? [] : Array.from({ length: PRINTS }, (_, i) => print(this.r, i * 200));
    this.washes = wash ? Array.from({ length: 6 }, (_, j) => Array.from({ length: 2 }, (_, i) => print(this.r, i * 200 + j, hueAt(j / 5)))) : [];
    const g = this.g, cv = this.cv;
    if (!g || !cv) return;
    g.fillStyle = INK.paper;
    g.fillRect(0, 0, cv.width, cv.height);
    // (the paper's own unevenness: broad and faint)
    for (let i = 0; i < 90; i++) {
      const s = (120 + rnd(i) * 310) / SHEET, x = rnd(i + 300) * cv.width, y = rnd(i + 600) * cv.height, b = g.createRadialGradient(x, y, 0, x, y, s), col = INK.blotch[i % 2];
      b.addColorStop(0, `${col}8c`); b.addColorStop(1, `${col}00`);
      g.fillStyle = b;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  }
  get bytes(): number { return this.cv ? this.cv.width * this.cv.height * 4 : 0; }
  /** a dab soaks in: `u` 0..1 through it, asked once a frame while it does */
  press(d: Dab, u: number, i: number) {
    const g = this.g;
    if (!g) return;
    const s = 0.45 + 0.55 * u * (2 - u), pic = this.wash ? this.washes[Math.max(0, Math.min(5, Math.round(((this.row.foot - d.y) / (this.row.foot - this.row.top)) * 5)))][i % 2] : this.prints[i % PRINTS];
    if (!pic) return;
    const w = pic.width * s;
    g.globalCompositeOperation = this.wash ? 'source-over' : 'destination-out';
    g.globalAlpha = this.wash ? 0.035 : u >= 1 ? 1 : 0.16;
    if (!this.wash || u < 1) g.drawImage(pic, d.x / SHEET - w / 2, d.y / SHEET - w / 2, w, w);
    g.globalAlpha = 1;
  }
  /** the paper over the view (view px): its texels spread smooth */
  draw(ctx: Ctx, x: number, y: number, vw: number, vh: number) {
    const cv = this.cv;
    if (!cv) return;
    const q = ctx.imageSmoothingQuality, sx = Math.max(0, x / SHEET), sy = Math.max(0, y / SHEET), sw = Math.min(cv.width - sx, vw / SHEET), sh = Math.min(cv.height - sy, vh / SHEET);
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(cv, sx, sy, sw, sh, sx * SHEET - x, sy * SHEET - y, sw * SHEET, sh * SHEET);
    ctx.imageSmoothingQuality = q;
  }
  free() { if (this.cv) this.cv.width = this.cv.height = 0; }
}

/** 'storey': the soft foot of the paper as its front goes up, one strip laid across the view */
const FRONT = { w: 512, h: 64, tall: 190 } as const;
let front: HTMLCanvasElement | null = null;
export function warmFront(): void {
  if (front) return;
  front = canvas(FRONT.w, FRONT.h);
  const g = front?.getContext('2d');
  if (!g) return;
  for (let x = 0; x < FRONT.w; x += 2) {
    const a = (x / FRONT.w) * Math.PI * 2, e = FRONT.h * (0.55 + 0.2 * Math.sin(a * 3) + 0.1 * Math.sin(a * 7 + 1) + 0.06 * Math.sin(a * 17 + 2)), s = g.createLinearGradient(0, 0, 0, e);
    s.addColorStop(0, `${INK.paper}ff`); s.addColorStop(0.35, `${INK.paper}e0`); s.addColorStop(1, `${INK.paper}00`);
    g.fillStyle = s;
    g.fillRect(x, 0, 2, e);
  }
}
/** 'storey': paper from the top of the view down to the front (world `at`), its soft foot under it */
export function drawStorey(ctx: Ctx, at: number, x: number, y: number, vw: number, vh: number): void {
  const h = Math.min(vh, at - y);
  if (h > 0) { ctx.fillStyle = INK.paper; ctx.fillRect(0, 0, vw, h); }
  if (!front || at - y >= vh || at + FRONT.tall < y) return;
  const wide = 1024;
  for (let l = -(((x % wide) + wide) % wide); l < vw; l += wide) ctx.drawImage(front, l, at - y - 0.5, wide + 0.5, FRONT.tall);
}

// ───────────── the brush
const PER = 6, CHUNK = 20;
interface Chunk { from: number; to: number; body: Path2D; dry: Path2D; hue: string; x0: number; x1: number; y0: number; y1: number }
/** how wide the brush is at place `i` + `f`: it presses and lifts a little, the same every time */
const wideAt = (i: number, f: number): number => { const a = rnd(i), b = rnd(i + 1); return STROKE.wide * (0.74 + 0.42 * (a + (b - a) * f)); };

/** HIS LINE, drawn: short fixed lengths, each shape made once and filled once a frame; the last length and the way to where he is now made as he goes */
export class Brush {
  private chunks: Chunk[] = [];
  private version = 0;
  private done = 0;
  // (one length's points, both edges: filled again and again, never made in a frame)
  private readonly lx = new Float32Array((CHUNK + 3) * PER * 2);
  private readonly ly = new Float32Array((CHUNK + 3) * PER * 2);
  constructor(private readonly line: StrokeLine, private readonly row: { top: number; foot: number }) {}
  get lengths(): number { return this.chunks.length; }

  /** the outline of places a..b (and on to `him`) onto `p` */
  private trace(p: Ctx | Path2D, a: number, b: number, him: { x: number; y: number } | null): { x0: number; x1: number; y0: number; y1: number } | null {
    const { xy, start } = this.line, last = him ? b + 1 : b, X = (i: number) => (him && i > b ? him.x : xy[i * 2]), Y = (i: number) => (him && i > b ? him.y : xy[i * 2 + 1]);
    if (last <= a) return null;
    let n = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const lx = this.lx, ly = this.ly, half = lx.length / 2;
    for (let i = a; i < last; i++) {
      // (the places before and after this stretch, in the same run: the bend is the same whichever length it is drawn in)
      const i0 = i > 0 && !start[i] ? i - 1 : i, i3 = him ? Math.min(i + 2, last) : i + 2 < this.line.n && !start[i + 2] ? i + 2 : i + 1;
      const ax = X(i0), ay = Y(i0), bx = X(i), by = Y(i), cx = X(i + 1), cy = Y(i + 1), dx = X(i3), dy = Y(i3);
      for (let s = i === a ? 0 : 1; s <= PER; s++) {
        const f = s / PER, f2 = f * f, f3 = f2 * f;
        const px = 0.5 * (2 * bx + (cx - ax) * f + (2 * ax - 5 * bx + 4 * cx - dx) * f2 + (3 * bx - ax - 3 * cx + dx) * f3), py = 0.5 * (2 * by + (cy - ay) * f + (2 * ay - 5 * by + 4 * cy - dy) * f2 + (3 * by - ay - 3 * cy + dy) * f3);
        let tx = 0.5 * (cx - ax + 2 * (2 * ax - 5 * bx + 4 * cx - dx) * f + 3 * (3 * bx - ax - 3 * cx + dx) * f2), ty = 0.5 * (cy - ay + 2 * (2 * ay - 5 * by + 4 * cy - dy) * f + 3 * (3 * by - ay - 3 * cy + dy) * f2);
        const d = Math.hypot(tx, ty) || 1;
        tx /= d; ty /= d;
        const w = (wideAt(i, f) / 2) * (start[i] && i === a ? Math.min(1, 0.35 + f * 2) : 1);
        lx[n] = px - ty * w; ly[n] = py + tx * w; lx[half + n] = px + ty * w; ly[half + n] = py - tx * w;
        n++;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
    }
    p.moveTo(lx[0], ly[0]);
    for (let i = 1; i < n; i++) p.lineTo(lx[i], ly[i]);
    for (let i = n - 1; i >= 0; i--) p.lineTo(lx[half + i], ly[half + i]);
    p.closePath();
    this.count = n;
    return { x0: x0 - STROKE.wide, x1: x1 + STROKE.wide, y0: y0 - STROKE.wide, y1: y1 + STROKE.wide };
  }
  private count = 0;
  /** where the bristles ran dry: short pale scratches along the length last traced */
  private dry(p: Ctx | Path2D, seed: number) {
    const lx = this.lx, ly = this.ly, half = lx.length / 2, n = this.count;
    for (let k = 0; k < 3; k++) {
      const u = 0.26 + 0.24 * k;
      for (let i = 0, on = false; i < n; i++) {
        const want = rnd(seed * 31 + k * 97 + (i >> 2)) > 0.55, x = lx[i] + (lx[half + i] - lx[i]) * u, y = ly[i] + (ly[half + i] - ly[i]) * u;
        if (want && on) p.lineTo(x, y); else if (want) p.moveTo(x, y);
        on = want;
      }
    }
  }
  private hue(y: number): string { return hueAt((this.row.foot - y) / (this.row.foot - this.row.top)); }

  /** lengths that are whole now get their shape: at most three a frame */
  build() {
    if (typeof Path2D === 'undefined') return;
    let most = 3;
    // (the line was thinned: every length again, this once)
    if (this.version !== this.line.version) { this.version = this.line.version; this.chunks = []; this.done = 0; most = STROKE.most; }
    for (let k = 0; k < most; k++) {
      let to = this.done;
      const { n, start } = this.line, end = Math.min(n - 1, this.done + CHUNK);
      // (a length ends too where it has gone up or down a shade: its colour never jumps)
      const y0 = this.line.xy[this.done * 2 + 1], shade = (this.row.foot - this.row.top) / HUE_STEPS;
      let full = false;
      while (to < end && !start[to + 1] && !full) full = Math.abs(this.line.xy[++to * 2 + 1] - y0) >= shade;
      const run = to < n - 1 && !!start[to + 1];
      // (one place more must be known, or the bend into the next length would change)
      if (!run && !((full || to - this.done === CHUNK) && to < n - 1)) return;
      if (to > this.done) {
        const body = new Path2D(), dry = new Path2D(), box = this.trace(body, this.done, to, null)!;
        this.dry(dry, this.done);
        this.chunks.push({ from: this.done, to, body, dry, hue: this.hue(this.line.xy[this.done * 2 + 1]), ...box });
      }
      this.done = run ? to + 1 : to;
    }
  }
  draw(ctx: Ctx, v: View, him: { x: number; y: number } | null) {
    this.build();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = INK.streak;
    for (const c of this.chunks) {
      if (c.x0 > v.x1 || c.x1 < v.x0 || c.y0 > v.y1 || c.y1 < v.y0) continue;
      ctx.fillStyle = c.hue;
      ctx.fill(c.body);
      ctx.stroke(c.dry);
    }
    const b = this.line.n - 1;
    if (b < this.done) return;
    ctx.beginPath();
    if (!this.trace(ctx, this.done, b, him)) return;
    ctx.fillStyle = this.hue(this.line.xy[this.done * 2 + 1]);
    ctx.fill();
    ctx.beginPath();
    this.dry(ctx, this.done);
    ctx.stroke();
  }
}

/** a blot: where he came down hard, or was put back from. Baked once, three shapes */
const BLOT = 150;
const blotPics: Array<HTMLCanvasElement | null> = [];
export function warmBlots(): void {
  if (blotPics.length) return;
  for (let k = 0; k < 3; k++) {
    const c = canvas(BLOT * DENSE, BLOT * DENSE), g = c?.getContext('2d');
    blotPics.push(c);
    if (!g) continue;
    g.scale(DENSE, DENSE);
    g.fillStyle = INK.ink;
    const m = BLOT / 2;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2, r = 25 + 5 * Math.sin(a * 3 + k) + 4 * Math.sin(a * 7 + k * 2) + (rnd((i % 40) + k * 50) > 0.8 ? 9 : 0);
      if (i) g.lineTo(m + Math.cos(a) * r * 1.25, m + Math.sin(a) * r * 0.8); else g.moveTo(m + Math.cos(a) * r * 1.25, m + Math.sin(a) * r * 0.8);
    }
    g.fill();
    for (let i = 0; i < 12; i++) {
      const a = rnd(i + k * 70 + 9) * Math.PI * 2, d = 38 + 30 * rnd(i + k * 70 + 30), r = 1.5 + 4.2 * rnd(i + k * 70 + 60);
      g.beginPath(); g.arc(m + Math.cos(a) * d, m + Math.sin(a) * d * 0.72, r, 0, 7); g.fill();
    }
  }
}
export function drawBlot(ctx: Ctx, i: number, x: number, y: number, s = 1): void {
  const c = blotPics[i % 3], w = BLOT * s;
  if (c) ctx.drawImage(c, x - w / 2, y - w / 2, w, w);
}

// ───────────── the look back
/**
 * THE WHOLE CLIMB, small: made only as he nears the top (PICTURE.from), a few strokes a frame behind the last of the climb (`paint`), from what is
 * kept anyway: a wash every so far along his line, then every root as it stands. It holds nothing until then
 */
export class Picture {
  readonly cv: HTMLCanvasElement | null;
  private readonly g: Ctx | null;
  /** picture px to a world px */
  readonly k: number;
  private readonly washes: Array<HTMLCanvasElement | null>;
  private at = 0;
  private lx = -1e9;
  private ly = -1e9;
  private roots = 0;
  constructor(private readonly row: { x0: number; x1: number; top: number; foot: number }) {
    const w = row.x1 - row.x0, h = row.foot - row.top;
    this.k = Math.min(780 / w, 1700 / h);
    this.cv = canvas(w * this.k, h * this.k);
    this.g = this.cv?.getContext('2d') ?? null;
    this.washes = Array.from({ length: 6 }, (_, j) => print(Math.round(STROKE.round * this.k), j * 37, hueAt(j / 5)));
    if (this.g && this.cv) { this.g.fillStyle = INK.paper; this.g.fillRect(0, 0, this.cv.width, this.cv.height); }
  }
  get bytes(): number { return this.cv ? this.cv.width * this.cv.height * 4 : 0; }
  /** goes on with it, `n` pictures at the most; true when it is up to where he is (`all`: and every root is in, at the door) */
  paint(line: StrokeLine, pieces: readonly InkPiece[], n: number, all: boolean): boolean {
    const g = this.g;
    if (!g) return true;
    if (this.at > line.n) this.at = line.n;
    // (washes first, all of them; then the roots over them)
    for (; n > 0 && this.at < line.n;) {
      const x = line.xy[this.at * 2], y = line.xy[this.at * 2 + 1], d = Math.hypot(x - this.lx, y - this.ly), near = d <= WASH_EVERY || line.start[this.at];
      if (near) this.at++;
      if (d < WASH_EVERY && !line.start[this.at - 1]) continue;
      if (near) { this.lx = x; this.ly = y; } else { this.lx += ((x - this.lx) / d) * WASH_EVERY; this.ly += ((y - this.ly) / d) * WASH_EVERY; }
      const p = this.washes[Math.max(0, Math.min(5, Math.round(((this.row.foot - this.ly) / (this.row.foot - this.row.top)) * 5)))];
      if (p) { g.globalAlpha = 0.2; g.drawImage(p, (this.lx - this.row.x0) * this.k - p.width / 2, (this.ly - this.row.top) * this.k - p.height / 2); g.globalAlpha = 1; }
      n--;
    }
    if (!all) return this.at >= line.n;
    for (; n > 0 && this.roots < pieces.length; n--) {
      const q = pieces[this.roots++], p = pairOf(q.name, q.pic);
      if (p) g.drawImage(q.on ? p.paint : p.ink, (q.x - this.row.x0) * this.k, (q.y - this.row.top) * this.k, q.w * this.k, q.h * this.k);
    }
    return this.roots >= pieces.length;
  }
  free() { if (this.cv) this.cv.width = this.cv.height = 0; }
}
/** a wash is laid every so many px along his line */
const WASH_EVERY = 95;
