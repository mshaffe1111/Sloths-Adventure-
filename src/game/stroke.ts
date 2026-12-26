/**
 * stroke — HIS CLIMB PAINTS THE PICTURE (World 6, 6-8; ENG-W6STROKE): a climb begins as ink on bare paper. Behind him runs ONE BRUSHSTROKE, the
 * way he took; where it passes, colour comes in and stays. Stopping never breaks it, a fall leaves a blot, and at the door the picture draws back
 * until the whole climb is on one screen with his own line through it.
 *
 * Pure: the row a level writes, what is refused, the numbers, his line (points, never pictures; kept for this play only) and what the paper hides.
 * Drawn by strokeArt.ts, run by pieces/strokePiece.ts, laid by direct/lay.ts (DirectLayout.stroke). No engine, no canvas, no stage.
 */

import { birdFaults } from './strokeBirds.ts';

/** a root he stands on, ink until his line has passed it: its walkable top at `y` (the pictures: strokeArt.ts INK_FRAMES) */
export interface InkRoot { x0: number; x1: number; y: number; look?: 'shelf' | 'plank' | 'arch' | /** a paper bird that gets up and flies (strokeBirds.ts): it needs its `creak` */ 'heron'; /** a CREAKING BRANCH: it holds him this long once he is on it (s), then breaks; whole again when he comes back to life */ creak?: number }
/** a root he climbs, ink until his line has run up it */
export interface InkClimb { x: number; top: number; bottom: number }
/** a liana that swings by itself (one on the stage's bar is laid as ever, Beat.lianas: any liana of the level is drawn in ink) */
export interface InkLiana { x: number; top: number; bottom: number }
/** THE SUN in the look back, low behind what he painted: its middle and how big it is */
export interface InkSun { x: number; y: number; r: number }
/** THE ROW, one a level: the part of the world that is the picture (`x0`..`x1`, `top`..`foot`), and the roots in it */
export interface StrokeRow { x0: number; x1: number; top: number; foot: number; roots?: InkRoot[]; climbs?: InkClimb[]; lianas?: InkLiana[]; sun?: InkSun }

export const STROKE = {
  /** his line: it is kept this far over his feet (px) and drawn this wide */
  up: 34, wide: 17,
  /** a place is kept where the way bends (`bend` px off the way it was going), at the least `step` from the last (px); on a straight run every `far` */
  step: 26, far: 130, bend: 3,
  /** the most places kept: past it every other one goes, so the line is never cut short (7 bytes each) */
  most: 3000,
  /** moved further than this in one step (px), he was put there: a blot where he was, and the brush lifts */
  put: 60,
  /** a drop this deep (px) that ends on his feet leaves a blot too */
  drop: 260,
  /** THE BRUSH by how he moves: this wide standing, at a run and flying (shares of `wide`), and where he comes down; dry after this long in the air on the way down (s) */
  slow: 1.55, run: 0.8, fly: 0.55, land: 1.6, dry: 0.3,
  /** the most blots kept */
  blots: 60,
  /** colour comes in this far round the line (px), a dab every so many px, over this long (s) */
  round: 250, dab: 90, soak: 0.7,
  /** paper is reckoned solid or not in squares this big (px) */
  cell: 128,
} as const;

/**
 * the look back at the door (s): the picture comes up (`in`), his line draws itself again from the first claw (`line`), and it rests. On an upright view it
 * draws back first (`back`) and the whole climb stands there as the line goes up it; on a sideways one it is a long scroll that rolls up with the
 * line, near enough to read, and only then draws back to the whole of it
 */
export const LOOK_BACK = { in: 0.35, back: 0.9, line: 4.6, rest: 1.6, /** the picture whole, he signs it over so long */ sign: 0.7, /** sideways: the scroll is this share of the view wide as it rolls */ wide: 0.74, /** his line is this many times as wide in it */ fat: 2.4 } as const;
export const lookBackSecs = LOOK_BACK.in + LOOK_BACK.back + LOOK_BACK.line + LOOK_BACK.rest;

/** the picture may be this many times as tall as it is wide: past it Pokey's line is a thread down the middle of a sideways screen */
export const PICTURE = { tallest: 2.2, shortest: 0.8, least: 900 } as const;

/** what is wrong with a row, in words (none: it may be laid) */
export function strokeFaults(r: StrokeRow, world: { width: number; height: number; exit: { x: number; floor: number }; spawn: { x: number; floor: number } }): string[] {
  const out: string[] = [], w = r.x1 - r.x0, h = r.foot - r.top;
  if (!(w > 0 && h > 0)) return [`its picture (x ${r.x0} to ${r.x1}, y ${r.top} to ${r.foot}) has no size`];
  if (r.x0 < 0 || r.x1 > world.width || r.top < 0 || r.foot > world.height) out.push(`its picture (x ${r.x0} to ${r.x1}, y ${r.top} to ${r.foot}) runs out of the world (${world.width} x ${world.height})`);
  if (Math.max(world.width, world.height) > 32000) out.push(`a world ${world.width} x ${world.height}: his line is kept in whole numbers up to 32,000`);
  if (h < PICTURE.least) out.push(`a climb of ${h} px: under ${PICTURE.least} there is nothing to look back at`);
  if (h > w * PICTURE.tallest) out.push(`its picture is ${(h / w).toFixed(1)} times as tall as it is wide, over ${PICTURE.tallest}: on a sideways screen it is a thread. Wind the climb from side to side`);
  if (h < w * PICTURE.shortest) out.push(`its picture is ${(w / h).toFixed(1)} times as wide as it is tall: this is for a climb`);
  for (const [name, p] of [['the start', world.spawn], ['the door', world.exit]] as const) if (p.x < r.x0 || p.x > r.x1 || p.floor < r.top || p.floor > r.foot) out.push(`${name} (${p.x}, ${p.floor}) is outside its picture`);
  if (!(world.exit.floor < world.spawn.floor)) out.push('the door is no higher than the start: this is for a climb');
  for (const q of r.roots ?? []) {
    if (!(q.x1 - q.x0 >= 90)) out.push(`the ink root at x ${q.x0}..${q.x1} is under 90 px wide`);
    if (q.x0 < r.x0 || q.x1 > r.x1 || q.y < r.top || q.y > r.foot) out.push(`the ink root at x ${q.x0}..${q.x1}, y ${q.y} is outside the picture`);
  }
  for (const q of r.roots ?? []) if (q.look === 'heron') out.push(...birdFaults(q));
  for (const q of r.roots ?? []) if (q.look !== 'heron' && q.creak !== undefined && !(q.creak >= 0.8)) out.push(`the creaking branch at x ${q.x0}..${q.x1} holds ${q.creak} s, under 0.8`);
  for (const l of r.lianas ?? []) if (!(l.bottom - l.top >= 160) || l.x < r.x0 || l.x > r.x1 || l.top < r.top || l.bottom > r.foot) out.push(`the ink liana at x ${l.x}: 160 px long or more, inside the picture`);
  if (r.sun && (!(r.sun.r >= 80) || r.sun.x - r.sun.r < r.x0 || r.sun.x + r.sun.r > r.x1 || r.sun.y - r.sun.r < r.top || r.sun.y + r.sun.r > r.foot)) out.push(`its sun (${r.sun.x}, ${r.sun.y}, ${r.sun.r} px round): 80 or more, all of it inside the picture`);
  for (const c of r.climbs ?? []) {
    if (!(c.bottom - c.top >= 120)) out.push(`the ink climb at x ${c.x} is under 120 px tall`);
    if (c.x < r.x0 || c.x > r.x1 || c.top < r.top || c.bottom > r.foot) out.push(`the ink climb at x ${c.x} is outside the picture`);
  }
  return out;
}

/** HIS LINE: the places it bends at, newest last. `start[i]` 1: the brush came down here (the first, and after every put-back) */
export class StrokeLine {
  readonly xy = new Int16Array(STROKE.most * 2);
  readonly start = new Uint8Array(STROKE.most);
  /** how wide the brush was at each place (a hundredth of STROKE.wide), and 1 where its bristles were dry */
  readonly wet = new Uint8Array(STROKE.most);
  readonly dry = new Uint8Array(STROKE.most);
  n = 0;
  /** how many times it was thinned (each time the least distance between places doubles) */
  thinned = 0;
  /** counted up whenever kept places move in the array (what was drawn from them is made again) */
  version = 0;
  readonly blots: Array<{ x: number; y: number; at: number }> = [];
  private ang = NaN;
  private lift = true;
  private lx = 0;
  private ly = 0;
  private w = 100;
  private d: 0 | 1 = 0;
  /** he stands: the paint pools where the line ends (never further than `to`) */
  pool(to: number, by: number) { const i = this.n - 1; if (i >= 0) this.wet[i] = Math.min(Math.max(this.wet[i], to * 100), this.wet[i] + by * 100); }

  get bytes(): number { return this.xy.byteLength + this.start.byteLength * 3; }
  /** the brush lifts: the next place starts a new run */
  up() { this.lift = true; this.ang = NaN; }
  /** he is at (x, y), the brush `wide` (1 its usual) and `dry` or not: true when a place is kept. `now`: keep it whatever the way does (he landed) */
  add(x: number, y: number, wide = 1, dry = false, now = false): boolean {
    this.w = Math.round(Math.max(20, Math.min(250, wide * 100))); this.d = dry ? 1 : 0;
    if (this.lift) { this.keep(x, y, 1); this.lift = false; this.lx = x; this.ly = y; return true; }
    const i = (this.n - 1) * 2, dx = x - this.xy[i], dy = y - this.xy[i + 1], d = Math.hypot(dx, dy), wx = this.lx, wy = this.ly, was = Math.hypot(wx - this.xy[i], wy - this.xy[i + 1]), step = STROKE.step * 2 ** this.thinned;
    this.lx = x; this.ly = y;
    if (now && d > 8) { this.keep(x, y, 0); this.ang = NaN; return true; }
    if (d < step && was < step) return false;
    // (it bends when he is this far off the way it was going: the place kept is the last one before the bend, so no corner is cut)
    const aside = Number.isNaN(this.ang) ? 0 : Math.abs(dx * Math.sin(this.ang) - dy * Math.cos(this.ang)), on = Number.isNaN(this.ang) || dx * Math.cos(this.ang) + dy * Math.sin(this.ang) > 0;
    if (Number.isNaN(this.ang)) this.ang = Math.atan2(dy, dx);
    if (aside < STROKE.bend && on && d < STROKE.far) return false;
    if (was >= step && d < STROKE.far * 2) { this.keep(wx, wy, 0); this.ang = Math.atan2(y - wy, x - wx); if (Math.hypot(x - wx, y - wy) < 0.5) this.ang = NaN; } else { this.keep(x, y, 0); this.ang = Math.atan2(dy, dx); }
    return true;
  }
  /** a blot at (x, y), `at` places into the line */
  blot(x: number, y: number) {
    if (this.blots.length < STROKE.blots) this.blots.push({ x: Math.round(x), y: Math.round(y), at: this.n });
  }
  private keep(x: number, y: number, s: 0 | 1) {
    if (this.n >= STROKE.most) this.thin();
    this.xy[this.n * 2] = Math.round(x); this.xy[this.n * 2 + 1] = Math.round(y); this.start[this.n] = s; this.wet[this.n] = this.w; this.dry[this.n] = this.d;
    this.n++;
  }
  /** every other place goes, never the first or last of a run */
  private thin() {
    let k = 0, odd = false;
    const moved = new Int32Array(this.n + 1);
    for (let i = 0; i < this.n; i++) {
      moved[i] = k;
      const end = this.start[i] || i === this.n - 1 || this.start[i + 1];
      odd = !odd;
      if (!end && odd) continue;
      this.xy[k * 2] = this.xy[i * 2]; this.xy[k * 2 + 1] = this.xy[i * 2 + 1]; this.start[k] = this.start[i]; this.wet[k] = this.wet[i]; this.dry[k] = this.dry[i];
      k++;
    }
    moved[this.n] = k;
    // (runs of two all the way down: nothing left to thin but the oldest)
    if (k >= STROKE.most) { const cut = STROKE.most >> 2; this.xy.copyWithin(0, cut * 2); this.start.copyWithin(0, cut); this.wet.copyWithin(0, cut); this.dry.copyWithin(0, cut); k -= cut; this.start[0] = 1; for (let i = 0; i < moved.length; i++) moved[i] = Math.max(0, moved[i] - cut); }
    for (const b of this.blots) b.at = moved[Math.min(b.at, this.n)];
    this.n = k;
    this.thinned++;
    this.version++;
  }
}

const FIELD = 40;
/** WHERE THE PAPER IS STILL SOLID, in squares (STROKE.cell): a square a dab has touched is not. `box`: the largest solid box of a view */
export class PaperGrid {
  readonly cols: number;
  readonly rows: number;
  readonly touched: Uint8Array;
  version = 0;
  /** HOW MUCH COLOUR there is, 0 to 255, in small squares (FIELD px): it comes in as the dabs soak, soft at their rims */
  readonly field: Uint8Array;
  readonly fc: number;
  readonly fr: number;
  private readonly high: Uint8Array;
  private key = '';
  private last: { x0: number; x1: number; y0: number; y1: number } | null = null;
  constructor(readonly w: number, readonly h: number) {
    this.cols = Math.ceil(w / STROKE.cell); this.rows = Math.ceil(h / STROKE.cell);
    this.touched = new Uint8Array(this.cols * this.rows);
    this.high = new Uint8Array(this.cols);
    this.fc = Math.ceil(w / FIELD) + 1; this.fr = Math.ceil(h / FIELD) + 1;
    this.field = new Uint8Array(this.fc * this.fr);
  }
  touch(x: number, y: number, r: number) {
    const C = STROKE.cell, a = Math.max(0, Math.floor((x - r) / C)), b = Math.min(this.cols - 1, Math.floor((x + r) / C)), c = Math.max(0, Math.floor((y - r) / C)), d = Math.min(this.rows - 1, Math.floor((y + r) / C));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
      const k = j * this.cols + i;
      if (this.touched[k]) continue;
      const nx = Math.max(i * C, Math.min(x, (i + 1) * C)), ny = Math.max(j * C, Math.min(y, (j + 1) * C));
      if (Math.hypot(nx - x, ny - y) < r) { this.touched[k] = 1; this.version++; }
    }
  }
  /** a dab at (x, y), `u` (0..1) of the way soaked in */
  soak(x: number, y: number, r: number, u: number) {
    const a = Math.max(0, Math.ceil((x - r) / FIELD)), b = Math.min(this.fc - 1, Math.floor((x + r) / FIELD)), c = Math.max(0, Math.ceil((y - r) / FIELD)), d = Math.min(this.fr - 1, Math.floor((y + r) / FIELD));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
      const q = Math.hypot(i * FIELD - x, j * FIELD - y) / r, v = Math.round(255 * u * Math.min(1, Math.max(0, (1 - q) / 0.32))), k = j * this.fc + i;
      if (v > this.field[k]) this.field[k] = v;
    }
  }
  /** how much colour there is at (x, y), 0..1 */
  colour(x: number, y: number, f = this.field): number {
    const i = Math.max(0, Math.min(this.fc - 1.001, x / FIELD)), j = Math.max(0, Math.min(this.fr - 1.001, y / FIELD)), a = Math.floor(i), b = Math.floor(j), u = i - a, v = j - b, k = b * this.fc + a;
    return ((f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + this.fc] * (1 - u) + f[k + this.fc + 1] * u) * v) / 255;
  }
  /** the largest box of whole squares in the view with no dab in it (world px), or none. Worked out again only when the squares in view, or they, change */
  box(x0: number, x1: number, y0: number, y1: number): { x0: number; x1: number; y0: number; y1: number } | null {
    const C = STROKE.cell, a = Math.max(0, Math.floor(x0 / C)), b = Math.min(this.cols - 1, Math.floor((x1 - 1) / C)), c = Math.max(0, Math.floor(y0 / C)), d = Math.min(this.rows - 1, Math.floor((y1 - 1) / C));
    const key = `${a},${b},${c},${d},${this.version}`;
    if (key === this.key) return this.last;
    this.key = key;
    let best = 0;
    this.last = null;
    this.high.fill(0);
    for (let j = c; j <= d; j++) {
      for (let i = a; i <= b; i++) this.high[i] = this.touched[j * this.cols + i] ? 0 : this.high[i] + 1;
      for (let i = a; i <= b; i++) for (let k = i, low = 255; k <= b && this.high[k]; k++) {
        low = Math.min(low, this.high[k]);
        const area = low * (k - i + 1);
        if (area > best) { best = area; this.last = { x0: i * C, x1: (k + 1) * C, y0: (j - low + 1) * C, y1: (j + 1) * C }; }
      }
    }
    return this.last;
  }
}

/** how wide the brush is at `v` px/s (a share of STROKE.wide): thick and wet where he is slow, thin where he is fast */
export function wideAt(v: number): number {
  const S = STROKE;
  return v < 285 ? S.slow + (S.run - S.slow) * Math.sqrt(v / 285) : S.run + (S.fly - S.run) * Math.min(1, (v - 285) / 350);
}
