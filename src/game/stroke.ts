/**
 * stroke — HIS CLIMB PAINTS THE PICTURE (World 6, 6-8; ENG-W6STROKE): a climb begins as ink on bare paper. Behind him runs ONE BRUSHSTROKE, the
 * way he took; where it passes, colour comes in and stays. Stopping never breaks it, a fall leaves a blot, and at the door the picture draws back
 * until the whole climb is on one screen with his own line through it.
 *
 * Pure: the row a level writes, what is refused, the numbers, his line (points, never pictures; kept for this play only) and what the paper hides.
 * Drawn by strokeArt.ts, run by pieces/strokePiece.ts, laid by direct/lay.ts (DirectLayout.stroke). No engine, no canvas, no stage.
 */

/** HOW COLOUR COMES IN. 'patch': soft holes in the paper round his line, the forest behind them; 'storey': the paper goes a floor at a time;
 *  'band': the paper stays, and a broad wash of colour lies along his line (no forest is ever drawn) */
export type StrokePaint = 'patch' | 'storey' | 'band';
export const STROKE_PAINTS: readonly StrokePaint[] = ['patch', 'storey', 'band'];

/** a root he stands on, ink until his line has passed it: its walkable top at `y` (the pictures: strokeArt.ts INK_FRAMES) */
export interface InkRoot { x0: number; x1: number; y: number; look?: 'shelf' | 'plank' | 'arch' }
/** a root he climbs, ink until his line has run up it */
export interface InkClimb { x: number; top: number; bottom: number }
/** THE ROW, one a level: the part of the world that is the picture (`x0`..`x1`, `top`..`foot`), how colour comes in, and the roots in it */
export interface StrokeRow { x0: number; x1: number; top: number; foot: number; paint?: StrokePaint; roots?: InkRoot[]; climbs?: InkClimb[] }

export const STROKE = {
  /** his line: it is kept this far over his feet (px) and drawn this wide */
  up: 34, wide: 17,
  /** a place is kept where the way bends (`bend` px off the way it was going), at the least `step` from the last (px); on a straight run every `far` */
  step: 26, far: 130, bend: 3,
  /** the most places kept: past it every other one goes, so the line is never cut short (6 bytes each) */
  most: 3000,
  /** moved further than this in one step (px), he was put there: a blot where he was, and the brush lifts */
  put: 60,
  /** a drop this deep (px) that ends on his feet leaves a blot too */
  drop: 260,
  /** the most blots kept */
  blots: 60,
  /** colour comes in this far round the line (px), a dab every so many px, over this long (s) */
  round: 250, dab: 90, soak: 0.7,
  /** 'band': the wash is this far round the line */
  band: 130,
  /** 'storey': how tall a floor of colour is (px), and how long its front takes to rise (s) */
  storey: 420, rise: 1.1,
  /** paper is reckoned solid or not in squares this big (px) */
  cell: 128,
} as const;

/**
 * the look back at the door (s): the picture comes up (`in`), his line draws itself again from the first claw (`line`), and it rests. On an upright view it
 * draws back first (`back`) and the whole climb stands there as the line goes up it; on a sideways one it is a long scroll that rolls up with the
 * line, near enough to read, and only then draws back to the whole of it
 */
export const LOOK_BACK = { in: 0.35, back: 1.3, line: 4.4, rest: 1.4, /** sideways: the scroll is this share of the view wide as it rolls */ wide: 0.6 } as const;
export const lookBackSecs = LOOK_BACK.in + LOOK_BACK.back + LOOK_BACK.line + LOOK_BACK.rest;

/** the picture may be this many times as tall as it is wide: past it Pokey's line is a thread down the middle of a sideways screen */
export const PICTURE = { tallest: 2.2, shortest: 0.8, least: 900, /** it is begun when he is this far up the climb (a share) */ from: 0.72 } as const;

/** what is wrong with a row, in words (none: it may be laid) */
export function strokeFaults(r: StrokeRow, world: { width: number; height: number; exit: { x: number; floor: number }; spawn: { x: number; floor: number } }): string[] {
  const out: string[] = [], w = r.x1 - r.x0, h = r.foot - r.top;
  if (!(w > 0 && h > 0)) return [`its picture (x ${r.x0} to ${r.x1}, y ${r.top} to ${r.foot}) has no size`];
  if (r.x0 < 0 || r.x1 > world.width || r.top < 0 || r.foot > world.height) out.push(`its picture (x ${r.x0} to ${r.x1}, y ${r.top} to ${r.foot}) runs out of the world (${world.width} x ${world.height})`);
  if (Math.max(world.width, world.height) > 32000) out.push(`a world ${world.width} x ${world.height}: his line is kept in whole numbers up to 32,000`);
  if (r.paint !== undefined && !STROKE_PAINTS.includes(r.paint)) out.push(`no way of colouring called '${r.paint}' (${STROKE_PAINTS.join(', ')})`);
  if (h < PICTURE.least) out.push(`a climb of ${h} px: under ${PICTURE.least} there is nothing to look back at`);
  if (h > w * PICTURE.tallest) out.push(`its picture is ${(h / w).toFixed(1)} times as tall as it is wide, over ${PICTURE.tallest}: on a sideways screen it is a thread. Wind the climb from side to side`);
  if (h < w * PICTURE.shortest) out.push(`its picture is ${(w / h).toFixed(1)} times as wide as it is tall: this is for a climb`);
  for (const [name, p] of [['the start', world.spawn], ['the door', world.exit]] as const) if (p.x < r.x0 || p.x > r.x1 || p.floor < r.top || p.floor > r.foot) out.push(`${name} (${p.x}, ${p.floor}) is outside its picture`);
  if (!(world.exit.floor < world.spawn.floor)) out.push('the door is no higher than the start: this is for a climb');
  for (const q of r.roots ?? []) {
    if (!(q.x1 - q.x0 >= 90)) out.push(`the ink root at x ${q.x0}..${q.x1} is under 90 px wide`);
    if (q.x0 < r.x0 || q.x1 > r.x1 || q.y < r.top || q.y > r.foot) out.push(`the ink root at x ${q.x0}..${q.x1}, y ${q.y} is outside the picture`);
  }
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

  get bytes(): number { return this.xy.byteLength + this.start.byteLength; }
  /** the brush lifts: the next place starts a new run */
  up() { this.lift = true; this.ang = NaN; }
  /** he is at (x, y): true when the place is kept */
  add(x: number, y: number): boolean {
    if (this.lift) { this.keep(x, y, 1); this.lift = false; this.lx = x; this.ly = y; return true; }
    const i = (this.n - 1) * 2, dx = x - this.xy[i], dy = y - this.xy[i + 1], d = Math.hypot(dx, dy), wx = this.lx, wy = this.ly, was = Math.hypot(wx - this.xy[i], wy - this.xy[i + 1]), step = STROKE.step * 2 ** this.thinned;
    this.lx = x; this.ly = y;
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
    this.xy[this.n * 2] = Math.round(x); this.xy[this.n * 2 + 1] = Math.round(y); this.start[this.n] = s;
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
      this.xy[k * 2] = this.xy[i * 2]; this.xy[k * 2 + 1] = this.xy[i * 2 + 1]; this.start[k] = this.start[i];
      k++;
    }
    moved[this.n] = k;
    // (runs of two all the way down: nothing left to thin but the oldest)
    if (k >= STROKE.most) { const cut = STROKE.most >> 2; this.xy.copyWithin(0, cut * 2); this.start.copyWithin(0, cut); k -= cut; this.start[0] = 1; for (let i = 0; i < moved.length; i++) moved[i] = Math.max(0, moved[i] - cut); }
    for (const b of this.blots) b.at = moved[Math.min(b.at, this.n)];
    this.n = k;
    this.thinned++;
    this.version++;
  }
}

/** WHERE THE PAPER IS STILL SOLID, in squares (STROKE.cell): a square a dab has touched is not. `box`: the largest solid box of a view */
export class PaperGrid {
  readonly cols: number;
  readonly rows: number;
  readonly touched: Uint8Array;
  version = 0;
  private readonly high: Uint8Array;
  private key = '';
  private last: { x0: number; x1: number; y0: number; y1: number } | null = null;
  constructor(readonly w: number, readonly h: number) {
    this.cols = Math.ceil(w / STROKE.cell); this.rows = Math.ceil(h / STROKE.cell);
    this.touched = new Uint8Array(this.cols * this.rows);
    this.high = new Uint8Array(this.cols);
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
