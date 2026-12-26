/**
 * thornHedge — THE HEDGE ROUND THORNBARK (S-1, round one; W8-PITCH-2; reference/design/v2/bosses-9-s1.md, "One bite at a time"): the rule alone, no picture, no engine.
 * He nibbles his way through a hedge of thorns, bite by bite, and what he has bitten stays bitten. After so many bites Thornbark's eyes go red, the red shines out THROUGH THE HOLE, and the thorns
 * throw his arm out where it shone: as high as the hole is, as far as it is deep. The old roots are the one place it never reaches. Nobody is beaten: he is through when he is through.
 * Names no stage; a row says where it stands.
 */
export interface HedgeRow {
  /** the hedge's near side (it grows away from him, to the right), its floor */
  x: number; floor: number;
  /** a bite's width and height (px), how many deep and how many high */
  bite: readonly [number, number]; deep: number; high: number;
  /** the old roots, where nothing grows: from here to here */
  roots: readonly [number, number];
}
export const HEDGE = {
  /** so far from his middle a bite reaches (px), and how far over his feet his mouth is */
  reach: 52, mouth: 46,
  /** so much farther off a tap still means a bite: he steps up to it by himself (px, px/s) */
  steps: 34, walks: 260,
  /** no two bites closer together than this (s) */
  chews: 0.15,
  /** so many bites and the eyes go red; and so long after a bite they do by themselves (s) */
  wakes: 4, sulks: 6,
  /** the eyes are red so long before the arm (s), Easy longer; it shoots out, stays, goes back (s) */
  red: 1.5, redEasy: 2.2, out: 0.14, stays: 0.38, back: 0.5,
  /** how far the arm comes out of a hole so many bites deep (px): through a small one only a finger; from this many on, as far as the roots */
  finger: 56, each: 22, all: 4,
  /** how thick a finger, how thick the arm (px) */
  thin: 22, thick: 62,
} as const;
export type Mood = 'still' | 'red' | 'out' | 'back';
export interface Arm { x0: number; x1: number; y0: number; y1: number }

export class ThornHedge {
  /** bitten: how deep, row by row from the floor up */
  readonly depth: number[];
  mood: Mood = 'still';
  /** how long it has been in this mood (s) */
  t = 0;
  bites = 0;
  arms = 0;
  /** bites since the last arm; how long since the last bite (s) */
  since = 0;
  rest = Infinity;
  /** the hole the arm comes through: its lowest and highest row */
  hole: readonly [number, number] = [0, 0];
  constructor(readonly row: HedgeRow, readonly easy = false) { this.depth = Array.from({ length: row.high }, () => 0); }

  /** the rows a body stands before with its feet at y: two of them */
  rowsAt(y: number): readonly [number, number] {
    const h = this.row.bite[1], r = Math.max(0, Math.min(this.row.high - 2, Math.round((this.row.floor - y) / h)));
    return [r, r + 1];
  }
  /** the near side of what still stands in this row (px) */
  face(r: number): number { return this.row.x + this.depth[r] * this.row.bite[0]; }
  /** how far right his middle may go with his feet at y (px): both rows he stands before have to be open */
  stop(y: number, half: number): number { const [a, b] = this.rowsAt(y); return Math.min(this.depth[a] >= this.row.deep ? Infinity : this.face(a), this.depth[b] >= this.row.deep ? Infinity : this.face(b)) - half; }
  /** could he bite now, standing here, looking that way? */
  near(x: number, y: number, facing: number, more = 0): boolean { return facing > 0 && this.rowsAt(y).some((r) => this.depth[r] < this.row.deep && this.face(r) - x < HEDGE.reach + more && this.face(r) - x > -8); }
  /** the thorns stand up in the hole: red eyes or the arm out, and no bite takes (else he who never runs is the quickest through) */
  get shut(): boolean { return this.mood === 'red' || this.mood === 'out'; }
  /** one bite: the shallower of the two rows before him, the upper one first. Null: nothing there, he is still chewing, or the thorns stand */
  bite(x: number, y: number, facing: number): { r: number; d: number; x: number; y: number } | null {
    if (this.shut || this.rest < HEDGE.chews || !this.near(x, y, facing)) return null;
    const [a, b] = this.rowsAt(y), r = this.depth[b] <= this.depth[a] && this.depth[b] < this.row.deep ? b : a, d = this.depth[r]++, [w, h] = this.row.bite;
    this.bites++; this.rest = 0; this.since++;
    return { r, d, x: this.row.x + (d + 0.5) * w, y: this.row.floor - (r + 0.5) * h };
  }
  get through(): boolean { return this.depth.some((d, r) => d >= this.row.deep && this.depth[r + 1] >= this.row.deep); }

  /** the deepest hole: the row bitten deepest, and those beside it that are nearly as deep */
  private deepest(): readonly [number, number] {
    const most = Math.max(...this.depth); let a = this.depth.indexOf(most), b = a;
    while (b + 1 < this.row.high && this.depth[b + 1] >= Math.max(1, most - 1)) b++;
    while (a > 0 && this.depth[a - 1] >= Math.max(1, most - 1)) a--;
    return [a, b];
  }
  /** what the arm will sweep, whole: from the hedge out. It is what the red light shows, to the px */
  sweep(): Arm {
    const [a, b] = this.hole, d = Math.max(...this.depth.slice(a, b + 1)), h = this.row.bite[1], y = this.row.floor - ((a + b + 1) / 2) * h, small = d < HEDGE.all;
    const far = small ? this.row.x - HEDGE.finger - (d - 1) * HEDGE.each : this.row.roots[1] + 4, half = (small ? HEDGE.thin + 8 * (d - 1) : HEDGE.thick) / 2;
    return { x0: Math.max(this.row.roots[1] + 4, far), x1: this.row.x + d * this.row.bite[0], y0: y - half, y1: y + half };
  }
  /** where the arm is now, or nothing */
  arm(): Arm | null {
    if (this.mood !== 'out' && this.mood !== 'back') return null;
    const s = this.sweep(), k = this.mood === 'out' ? Math.min(1, this.t / HEDGE.out) : 1 - Math.min(1, this.t / HEDGE.back);
    return { ...s, x0: s.x1 - (s.x1 - s.x0) * (this.mood === 'out' ? 1 - (1 - k) ** 2 : k * k) };
  }
  /** the arm that comes for a body: only on its way out and while it is out */
  strikes(x: number, y: number, half: number, high: number): boolean {
    const a = this.mood === 'out' ? this.arm() : null;
    return !!a && x + half > a.x0 && x - half < a.x1 && y > a.y0 + 4 && y - high < a.y1 - 4;
  }
  /** one step: what has just begun, if anything */
  step(dt: number): Mood | null {
    this.t += dt; this.rest += dt;
    const go = (m: Mood) => { this.mood = m; this.t = 0; return m; };
    switch (this.mood) {
      case 'still': if (!this.bites || this.through || (this.since < HEDGE.wakes && !(this.since > 0 && this.rest > HEDGE.sulks))) return null; this.hole = this.deepest(); return go('red');
      case 'red': if (this.t < (this.easy ? HEDGE.redEasy : HEDGE.red)) return null; this.arms++; this.since = 0; return go('out');
      case 'out': return this.t < HEDGE.out + HEDGE.stays ? null : go('back');
      case 'back': return this.t < HEDGE.back ? null : go('still');
    }
  }
}
