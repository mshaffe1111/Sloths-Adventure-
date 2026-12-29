/**
 * thornHedge — THE HEDGE ROUND THORNBARK (S-1, rounds one and two; W8-PITCH-2; reference/design/v2/bosses-9-s1.md, "One bite at a time"): the rule alone, no picture, no engine.
 * He nibbles his way through a hedge of thorns, bite by bite, and what he has bitten stays bitten. After so many bites Thornbark's eyes go red, the red shines out THROUGH THE HOLE, and the thorns
 * throw his arm out where it shone: as high as the hole is, as far as it is deep. The old roots are the one place it never reaches. Nobody is beaten: he is through when he is through.
 * ROUND TWO, the same rule turned once: as the arm goes back it pulls ITS hole shut behind it, and only that one. Each time by less, and the hedge paler, and at last not at all: it gets tired of him.
 * THE ARM COMES THROUGH THE DEEPEST HOLE, and only there do the thorns stand up. So who has bitten a deep one high up eats on below in peace while the arm goes out over his head, and what he eats there stays: where do I want it?
 * WHO IS STRUCK (READ-1, the lead 12-26: never running was the quickest way): the arm carries him back to the old roots, and the hole closes by a bite; struck again and again, by two, by four: all he had bitten.
 *   So a thumb that only taps never gets through. One arm that finds nobody, and it begins again at one.
 * A life lost: the holes stay as they are, and it is one closing more tired (the one place where that is so; the lead, 12-26).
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
  red: 1.5, redEasy: 2.2, /** and longer by this for each bite the hole is deep: the way home is longer */ way: 0.075, out: 0.14, stays: 0.38, back: 0.5,
  /** how far the arm comes out of a hole so many bites deep (px): through a small one only a finger; from this many on, as far as the roots */
  finger: 56, each: 22, all: 4,
  /** how thick a finger, how thick the arm (px) */
  thin: 22, thick: 62,
  /** ROUND TWO: the arm pulls its hole shut by so many bites, the first time, the second, ... and after these by none; one bite every so long (s) */
  shuts: [2, 2, 1, 1, 1], shutsEasy: [2, 1, 1], pull: 0.17,
  /** struck once, twice, ... one after the other: the hole closes by so many bites */
  loses: [1, 2, 4],
  /** it all closes: a layer every so long, and puts him out (s) */
  layer: 0.13,
  /** a finger that has just come down may still turn into a flick: no red eyes before that is known (s) */ sure: 0.14,
} as const;
export type Mood = 'still' | 'red' | 'out' | 'back' | 'grows';
export interface Bite { r: number; d: number; x: number; y: number }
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
  /** so often it has closed (and one more for each life lost): so tired it is */
  tired = 0;
  /** still to be pulled shut behind this arm, and the time to the next bite of it */
  private pulls = 0; private pull = 0; /** and single bites, because he was struck */ private loses = 0;
  /** arms that struck him, one after the other */
  inARow = 0;
  /** this arm has struck him; it went by under him */
  struck = false; over = false;
  private last: { r: number; since: number; rest: number } | null = null;
  constructor(readonly row: HedgeRow, readonly easy = false, public round: 1 | 2 = 1) {
    this.depth = Array.from({ length: row.high }, () => 0);
  }
  private get shuts(): readonly number[] { return this.easy ? HEDGE.shutsEasy : HEDGE.shuts; }
  /** how tired of him it is, 0 to 1 */
  get pale(): number { return this.round === 2 ? Math.min(1, this.tired / this.shuts.length) : 0; }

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
  /** the thorns stand up in the hole the arm comes through: no bite takes there (else he who never runs is the quickest through) */
  get shut(): boolean { return this.mood === 'red' || this.mood === 'out' || this.mood === 'grows'; }
  barred(r: number): boolean { return this.mood === 'grows' || (this.shut && r >= this.hole[0] && r <= this.hole[1]); }
  /** one bite: the shallower of the two rows before him, the upper one first. Null: nothing there, he is still chewing, or the thorns stand */
  bite(x: number, y: number, facing: number): Bite | null {
    if (this.rest < HEDGE.chews || !this.near(x, y, facing)) return null;
    const [a, b] = this.rowsAt(y), can = [b, a].filter((q) => !this.barred(q) && this.depth[q] < this.row.deep && this.face(q) - x < HEDGE.reach); if (!can.length) return null;
    const r = can.reduce((q, z) => (this.depth[z] < this.depth[q] ? z : q)); this.last = { r, since: this.since, rest: this.rest };
    const d = this.depth[r]++, [w, h] = this.row.bite;
    this.bites++; this.rest = 0; this.since++;
    return { r, d, x: this.row.x + (d + 0.5) * w, y: this.row.floor - (r + 0.5) * h };
  }
  /** the finger was a flick after all: as if he had never bitten */
  unbite(): boolean {
    const l = this.last; if (!l || this.rest > HEDGE.sure) return false;
    this.depth[l.r]--; this.bites--; this.since = l.since; this.rest = l.rest + this.rest; this.last = null; return true;
  }
  /** a life lost: the holes stay, and it is one closing more tired of him */
  life() { this.mood = 'still'; this.t = 0; this.since = 0; this.pulls = 0; this.loses = 0; if (this.round === 2) this.tired++; }
  /** the arm has him */
  hit() { this.struck = true; this.loses = HEDGE.loses[Math.min(HEDGE.loses.length - 1, this.inARow++)]; this.pull = 0.1; }
  /** it all grows shut, and round two begins */
  grow() { this.mood = 'grows'; this.t = 0; }
  /** round two by itself (the page's button; a play cut off) */
  toTwo() { this.depth.fill(0); this.round = 2; this.mood = 'still'; this.t = 0; this.bites = 0; this.since = 0; this.arms = 0; this.inARow = 0; }
  /** the arm goes back, and pulls its hole shut behind it */
  private closes(dt: number) {
    if (this.mood === 'out' || !(this.pulls || this.loses) || (this.pull -= dt) > 0) return;
    this.pull = HEDGE.pull; const [lo, hi] = this.hole;
    if (!this.pulls) { this.loses--; let at = lo; for (let r = lo; r <= hi; r++) if (this.depth[r] > this.depth[at]) at = r; if (this.depth[at]) { this.depth[at]--; this.grew = at; } return; }
    this.pulls--; for (let r = this.hole[0]; r <= this.hole[1]; r++) if (this.depth[r]) { this.depth[r]--; this.grew = r; }
  }
  /** the row that closed by one in this step, or -1 */
  grew = -1;
  get through(): boolean { return this.depth.some((d, r) => d >= this.row.deep && this.depth[r + 1] >= this.row.deep); }

  /** the deepest hole: the row bitten deepest, and those beside it that are nearly as deep */
  private deepest(): readonly [number, number] {
    const most = Math.max(...this.depth); let a = this.depth.indexOf(most), b = a;
    while (b + 1 < this.row.high && this.depth[b + 1] >= Math.max(1, most - 1)) b++;
    while (a > 0 && this.depth[a - 1] >= Math.max(1, most - 1)) a--;
    return [a, b];
  }
  /** so long the eyes are red this time (s) */
  get redFor(): number { return (this.easy ? HEDGE.redEasy : HEDGE.red) + HEDGE.way * Math.max(...this.depth.slice(this.hole[0], this.hole[1] + 1)); }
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
    if (!a || this.struck || this.over || x + half <= a.x0 || x - half >= a.x1) return false;
    // (it is settled as it reaches him: whose feet are over the middle of it then, him it goes by under)
    if (y < (a.y0 + a.y1) / 2) { if (y < this.row.floor - 20) this.over = true; return false; }
    return y - high < a.y1 - 4;
  }
  /** one step: what has just begun, if anything */
  step(dt: number): Mood | null {
    this.t += dt; this.rest += dt; this.grew = -1; if (this.rest > HEDGE.sure) this.last = null;
    const go = (m: Mood) => { this.mood = m; this.t = 0; return m; };
    if (this.mood !== 'grows') this.closes(dt);
    switch (this.mood) {
      case 'grows': {
        if (this.t < HEDGE.layer) return null; this.t -= HEDGE.layer; let any = false; for (let r = 0; r < this.row.high; r++) if (this.depth[r]) { this.depth[r]--; any = true; this.grew = r; }
        if (any) return null; this.toTwo(); return 'still';
      }
      case 'still': if (!this.bites || this.through || this.rest < HEDGE.sure || (this.since < HEDGE.wakes && !(this.since > 0 && this.rest > HEDGE.sulks))) return null; this.hole = this.deepest(); return go('red');
      case 'red': if (this.t < this.redFor) return null; this.arms++; this.since = 0; this.struck = this.over = false; return go('out');
      case 'out': if (this.t < HEDGE.out + HEDGE.stays) return null; if (!this.struck) this.inARow = 0; if (this.round === 2 && !this.through) { this.pulls = this.shuts[this.tired] ?? 0; this.pull = HEDGE.pull; if (this.pulls) this.tired++; } return go('back');
      case 'back': return this.t < HEDGE.back ? null : go('still');
    }
  }
}
