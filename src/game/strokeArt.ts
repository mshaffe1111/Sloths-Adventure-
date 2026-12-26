/**
 * strokeArt — HIS CLIMB PAINTS THE PICTURE, drawn (stroke.ts; ENG-W6STROKE). Every picture is a NAMED STAND-IN (INK_FRAMES, one lookup) cut from
 * Matt's own World 6 sheets, baked once at the size it is drawn, in ink and in colour. No frame makes a gradient, a filter, a clip or a readback
 * (PERFORMANCE-RULES §2). What a frame costs: one small sheet of paper stretched over the view (or a plain fill), the roots in view, his line.
 *
 * THE PAPER lies over the forest. It is one small sheet for the whole climb (SHEET px of world to a texel), and colour is let in by pressing soft
 * dabs OUT of it: the forest is never drawn twice, and not at all where the paper is still solid (stroke.ts PaperGrid, backdropOpen.ts).
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSwingLianaArt } from './protoArt.ts';
import { drawPaperBird, type PaperBird } from './strokeBirds.ts';
import { STROKE, type InkClimb, type InkRoot, type StrokeLine } from './stroke.ts';

type Ctx = CanvasRenderingContext2D;
/** the ink water's ripples (px): one try in every `cell` along, at each depth under its top, so often */
const RIPPLE = { cell: 88, deep: [14, 27, 43, 64, 90], often: [0.62, 0.5, 0.36, 0.24, 0.14] } as const;
/** clear water over bare paper (thinWater): how far under its top it begins, and how much of the paper comes through */
const THIN = { under: 10, paper: 0.34 } as const;
export const INK = { paper: '#e4e1da', blotch: ['#d9d5cc', '#eeece6'], ink: '#24222b', water: 'rgba(46, 48, 62, 0.13)' } as const;
type Hues = ReadonlyArray<readonly [number, number, number]>;
/** THE HOUR's colours from the foot of the climb to its top, and HIS LINE's: always the light that comes next, so it stands out from its own wash */
const DAWN: Hues = [[104, 62, 196], [186, 58, 170], [236, 74, 106], [250, 126, 58], [255, 190, 48]];
const LINE: Hues = [[255, 122, 196], [255, 134, 138], [255, 172, 92], [255, 214, 96], [255, 243, 186]];
export const HUE_STEPS = 60;
const ramp = (hues: Hues): string[] => Array.from({ length: HUE_STEPS + 1 }, (_, i) => {
  const u = (i / HUE_STEPS) * (hues.length - 1), k = Math.min(hues.length - 2, Math.floor(u)), f = u - k, a = hues[k], b = hues[k + 1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(', ')})`;
});
const dawn = ramp(DAWN), lines = ramp(LINE), step = (u: number) => Math.max(0, Math.min(HUE_STEPS, Math.round(u * HUE_STEPS)));
/** his line's colour at `u` (0 the foot, 1 the top) of the climb */
export const hueAt = (u: number): string => lines[step(u)];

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
/** each stand-in by name: its sheet and frame, where its walkable top is (px down the frame), how much wider than its root it is drawn; `fade`: the share of it
 *  that runs out into the paper at its head and at its foot (nothing in ink ends in a straight cut) */
interface InkFrameRow { sheet: keyof typeof SHEETS; x: number; y: number; w: number; h: number; top: number; over: number; fade: readonly [number, number]; what: string; /** upside down, or that and then the right way up (twice as long) */ turn?: 'over' | 'pair' }
export const INK_FRAMES = {
  shelf: { sheet: 'set', x: 0, y: 0, w: 600, h: 200, top: 12.2, over: 1.12, fade: [0, 0.42], what: 'a mossy root shelf, its own roots running on below' },
  plank: { sheet: 'set', x: 0, y: 770, w: 600, h: 200, top: 51.3, over: 1.0, fade: [0, 0.34], what: 'a wedged branch' },
  arch: { sheet: 'd', x: 0, y: 0, w: 469, h: 305, top: 8, over: 1.06, fade: [0, 0.3], what: 'a root arch' },
  creak: { sheet: 'set', x: 0, y: 770, w: 600, h: 200, top: 51.3, over: 1.0, fade: [0, 0.34], what: 'the creaking branch: the wedged branch, cracked through' },
  climb: { sheet: 'set', x: 54, y: 631, w: 62, h: 120, top: 0, over: 1, fade: [0, 0], turn: 'pair', what: 'a climbing root, turned over and then as it is: each end meets the next one' },
  climbHead: { sheet: 'set', x: 54, y: 631, w: 62, h: 120, top: 0, over: 1, fade: [0.45, 0], what: 'its top end' },
  climbFoot: { sheet: 'set', x: 54, y: 631, w: 62, h: 120, top: 0, over: 1, fade: [0, 0.6], turn: 'over', what: 'its foot' },
} as const satisfies Record<string, InkFrameRow>;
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
const keyOf = (name: InkFrame, w: number): string => `${name}:${Math.round(w)}`;
/** a stand-in `w` px wide in the world, in ink and in colour (made once a size, sizes in steps of 40 px) */
function makePair(name: InkFrame, w: number): Pair | null {
  const f: InkFrameRow = INK_FRAMES[name], long = f.turn === 'pair' ? 2 : 1, key = keyOf(name, w), had = pairs.get(key);
  if (had) return had;
  if (!load(f.sheet)) return null;
  const k = w / f.w, paint = canvas(w * DENSE, f.h * k * DENSE * long), ink = canvas(w * DENSE, f.h * k * DENSE * long);
  const a = paint?.getContext('2d'), b = ink?.getContext('2d');
  if (!paint || !ink || !a || !b) return null;
  a.imageSmoothingQuality = 'high';
  const one = paint.height / long, put = (y: number) => a.drawImage(imgs[f.sheet]!, f.x, f.y, f.w, f.h, 0, y, paint.width, one);
  if (f.turn) { a.save(); a.scale(1, -1); put(-one); a.restore(); }
  if (f.turn !== 'over') put(paint.height - one);
  // (its head and its foot run out into the paper)
  f.fade.forEach((u, i) => {
    if (!u) return;
    const h = paint.height * u, y = i ? paint.height - h : 0, g = a.createLinearGradient(0, i ? paint.height : 0, 0, i ? y : h);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)'); g.addColorStop(0.25, 'rgba(0, 0, 0, 0.8)'); g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    a.globalCompositeOperation = 'destination-out';
    a.fillStyle = g;
    a.fillRect(0, y, paint.width, h);
  });
  // (a kid has to see it will break)
  if (name === 'creak') {
    a.globalCompositeOperation = 'source-atop';
    a.strokeStyle = '#15110f'; a.lineCap = a.lineJoin = 'round';
    for (const [m, big] of [[0.36, 0.7], [0.5, 1], [0.63, 0.75]] as const) {
      a.beginPath();
      for (let i = 0; i <= 6; i++) { const x = paint.width * (m + (i % 2 ? 0.014 : -0.014) * big), y = paint.height * (0.22 + 0.075 * i * big); if (i) a.lineTo(x, y); else a.moveTo(x, y); }
      a.lineWidth = 5.5 * big; a.stroke();
    }
    a.globalCompositeOperation = 'source-over';
  }
  if (!inkOf(paint, b)) return null;
  // (in its own paint, not the stage's hour, skyHours.ts: the green moss coming in on the paper is the picture; the hour took it to brown)
  const p = { ink, paint, w, h: f.h * k, top: f.top * k };
  pairs.set(key, p);
  return p;
}
export function freeInk(): void {
  for (const c of [cut, inkCut]) if (c) c.width = c.height = 0;
  cut = inkCut = null;
  for (const p of pairs.values()) p.ink.width = p.paint.width = 0;
  pairs.clear();
  if (liana) { liana.ink.width = liana.paint.width = 0; liana = null; }
}
export const inkBytes = (): number => [...pairs.values()].reduce((n, p) => n + p.ink.width * p.ink.height * 8, liana ? liana.ink.width * liana.ink.height * 8 : 0);

/** one laid piece of root: what it is, where, and how much colour it has (0 ink, 1 painted). `mid` is where his line has to come near */
export interface InkPiece { name: InkFrame; x: number; y: number; w: number; h: number; pic: number; key: string; k: number; on: boolean; mx0: number; mx1: number; my: number; /** the creaking branch's own floor: gone while it is broken */ floor?: { broken?: boolean; fragileTimer?: number } }
/** a row's roots as pieces: a long root is several pictures side by side, a climb one picture a length */
export function inkPieces(roots: readonly InkRoot[], climbs: readonly InkClimb[]): InkPiece[] {
  const out: InkPiece[] = [];
  for (const c of climbs) {
    // (its head, pairs of lengths, its foot: every join is one end laid against itself, so none shows)
    const all = c.bottom + 30 - c.top, m = Math.max(0, Math.round((all / CLIMB.len - 2) / 2)), h = all / (2 + 2 * m);
    for (let i = 0, y = c.top; i < m + 2; i++) {
      const name = i === 0 ? 'climbHead' : i === m + 1 ? 'climbFoot' : 'climb', H = name === 'climb' ? 2 * h : h;
      out.push({ name, x: c.x - CLIMB.w / 2, y, w: CLIMB.w, h: H + 0.6, pic: CLIMB.w, key: keyOf(name, CLIMB.w), k: 0, on: false, mx0: c.x, mx1: c.x, my: y + H / 2 });
      y += H;
    }
  }
  for (const r of roots) {
    // (a paper bird is drawn by its own hand, never in colour: strokeBirds.ts)
    if (r.look === 'heron') continue;
    const name: InkFrame = r.creak ? 'creak' : (r.look ?? 'shelf'), f = INK_FRAMES[name], w = r.x1 - r.x0, n = Math.max(1, Math.round(w / 330)), one = w / n, pic = Math.ceil((one * f.over) / 40) * 40;
    for (let i = 0; i < n; i++) {
      const m = r.x0 + (i + 0.5) * one, k = pic / f.w;
      out.push({ name, x: m - pic / 2, y: r.y - f.top * k, w: pic, h: f.h * k, pic, key: keyOf(name, pic), k: 0, on: false, mx0: r.x0 + i * one, mx1: r.x0 + (i + 1) * one, my: r.y });
    }
  }
  return out;
}
type View = { x0: number; x1: number; y0: number; y1: number };
/** the pieces in view; ink, painted, or for a moment one coming in over the other */
export function drawInk(ctx: Ctx, all: readonly InkPiece[], v: View, time: number): void {
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  for (const p of all) {
    if (p.x > v.x1 || p.x + p.w < v.x0 || p.y > v.y1 || p.y + p.h < v.y0) continue;
    const pic = pairs.get(p.key), fl = p.floor;
    if (!pic || fl?.broken) continue;
    // (it shivers and gives a little once he is on it)
    const shake = fl?.fragileTimer !== undefined ? 1 : 0, dx = shake * Math.sin(time * 58) * 2.2, dy = shake * (2 + Math.sin(time * 41) * 1.2);
    if (shake) ctx.translate(dx, dy);
    if (p.k < 1) ctx.drawImage(pic.ink, p.x, p.y, p.w, p.h);
    if (p.k > 0) {
      if (p.k < 1) ctx.globalAlpha = p.k;
      ctx.drawImage(pic.paint, p.x, p.y, p.w, p.h);
      ctx.globalAlpha = 1;
    }
    if (shake) ctx.translate(-dx, -dy);
  }
  ctx.imageSmoothingQuality = q;
}
/** the sizes the pieces need, `n` more of them at the most (each reads its pixels once: before play all of them, in play one a frame). true: all are made */
export function warmInk(all: readonly InkPiece[], n = Infinity): boolean {
  if (!inkReady()) return false;
  for (const p of all) if (!pairs.has(p.key)) { if (n-- <= 0) return false; makePair(p.name, p.pic); }
  return true;
}

// ───────────── any other piece's picture
/** how much colour there is at a world place, 0..1 */
export type Colour = (x: number, y: number) => number;
/** the ink of a picture another piece has baked, made on the card with no pixel read (it may be made in play): gray, then dark, in its own shape */
const twins = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
export function inkTwin(pic: HTMLCanvasElement): HTMLCanvasElement {
  const had = twins.get(pic);
  if (had) return had;
  const c = canvas(pic.width * 0.62, pic.height * 0.62)!, g = c.getContext('2d')!, all = (how: GlobalCompositeOperation, col: string) => { g.globalCompositeOperation = how; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); };
  g.drawImage(pic, 0, 0, c.width, c.height);
  all('saturation', '#808080');
  all('multiply', '#6e6b78');
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(pic, 0, 0, c.width, c.height);
  twins.set(pic, c);
  return c;
}
const MIX = 10, /** how far apart a picture's colour is asked (px) */ ROW = 40, /** a half inked picture's size, a share of the painted one's */ FINE = 0.62;
/** WHERE COLOUR HAS COME IN, in the order it did (texels of the paper): so of a picture half inked before only that part is made again */
export class Pressed {
  /** how many there have been */
  n = 0;
  private rows: Array<readonly [number, number, number, number]> = [];
  add(x0: number, y0: number, x1: number, y1: number) { this.rows.push([x0, y0, x1, y1]); this.n++; if (this.rows.length > KEPT) this.rows.splice(0, KEPT / 2); }
  /** the box round all of them from the `a`-th to the `b`-th that touch this one (texels); null: none does; 'all': it is too long ago to say */
  since(a: number, b: number, q: readonly [number, number, number, number]): [number, number, number, number] | null | 'all' {
    const first = this.n - this.rows.length;
    if (a < first) return 'all';
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = a - first; i < b - first; i++) { const r = this.rows[i]; if (r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3]) continue; x0 = Math.min(x0, r[0]); y0 = Math.min(y0, r[1]); x1 = Math.max(x1, r[2]); y1 = Math.max(y1, r[3]); }
    return x1 < x0 ? null : [x0, y0, x1, y1];
  }
}
const KEPT = 4000;
/** which look at the paper each half inked picture was made from (Pressed.n then) */
const madeAt = new WeakMap<HTMLCanvasElement, number>();
/** two scratches: the paper over a picture, a texel a sheet's, and its ink under that paper alone */
let cut: HTMLCanvasElement | null = null, inkCut: HTMLCanvasElement | null = null;
const room = (c: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement | null => { const q = c ?? canvas(8, 8); if (q && (q.width < w || q.height < h)) { q.width = Math.max(q.width, w); q.height = Math.max(q.height, h); } return q; };
/** THE PICTURE HALF INKED, soft as the paper's own holes: the paper lying over it says how much is ink, the rest is paint (added, never one over the other, or
 *  paint shows through ink that is thin itself). Kept in `into` where there is one: then only where colour came in since that was made (6-8 upright spent 5 to 10 ms in two
 *  frames of three making whole pictures again, ENG-W6MUD). `now`: the look, by its number. `shown`: the one
 *  he sees now, to begin a new one from (its second is let go whenever no colour comes in) */
function soaked(q: Seen, paper: HTMLCanvasElement, into?: HTMLCanvasElement | null, log?: Pressed, now = 0, shown?: HTMLCanvasElement | null): HTMLCanvasElement | null {
  const twin = inkTwin(q.pic), w = Math.ceil(q.w / SHEET) + 1, h = Math.ceil(q.h / SHEET) + 1, W = Math.ceil(q.pic.width * FINE), H = Math.ceil(q.pic.height * FINE);
  const whole = (p?: HTMLCanvasElement | null) => (p?.width === W && p.height === H ? p : null);
  let kept = whole(into);
  if (!kept && log && whole(shown) && madeAt.has(shown!)) {
    kept = canvas(W, H);
    const g = kept?.getContext('2d');
    if (g) { g.globalCompositeOperation = 'copy'; g.drawImage(shown!, 0, 0); madeAt.set(kept!, madeAt.get(shown!)!); } else kept = null;
  }
  const was = kept && log ? madeAt.get(kept) : undefined;
  // (the part to make, in the picture's own px: a texel of the paper is smoothed into the next, so two more on every side)
  let r = [0, 0, W, H] as [number, number, number, number];
  if (kept && log && was !== undefined) {
    const d = log.since(was, now, [q.x / SHEET - 2, q.y / SHEET - 2, (q.x + q.w) / SHEET + 2, (q.y + q.h) / SHEET + 2]), kx = (W * SHEET) / q.w, ky = (H * SHEET) / q.h, X = q.x / SHEET, Y = q.y / SHEET;
    if (!d) { madeAt.set(kept, now); return kept; }
    if (d !== 'all') r = [Math.max(0, Math.floor((d[0] - 2 - X) * kx)), Math.max(0, Math.floor((d[1] - 2 - Y) * ky)), Math.min(W, Math.ceil((d[2] + 2 - X) * kx)), Math.min(H, Math.ceil((d[3] + 2 - Y) * ky))];
    if (r[2] <= r[0] || r[3] <= r[1]) { madeAt.set(kept, now); return kept; }
  }
  const [rx, ry] = r, rw = r[2] - rx, rh = r[3] - ry;
  cut = room(cut, w, h); inkCut = room(inkCut, rw, rh);
  const mix = kept ?? canvas(W, H), g = mix?.getContext('2d'), c = cut?.getContext('2d'), k = inkCut?.getContext('2d');
  if (!mix || !cut || !inkCut || !g || !c || !k) return null;
  // (out of the world there is no sheet: ink)
  const x = q.x / SHEET, y = q.y / SHEET, over = (to: Ctx) => to.drawImage(cut!, 0, 0, q.w / SHEET, q.h / SHEET, 0, 0, W, H);
  c.fillStyle = '#000';
  c.fillRect(0, 0, w, h);
  c.clearRect(-x, -y, paper.width, paper.height);
  c.drawImage(paper, -x, -y);
  // (a pass runs over all of a canvas unless it is told where: the scratch is as large as the largest part ever made)
  const only = (to: Ctx, x0: number, y0: number, dx: number, dy: number, draw: () => void) => { to.save(); to.beginPath(); to.rect(x0, y0, rw, rh); to.clip(); to.translate(dx, dy); draw(); to.restore(); };
  only(k, 0, 0, -rx, -ry, () => {
    k.globalCompositeOperation = 'copy';
    k.drawImage(twin, 0, 0, W, H);
    k.globalCompositeOperation = 'destination-in';
    over(k);
  });
  only(g, rx, ry, 0, 0, () => {
    g.globalCompositeOperation = 'copy';
    g.drawImage(q.pic, 0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    over(g);
    g.globalCompositeOperation = 'lighter';
    g.drawImage(inkCut!, 0, 0, rw, rh, rx, ry, rw, rh);
  });
  if (log) madeAt.set(mix, now);
  return mix;
}
/** let its half inked pictures go (they are made again from the paper when they are next needed) */
export function dropMix(q: Seen): void { for (const c of [q.mix, q.mix2]) if (c) c.width = 0; q.mix = q.mix2 = undefined; q.kind = q.turn = undefined; }
/**
 * ANOTHER PIECE'S PICTURES ON THE PAPER, each in one draw: all ink, all painted, or half and half with a soft edge. To make one half and half takes a few
 * draws, so the paper is LOOKED AT (a copy, a texel a sheet's), one picture a frame is made from that look, and when all in the view are made they are
 * shown together: made each at its own moment, two that meet would show a line where they do
 */
export class Inked {
  readonly all = new Map<string, Seen>();
  private readonly look: Array<{ cv: HTMLCanvasElement | null; field: Uint8Array; at: number }>;
  private turn = 0;
  private busy = false;
  /** the paper has changed since the last look */
  private due = true;
  private clock = 0;
  constructor(private readonly paper: HTMLCanvasElement | null, private readonly grid: { field: Uint8Array; colour(x: number, y: number, f?: Uint8Array): number }, private readonly log: Pressed = new Pressed()) {
    this.look = [0, 1].map(() => ({ cv: paper && canvas(paper.width, paper.height), field: new Uint8Array(grid.field.length), at: 0 }));
    this.see(0);
  }
  /** a look at the paper as it is now */
  private see(n: number) {
    const { cv, field } = this.look[n], g = cv?.getContext('2d');
    field.set(this.grid.field);
    this.look[n].at = this.log.n;
    if (g && this.paper) { g.globalCompositeOperation = 'copy'; g.drawImage(this.paper, 0, 0); }
  }
  private judge(q: Seen, f: Uint8Array): readonly [number, number] {
    const nx = Math.max(1, Math.ceil(q.w / ROW)), ny = Math.max(1, Math.ceil(q.h / ROW));
    let lo = 1, hi = 0, sum = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const m = this.grid.colour(q.x + (i * q.w) / nx, q.y + (j * q.h) / ny, f); if (m < lo) lo = m; if (m > hi) hi = m; sum += m; }
    return [hi < 0.02 ? 0 : lo > 0.98 ? 1 : 2, sum];
  }
  draw(ctx: Ctx, pic: HTMLCanvasElement, x: number, y: number, w: number, h: number) {
    const key = `${x}:${y}:${w}`;
    let q = this.all.get(key);
    if (!q) this.all.set(key, (q = { pic, x, y, w, h }));
    q.asked = this.clock;
    if (q.kind === undefined) { const { cv, field, at } = this.look[0]; [q.kind, q.sum] = this.judge(q, field); if (q.kind === 2 && cv) q.mix = soaked(q, cv, q.mix, this.log, at); }
    ctx.drawImage((q.kind === 2 && q.mix) || (q.kind ? pic : inkTwin(pic)), x, y, w, h);
  }
  /** a frame: `wet`, colour is coming in somewhere */
  step(dt: number, wet: boolean) {
    this.clock += dt;
    this.due ||= wet;
    if (!this.busy) { if (!this.due) { this.rest(); return; } this.due = false; this.busy = true; this.turn++; this.see(1); }
    const [now, next] = this.look;
    for (const q of this.all.values()) {
      if (q.kind === undefined) continue;
      if (this.clock - q.asked! > 0.25) { dropMix(q); continue; }
      if (q.turn === this.turn) continue;
      q.turn = this.turn;
      [q.kind2, q.sum2] = this.judge(q, next.field);
      if (q.kind2 !== 2 || !next.cv) continue;
      // (as good as it was: it is kept)
      if (q.kind === 2 && q.sum2 - q.sum! < 0.3) { q.kind2 = undefined; continue; }
      q.mix2 = soaked(q, next.cv, q.mix2, this.log, next.at, q.kind === 2 ? q.mix : null);
      return;
    }
    // (all of them are made: they are shown, and the look is the one a picture new in the view is made from)
    for (const q of this.all.values()) {
      if (q.turn !== this.turn || q.kind2 === undefined) continue;
      q.kind = q.kind2; q.sum = q.sum2;
      if (q.kind === 2) [q.mix, q.mix2] = [q.mix2, q.mix];
      else { for (const c of [q.mix, q.mix2]) if (c) c.width = 0; q.mix = q.mix2 = undefined; }
    }
    this.look[0] = next; this.look[1] = now;
    this.busy = false;
  }
  /** no colour is coming in: the second pictures go */
  private rest() { for (const q of this.all.values()) if (q.mix2) { q.mix2.width = 0; q.mix2 = undefined; } }
  /** all of it as it is this moment: for the look back, a few at a time */
  onto(ctx: Ctx, some: readonly Seen[]) { for (const q of some) { dropMix(q); const [kind] = this.judge(q, this.grid.field), mix = kind === 2 && this.paper ? soaked(q, this.paper) : null; ctx.drawImage(mix ?? (kind ? q.pic : inkTwin(q.pic)), q.x, q.y, q.w, q.h); if (mix) mix.width = 0; } }
  get bytes(): number { let n = 0; for (const q of this.all.values()) for (const c of [q.mix, q.mix2]) if (c) n += c.width * c.height * 4; return n; }
  free() { for (const q of this.all.values()) dropMix(q); for (const l of this.look) if (l.cv) l.cv.width = 0; }
}

// ───────────── lianas
/** one hanging liana of the world's own, baked once in ink and in colour: its leafy head, a middle that is laid again and again, its end */
const LIANA = { w: 210, up: 56, len: 308, head: 61.6, /** two half turns of its strands: it repeats whole */ mid: 61.6, foot: 61.6 } as const;
let liana: { ink: HTMLCanvasElement; paint: HTMLCanvasElement; /** from which column to which it has paint, each row of the baked one */ rows: Int16Array } | null = null;
export function warmLiana(): boolean {
  if (liana) return true;
  const paint = canvas(LIANA.w * DENSE, (LIANA.up + LIANA.len + 40) * DENSE), ink = canvas(LIANA.w * DENSE, (LIANA.up + LIANA.len + 40) * DENSE), a = paint?.getContext('2d'), b = ink?.getContext('2d');
  if (!paint || !ink || !a || !b) return false;
  a.scale(DENSE, DENSE);
  if (!drawSwingLianaArt(a, { x: LIANA.w / 2, topY: LIANA.up, bottomY: LIANA.up + LIANA.len, id: 2 }, 0)) return false;
  if (!inkOf(paint, b)) return false;
  const W = paint.width, H = paint.height, px = a.getImageData(0, 0, W, H).data, rows = new Int16Array(H * 2);
  for (let y = 0; y < H; y++) { let l = W, r = -1; for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { if (x < l) l = x; r = x; } rows[y * 2] = l; rows[y * 2 + 1] = r; }
  liana = { ink, paint, rows };
  return true;
}
/** a liana from (x, top), `len` long, hung over by `ang` */
export function drawInkLiana(ctx: Ctx, x: number, top: number, len: number, ang: number, k: Colour): void {
  if (!liana) return;
  const L = LIANA, sin = Math.sin(ang), cos = Math.cos(ang);
  ctx.save();
  ctx.translate(x, top);
  ctx.rotate(-ang);
  // (from `a` to `b` of the baked one, laid at `at` down this one)
  const lay = (a: number, b: number, at: number, h: number) => {
    const m = Math.round(k(x + sin * (at + h / 2), top + cos * (at + h / 2)) * MIX) / MIX, s0 = (L.up + a) * DENSE, W = liana!.paint.width, rows = liana!.rows;
    // (only as wide as it is there: its rope is a seventh of the baked picture's width, and it was laid whole, 17 times a frame; ENG-W6MUD)
    let l = W, r = -1;
    for (let y = Math.max(0, Math.floor(s0) - 1), y1 = Math.min(rows.length / 2, Math.ceil((L.up + b) * DENSE) + 1); y < y1; y++) { if (rows[y * 2] < l) l = rows[y * 2]; if (rows[y * 2 + 1] > r) r = rows[y * 2 + 1]; }
    if (r < l) return;
    l = Math.max(0, l - 2); r = Math.min(W, r + 3);
    const put = (p: HTMLCanvasElement) => ctx.drawImage(p, l, s0, r - l, (b - a) * DENSE, -L.w / 2 + (l * L.w) / W, at, ((r - l) * L.w) / W, h + 0.5);
    if (m < 1) put(liana!.ink);
    if (m > 0) { ctx.globalAlpha = m; put(liana!.paint); ctx.globalAlpha = 1; }
  };
  const head = Math.min(L.head, len * 0.4), foot = Math.min(L.foot, len * 0.35), n = Math.max(1, Math.round((len - head - foot) / L.mid)), h = (len - head - foot) / n;
  lay(-L.up, 0, -L.up, L.up);
  lay(0, L.head, 0, head);
  for (let i = 0; i < n; i++) lay(L.head, L.head + L.mid, head + i * h, h);
  lay(L.len - L.foot, L.len + 8, len - foot, foot + 8);
  ctx.restore();
}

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

/** THE HOUR, washed over the forest where the paper is gone: how strong at the foot, half way and the top of the climb (it gets morning because
 *  of him; at the top the painted sky is gold by itself) */
const HOUR = [0.52, 0.4, 0.04] as const;
/** the climb's hues from its top down to its foot, one texel wide; `a`: how strong at a height (0 the foot) */
function hours(h: number, row: { top: number; foot: number }, all: number, a: (u: number) => number, pale = 0): HTMLCanvasElement | null {
  const c = canvas(1, h), g = c?.getContext('2d');
  if (!c || !g) return null;
  for (let y = 0; y < c.height; y++) {
    const u = Math.max(0, Math.min(1, (row.foot - (y / h) * all) / (row.foot - row.top)));
    g.globalAlpha = 1;
    g.fillStyle = dawn[step(u)];
    g.globalAlpha = a(u);
    g.fillRect(0, y, 1, 1);
    if (pale) { g.globalAlpha = pale; g.fillStyle = INK.paper; g.fillRect(0, y, 1, 1); }
  }
  return c;
}
/**
 * THE SHEET: one small picture for the whole climb: the paper with dabs pressed out of it, and in the holes the hour's own thin wash. So the hour
 * costs a frame nothing: it is in the one picture stretched over the view
 */
export class PaperSheet {
  /** what is drawn, and the bare paper with its holes */
  readonly cv: HTMLCanvasElement | null;
  readonly paper: HTMLCanvasElement | null;
  private readonly g: Ctx | null;
  private readonly m: Ctx | null;
  private readonly wash: HTMLCanvasElement | null;
  private readonly prints: Array<HTMLCanvasElement | null>;
  /** where colour has come in on it */
  readonly log = new Pressed();
  constructor(w: number, h: number, row: { top: number; foot: number }) {
    this.cv = canvas(w / SHEET + 1, h / SHEET + 1);
    this.paper = canvas(w / SHEET + 1, h / SHEET + 1);
    this.g = this.cv?.getContext('2d') ?? null;
    this.m = this.paper?.getContext('2d') ?? null;
    this.prints = Array.from({ length: PRINTS }, (_, i) => print(STROKE.round / SHEET, i * 200));
    this.wash = hours(this.cv?.height ?? 1, row, h, (u) => (u < 0.5 ? HOUR[0] + (HOUR[1] - HOUR[0]) * u * 2 : HOUR[1] + (HOUR[2] - HOUR[1]) * (u * 2 - 1)));
    const g = this.m, cv = this.paper;
    if (!g || !cv || !this.g) return;
    g.fillStyle = INK.paper;
    g.fillRect(0, 0, cv.width, cv.height);
    // (the paper's own unevenness: broad and faint)
    for (let i = 0; i < 90; i++) {
      const s = (120 + rnd(i) * 310) / SHEET, x = rnd(i + 300) * cv.width, y = rnd(i + 600) * cv.height, b = g.createRadialGradient(x, y, 0, x, y, s), col = INK.blotch[i % 2];
      b.addColorStop(0, `${col}55`); b.addColorStop(1, `${col}00`);
      g.fillStyle = b;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    this.g.drawImage(cv, 0, 0);
  }
  get bytes(): number { return this.cv ? this.cv.width * this.cv.height * 8 : 0; }
  /** a dab soaks in: `u` 0..1 through it, asked once a frame while it does */
  press(d: Dab, u: number, i: number) {
    const pic = this.prints[i % PRINTS], { g, m, cv, paper, wash } = this;
    if (!g || !m || !cv || !paper || !pic || !wash) return;
    const w = pic.width * (0.45 + 0.55 * u * (2 - u)), x = d.x / SHEET - w / 2, y = d.y / SHEET - w / 2;
    m.globalCompositeOperation = 'destination-out';
    m.globalAlpha = u >= 1 ? 1 : 0.16;
    m.drawImage(pic, x, y, w, w);
    // (that part of the sheet again: the wash, and what paper is left over it)
    const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), rw = Math.min(cv.width, Math.ceil(x + w)) - x0, rh = Math.min(cv.height, Math.ceil(y + w)) - y0;
    if (rw <= 0 || rh <= 0) return;
    this.log.add(x0, y0, x0 + rw, y0 + rh);
    g.clearRect(x0, y0, rw, rh);
    g.drawImage(wash, 0, y0, 1, rh, x0, y0, rw, rh);
    g.drawImage(paper, x0, y0, rw, rh, x0, y0, rw, rh);
  }
  /** THE WATER in ink: paper over it but for the holes (world px), a thin gray wash, and a brushed line along its top where there is no colour yet.
   *  `a`: how much of all that there is. CLEAR water has none of it: it is never to be taken for gray.
   *  Straight and still, as gray water is everywhere (openWaterArt.ts): only the brush is heavier here and lighter there */
  water(ctx: Ctx, r: { x0: number; x1: number; y: number }, v: View, k: Colour, a = 1) {
    const cv = this.paper, x0 = Math.max(r.x0, v.x0, 0), x1 = Math.min(r.x1, v.x1), y0 = Math.max(r.y, v.y0, 0), y1 = Math.min(v.y1, (cv?.height ?? 0) * SHEET);
    if (!cv || x1 <= x0 || y1 <= y0) return;
    const q = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'low';
    ctx.globalAlpha = a;
    ctx.drawImage(cv, x0 / SHEET, y0 / SHEET, (x1 - x0) / SHEET, (y1 - y0) / SHEET, x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = INK.water;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.imageSmoothingQuality = q;
    if (r.y < v.y0 - 30) { ctx.globalAlpha = 1; return; }
    ctx.fillStyle = INK.ink;
    // (its top: one long pull of the brush, pressed here and lifted there, run out to nothing where colour begins)
    const inked = (x: number) => k(x, r.y) < 0.5, thick = (x: number) => 2.7 + 1.9 * wander(x * 0.0071 + 3);
    ctx.beginPath();
    for (let x = Math.floor(x0 / 24) * 24, on = inked(x - 24), now = inked(x); x < x1; x += 24) {
      const next = inked(x + 24);
      if (now) {
        const t0 = on ? thick(x) : 0.4, t1 = next ? thick(x + 24) : 0.4, w0 = r.y + wander(x * 0.013) * 1.1, w1 = r.y + wander((x + 24) * 0.013) * 1.1;
        ctx.moveTo(x - 0.4, w0 - t0 * 0.4); ctx.lineTo(x + 24.4, w1 - t1 * 0.4); ctx.lineTo(x + 24.4, w1 + t1 * 0.6); ctx.lineTo(x - 0.4, w0 + t0 * 0.6); ctx.closePath();
      }
      on = now; now = next;
    }
    ctx.fill();
    // (its ripples: short strokes that swell and run out, thick by the top and fewer and finer the deeper they lie, the long ones over a paler, wider touch of the same brush)
    for (const wash of [true, false]) {
      ctx.globalAlpha = a * (wash ? 0.12 : 0.74);
      ctx.beginPath();
      for (let c = Math.floor((x0 - 150) / RIPPLE.cell); c * RIPPLE.cell < x1; c++) for (let i = 0; i < RIPPLE.deep.length; i++) {
        const n = c * 31 + i * 977;
        if (rnd(n) > RIPPLE.often[i]) continue;
        const long = (34 + 104 * rnd(n + 1) * rnd(n + 2)) * (1 - i * 0.08), x = c * RIPPLE.cell + rnd(n + 3) * RIPPLE.cell, y = r.y + RIPPLE.deep[i] + (rnd(n + 4) - 0.5) * 9, mid = x + long * (0.3 + 0.35 * rnd(n + 5));
        if ((wash && long < 58) || x < r.x0 || x + long > r.x1 || !inked(x) || !inked(x + long)) continue;
        const t = wash ? 5 + 3 * rnd(n + 6) : (1.5 + 2.3 * rnd(n + 6)) * (1 - i * 0.12), sag = (rnd(n + 7) - 0.35) * 5, end = y + (rnd(n + 8) - 0.5) * 3, dy = wash ? 2 : 0;
        ctx.moveTo(x, y + dy); ctx.quadraticCurveTo(mid, y + dy + sag - t, x + long, end + dy); ctx.quadraticCurveTo(mid + long * 0.08, y + dy + sag + t, x, y + dy); ctx.closePath();
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** CLEAR water where he has painted nothing yet: the hour's own colours laid thin, the paper warm in them, thinner the further from his colour. No line, no gray wash:
   *  those are the gray's, and it costs him a heart (water, above) */
  thinWater(ctx: Ctx, r: { x0: number; x1: number; y: number }, v: View, a = 1) {
    const cv = this.paper, x0 = Math.max(r.x0, v.x0, 0), x1 = Math.min(r.x1, v.x1), top = r.y + THIN.under, y0 = Math.max(top, v.y0, 0), y1 = Math.min(v.y1, (cv?.height ?? 0) * SHEET);
    if (!cv || x1 <= x0 || y1 <= y0) return;
    const q = ctx.imageSmoothingQuality, g = ctx.globalAlpha;
    ctx.imageSmoothingQuality = 'low';
    ctx.globalAlpha = g * a * THIN.paper;
    ctx.drawImage(cv, x0 / SHEET, y0 / SHEET, (x1 - x0) / SHEET, (y1 - y0) / SHEET, x0, y0, x1 - x0, y1 - y0);
    ctx.globalAlpha = g;
    ctx.imageSmoothingQuality = q;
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
  free() { for (const c of [this.cv, this.paper]) if (c) c.width = c.height = 0; }
}

// ───────────── his name
/** 'Pokey', written with a brush nearly dry: its strokes in order, a capital 20 tall, the line at y 0 */
const NAME: ReadonlyArray<readonly number[]> = [
  [2, 1, 2, -10, 4, -20], [-2, -16, 13, -26, 14, -15, 13, -7, 3, -8], [25, -9, 17, -9, 17, -3, 19, 2, 24, 0, 29, -5, 24, -9], [34, 1, 34, -10, 37, -21], [44, -10, 39, -6, 35, -5, 39, -3, 45, 1],
  [49, -4, 58, -5, 56, -9, 52, -11, 49, -6, 48, 1, 53, 1, 57, 0, 60, -3], [64, -9, 63, -1, 68, -2, 73, -4, 74, -10], [74, -10, 74, 3, 67, 9, 61, 12, 60, 6],
];
export const NAME_BOX = { w: 78, up: 22, down: 11 } as const;
/** his name with its left end at (x, y) on the line, `k` px a unit, `u` (0..1) of it written */
export function drawName(ctx: Ctx, x: number, y: number, k: number, u: number): void {
  if (u <= 0) return;
  const at = u * NAME.length;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(k, k);
  ctx.strokeStyle = INK.ink; ctx.lineCap = ctx.lineJoin = 'round';
  // (the body of the brush, and two hairs beside it that skip on the paper)
  for (const [dx, dy, w, a, dash] of [[0, 0, 2.3, 0.88, null], [0.9, 1.1, 0.9, 0.6, [7, 1.6, 3, 2.2]], [-1, -0.8, 0.7, 0.5, [4, 2.4, 9, 1.8]]] as const) {
    ctx.lineWidth = w; ctx.globalAlpha = a; ctx.setLineDash(dash ? [...dash] : []);
    ctx.beginPath();
    NAME.forEach((p, i) => {
      if (i >= at) return;
      ctx.moveTo(p[0] + dx, p[1] + dy);
      let j = 2;
      for (; j + 3 < p.length; j += 2) { const last = j + 5 >= p.length, ex = last ? p[j + 2] : (p[j] + p[j + 2]) / 2, ey = last ? p[j + 3] : (p[j + 1] + p[j + 3]) / 2; ctx.quadraticCurveTo(p[j] + dx, p[j + 1] + dy, ex + dx, ey + dy); }
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

// ───────────── the brush
const PER = 8, CHUNK = 14, SAMPLES = (CHUNK + 4) * PER;
interface Chunk { from: number; to: number; body: Path2D; hue: string; x0: number; x1: number; y0: number; y1: number }
/** the strands a dry brush parts into, across its width */
const STRANDS: ReadonlyArray<readonly [number, number]> = [[0, 0.17], [0.25, 0.43], [0.5, 0.64], [0.7, 0.8], [0.86, 1]];
/** a smooth wander, -1..1, along `x` */
const wander = (x: number): number => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = rnd(i), b = rnd(i + 1); return (a + (b - a) * u) * 2 - 1; };

/**
 * HIS LINE, drawn as one brush would (`fat`: how many times its width): thin where he was fast, thick and wet where he was slow or came down, parted
 * into its bristles at the end of a leap, its two edges never alike, round in every turn. In short lengths, each one shape, made once and filled
 * once a frame; only the last length and the way to where he is now are made as he goes
 */
export class Brush {
  private chunks: Chunk[] = [];
  private version = 0;
  private done = 0;
  // (one length's points, both edges, and how dry: filled again and again, never made in a frame)
  private readonly lx = new Float32Array(SAMPLES);
  private readonly ly = new Float32Array(SAMPLES);
  private readonly rx = new Float32Array(SAMPLES);
  private readonly ry = new Float32Array(SAMPLES);
  private readonly dr = new Uint8Array(SAMPLES);
  private count = 0;
  private readonly box = { x0: 0, x1: 0, y0: 0, y1: 0 };
  constructor(private readonly line: StrokeLine, private readonly row: { top: number; foot: number }, private readonly fat = 1) {}
  get lengths(): number { return this.chunks.length; }

  /** the brush over places a..b and, `him`, on to where he is; `end`: the run ends at b. The places pull the brush, it cuts no corner square */
  private trace(p: Ctx | Path2D, a: number, b: number, him: { x: number; y: number; wide: number } | null, end: boolean): boolean {
    const { xy, start, wet, dry } = this.line, last = him ? b + 2 : end ? b + 1 : b, stop = him || end ? b : Infinity;
    const X = (i: number) => (i > stop ? (him ? him.x : xy[b * 2]) : xy[i * 2]), Y = (i: number) => (i > stop ? (him ? him.y : xy[b * 2 + 1]) : xy[i * 2 + 1]), W = (i: number) => (i > stop ? (him ? him.wide : 0.3) : wet[i] / 100);
    const { lx, ly, rx, ry, dr, box } = this;
    let n = 0;
    box.x0 = box.y0 = Infinity; box.x1 = box.y1 = -Infinity;
    // (it begins a touch back in the length before it, so no hair shows between two)
    const back = a > 0 && !start[a] ? 1 : 0;
    for (let i = a - back; i < last; i++) {
      const o = i > 0 && (i > stop || !start[i]) ? i - 1 : i, ax = X(o), ay = Y(o), bx = X(i), by = Y(i), cx = X(i + 1), cy = Y(i + 1), dx = X(i + 2), dy = Y(i + 2), parted = i < b && dry[i] ? 1 : 0, w0 = W(i), w1 = parted ? Math.min(w0, W(i + 1)) : W(i + 1), fresh = i <= b && (start[i] || (i > 0 && dry[i - 1] && !parted));
      for (let s = i < a ? PER - 1 : n ? 1 : 0; s <= PER && n < SAMPLES; s++) {
        const f = s / PER, g = 1 - f, f2 = f * f, k0 = (g * g * g) / 6, k1 = (3 * f2 * f - 6 * f2 + 4) / 6, k2 = (-3 * f2 * f + 3 * f2 + 3 * f + 1) / 6, k3 = (f2 * f) / 6;
        const x = ax * k0 + bx * k1 + cx * k2 + dx * k3, y = ay * k0 + by * k1 + cy * k2 + dy * k3;
        let tx = -g * g * ax + (3 * f2 - 4 * f) * bx + (-3 * f2 + 2 * f + 1) * cx + f2 * dx, ty = -g * g * ay + (3 * f2 - 4 * f) * by + (-3 * f2 + 2 * f + 1) * cy + f2 * dy;
        const d = Math.hypot(tx, ty), u = f2 * (3 - 2 * f), first = fresh ? Math.sqrt(Math.min(1, 0.04 + f * 1.7)) : 1, half = (STROKE.wide / 2) * this.fat * (w0 + (w1 - w0) * u) * first, at = (i + f) * 2.6;
        if (d < 1e-3) { if (!n) { tx = 1; ty = 0; } else continue; } else { tx /= d; ty /= d; }
        const l = half * (1 + 0.36 * wander(at)), r = half * (1 + 0.36 * wander(at * 1.3 + 500));
        lx[n] = x - ty * l; ly[n] = y + tx * l; rx[n] = x + ty * r; ry[n] = y - tx * r; dr[n] = parted;
        n++;
        if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x; if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y;
      }
    }
    this.count = n;
    if (n < 2) return false;
    const m = STROKE.wide * this.fat * 2;
    box.x0 -= m; box.x1 += m; box.y0 -= m; box.y1 += m;
    for (let i = 0; i < n - 1;) {
      let j = i;
      while (j < n - 1 && dr[j] === dr[i]) j++;
      // (parted: every strand comes out of the wet brush; some run dry before it is down again, the others run on into it)
      if (dr[i]) for (let k = 0; k < STRANDS.length; k++) this.strand(p, Math.max(0, i - 3), Math.min(n - 1, j + 4 - (k % 2 ? 2 + Math.floor(rnd(a * 11 + k) * 6) : 0)), STRANDS[k][0], STRANDS[k][1]);
      else this.strand(p, i, j, 0, 1);
      i = j;
    }
    return true;
  }
  /** the part of the brush from `u` to `v` across it, over samples i..j */
  private strand(p: Ctx | Path2D, i: number, j: number, u: number, v: number) {
    if (j <= i) return;
    const { lx, ly, rx, ry } = this;
    for (let k = i; k <= j; k++) { const x = lx[k] + (rx[k] - lx[k]) * u, y = ly[k] + (ry[k] - ly[k]) * u; if (k === i) p.moveTo(x, y); else p.lineTo(x, y); }
    for (let k = j; k >= i; k--) p.lineTo(lx[k] + (rx[k] - lx[k]) * v, ly[k] + (ry[k] - ly[k]) * v);
    p.closePath();
  }
  private hue(y: number): string { return hueAt((this.row.foot - y) / (this.row.foot - this.row.top)); }

  /** lengths that are whole now get their shape: at most `most` */
  build(most = 3) {
    if (typeof Path2D === 'undefined') return;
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
        const body = new Path2D();
        if (this.trace(body, this.done, to, null, run)) this.chunks.push({ from: this.done, to, body, hue: this.hue(y0), ...this.box });
      }
      this.done = run ? to + 1 : to;
    }
  }
  /** the line in view, on to `him`, its tip */
  draw(ctx: Ctx, v: View, him: { x: number; y: number; wide: number } | null) {
    this.build();
    for (const c of this.chunks) if (c.x0 <= v.x1 && c.x1 >= v.x0 && c.y0 <= v.y1 && c.y1 >= v.y0) { ctx.fillStyle = c.hue; ctx.fill(c.body); }
    const b = this.line.n - 1;
    if (b < this.done) return;
    ctx.beginPath();
    if (!this.trace(ctx, this.done, b, him, false)) return;
    ctx.fillStyle = this.hue(this.line.xy[this.done * 2 + 1]);
    ctx.fill();
  }
  // ── the look back: his first n places. The lengths that are whole are painted onto the picture itself (`onto`), once each; only the last is drawn live
  private laid = 0;
  lay(n: number, onto: (paint: (c: Ctx) => void) => void) {
    this.build(8);
    const rim = (c: Ctx, p: Path2D) => { c.strokeStyle = INK.paper; c.lineWidth = RIM; c.lineJoin = 'round'; c.stroke(p); };
    const body = (c: Ctx, q: Chunk | undefined) => { if (q) { c.fillStyle = q.hue; c.fill(q.body); } };
    while (this.laid < this.chunks.length && this.chunks[this.laid].to < n) {
      const q = this.chunks[this.laid], before = this.chunks[this.laid - 1];
      // (its rim runs over the end of the length before it, which is filled again)
      onto((c) => { rim(c, q.body); body(c, before); body(c, q); });
      this.laid++;
    }
  }
  /** (after `lay`, over the picture) */
  drawTo(ctx: Ctx, n: number) {
    const before = this.chunks[this.laid - 1], next = this.chunks[this.laid], from = next ? next.from : this.done, b = Math.min(n - 1, this.line.n - 1, from + CHUNK);
    if (b <= from) return;
    const tail = () => { ctx.beginPath(); return this.trace(ctx, from, b, null, n >= this.line.n); };
    if (!tail()) return;
    ctx.strokeStyle = INK.paper; ctx.lineWidth = RIM; ctx.lineJoin = 'round';
    ctx.stroke();
    if (before) { ctx.fillStyle = before.hue; ctx.fill(before.body); }
    tail();
    ctx.fillStyle = this.hue(this.line.xy[from * 2 + 1]);
    ctx.fill();
  }
}
/** the edge of bare paper round his line in the look back (world px) */
const RIM = 15;

/** a blot, of the colour on his brush there: where he came down hard, or was put back from. Three shapes, each made once */
const blotShapes: Path2D[] = [];
export function warmBlots(): void {
  if (blotShapes.length || typeof Path2D === 'undefined') return;
  for (let k = 0; k < 3; k++) {
    const p = new Path2D();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2, r = 25 + 5 * Math.sin(a * 3 + k) + 4 * Math.sin(a * 7 + k * 2) + (rnd((i % 40) + k * 50) > 0.8 ? 9 : 0), x = Math.cos(a) * r * 1.25, y = Math.sin(a) * r * 0.8;
      if (i) p.lineTo(x, y); else p.moveTo(x, y);
    }
    for (let i = 0; i < 12; i++) {
      const a = rnd(i + k * 70 + 9) * Math.PI * 2, d = 38 + 30 * rnd(i + k * 70 + 30), r = 1.5 + 4.2 * rnd(i + k * 70 + 60), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.72;
      p.moveTo(x + r, y); p.arc(x, y, r, 0, 7);
    }
    blotShapes.push(p);
  }
}
export function drawBlot(ctx: Ctx, i: number, x: number, y: number, hue: string, s = 1): void {
  const p = blotShapes[i % 3];
  if (!p) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = hue;
  ctx.fill(p);
  ctx.restore();
}

// ───────────── the look back
/** a picture another piece showed him, and where it stands (world px) */
export interface Seen {
  pic: HTMLCanvasElement; x: number; y: number; w: number; h: number;
  /** what it is now (0 all ink, 1 all painted, 2 half and half; none: not asked yet), how much colour lay on it then, and its half inked picture */
  kind?: number; sum?: number; mix?: HTMLCanvasElement | null;
  /** the same as it will be when the next look at the paper is shown (`turn`: which look) */
  turn?: number; kind2?: number; sum2?: number; mix2?: HTMLCanvasElement | null;
  /** when it was last drawn (s) */
  asked?: number;
}
export interface PictureOf {
  row: { x0: number; x1: number; top: number; foot: number };
  sun: { x: number; y: number; r: number };
  paper: HTMLCanvasElement | null;
  pieces: readonly InkPiece[];
  seen: readonly Seen[];
  inked: Inked;
  birds: readonly PaperBird[];
  lianas: ReadonlyArray<{ x: number; top: number; bottom: number }>;
  /** water that lies at the foot of it (its top) */
  water: ReadonlyArray<{ x0: number; x1: number; y: number }>;
  colour: Colour;
}
/**
 * THE WHOLE CLIMB, small: made at the door from what is kept anyway, a part a step so no frame waits for it (`grow`): the climb's hours; the paper with the
 * very holes he made laid over them, and on that paper, behind what he painted, the sun; a ragged edge all round; every root, liana and other thing
 * as it stands, ink or painted. Nothing is held until then
 */
export class Picture {
  readonly cv: HTMLCanvasElement | null;
  /** picture px to a world px */
  readonly k: number;
  /** all of it is there */
  done = false;
  private at = 0;
  private readonly row: PictureOf['row'];
  constructor(private readonly of: PictureOf) {
    const { row } = of, w = row.x1 - row.x0, h = row.foot - row.top;
    this.row = row;
    // (sharp enough for the sideways look, which goes along the line at three quarters of the view's width)
    this.k = Math.min(880 / w, 1900 / h);
    this.cv = canvas(w * this.k, h * this.k);
  }
  /** the next part of it */
  grow(): void {
    const g = this.cv?.getContext('2d'), n = this.at++, { of } = this, PART = 45;
    if (!g || !this.cv) { this.done = true; return; }
    if (n === 0) { this.ground(g, this.cv); return; }
    if (n === 1) { this.edge(g, this.cv); return; }
    const a = (n - 2) * PART;
    if (a < of.pieces.length) { this.onto((c) => { for (const q of of.pieces.slice(a, a + PART)) { const p = pairs.get(q.key); if (p) c.drawImage(q.on ? p.paint : p.ink, q.x, q.y, q.w, q.h); } }); return; }
    // (a few a step: each is cut to its own ink, and that is let go at once)
    const SOME = 10, b = (n - 2 - Math.ceil(of.pieces.length / PART)) * SOME;
    if (b < of.seen.length) {
      this.onto((c) => of.inked.onto(c, of.seen.slice(b, b + SOME)));
      return;
    }
    this.onto((c) => {
      for (const b of of.birds) drawPaperBird(c, b, 0, true);
      for (const l of of.lianas) drawInkLiana(c, l.x, l.top, l.bottom - l.top, 0, of.colour);
    });
    this.done = true;
  }
  private ground(g: Ctx, cv: HTMLCanvasElement) {
    const { row, paper, sun, water } = this.of, w = row.x1 - row.x0, h = row.foot - row.top, k = this.k, wash = hours(256, { top: 0, foot: h }, h, () => 1, 0.42);
    g.imageSmoothingQuality = 'high';
    if (wash) g.drawImage(wash, 0, 0, cv.width, cv.height);
    if (!paper) return;
    // (the sun is painted on the bare paper alone: what he painted stands before it. On a small sheet of its own, let go at once)
    const c = canvas(w / SHEET * 2, h / SHEET * 2), p = c?.getContext('2d');
    if (!c || !p) return;
    const K = c.width / w, x = (sun.x - row.x0) * K, y = (sun.y - row.top) * K, R = sun.r * K;
    p.drawImage(paper, row.x0 / SHEET, row.top / SHEET, w / SHEET, h / SHEET, 0, 0, c.width, c.height);
    p.globalCompositeOperation = 'source-atop';
    const glow = p.createRadialGradient(x, y, R * 0.7, x, y, R * 2.3);
    glow.addColorStop(0, 'rgba(255, 214, 96, 0.62)'); glow.addColorStop(0.4, 'rgba(255, 222, 130, 0.26)'); glow.addColorStop(1, 'rgba(255, 230, 160, 0)');
    p.fillStyle = glow;
    p.fillRect(0, 0, c.width, c.height);
    // (laid on as a wash is: a print of the same brush, its rim uneven, twice)
    const disc = print(R, 77, 'rgb(255, 209, 84)'), heart = print(R * 0.72, 131, 'rgb(255, 224, 128)');
    if (disc) { p.globalAlpha = 0.95; p.drawImage(disc, x - disc.width / 2, y - disc.height / 2); }
    if (heart) { p.globalAlpha = 0.6; p.drawImage(heart, x - heart.width / 2, y - heart.height / 2); }
    // (the water it began over: a thin gray wash that runs out below)
    for (const q of water) {
      const a = (q.x0 - row.x0) * K, b = (q.x1 - row.x0) * K, t = (q.y - row.top) * K, d = 230 * K, s = p.createLinearGradient(0, t, 0, t + d);
      s.addColorStop(0, 'rgba(92, 100, 118, 0.5)'); s.addColorStop(1, 'rgba(92, 100, 118, 0)');
      p.globalAlpha = 1; p.fillStyle = s; p.fillRect(a, t, b - a, d);
    }
    g.drawImage(c, 0, 0, cv.width, cv.height);
    c.width = c.height = 0;
    g.strokeStyle = INK.ink; g.globalAlpha = 0.55; g.lineWidth = 2;
    for (const q of water) { g.beginPath(); for (let X = Math.max(row.x0, q.x0); X <= Math.min(row.x1, q.x1); X += 30) g.lineTo((X - row.x0) * k, (q.y - row.top) * k + wander(X * 0.013) * 2.2); g.stroke(); }
    g.globalAlpha = 1;
  }
  /** the picture has no cut edge: paper runs in over it, further here and less there */
  private edge(g: Ctx, cv: HTMLCanvasElement) {
    // (deep and uneven: held sideways it is drawn twice as big while it rolls, and a shallow edge was a ruled one there)
    const r = 58, prints = [0, 1, 2].map((i) => print(r, 900 + i * 50, INK.paper)), round = 2 * (cv.width + cv.height);
    for (let at = 0, i = 0; at < round; at += r * 0.4, i++) {
      const side = at < cv.width ? 0 : at < cv.width + cv.height ? 1 : at < 2 * cv.width + cv.height ? 2 : 3, along = side === 0 ? at : side === 1 ? at - cv.width : side === 2 ? at - cv.width - cv.height : at - 2 * cv.width - cv.height;
      const e = prints[i % 3], out = r * (0.78 - 0.74 * (0.5 + 0.5 * wander(i * 0.37))), x = side === 0 || side === 2 ? along : side === 1 ? cv.width + out : -out, y = side === 1 || side === 3 ? along : side === 2 ? cv.height + out : -out;
      if (e) g.drawImage(e, x - e.width / 2, y - e.height / 2);
    }
  }
  /** paints on it in world px */
  readonly onto = (paint: (c: Ctx) => void) => {
    const g = this.cv?.getContext('2d');
    if (!g) return;
    g.save();
    g.scale(this.k, this.k);
    g.translate(-this.row.x0, -this.row.top);
    paint(g);
    g.restore();
  };
  get bytes(): number { return this.cv ? this.cv.width * this.cv.height * 4 : 0; }
  free() { if (this.cv) this.cv.width = this.cv.height = 0; }
}
