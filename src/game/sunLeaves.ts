/**
 * UP OR ON? (ENG-W5T; 8-1, Super Mario Bros. 3's airships): the sun goes down behind the hill at his back, and the hill's shadow comes after him. Its edge leans: the low boughs go dark first, the high ones
 * keep the sun. The great leaves lie open only in the light; the shadow folds them. So every tree asks him: ON, the low way, short and closing, with the petals; or UP, a climb, and gold for long.
 * A leaf that is folding is a SPRINGBOARD: whoever leaps off it in that moment is flung up a storey. That is the way back for who went on and was too slow, and a trick for who knows it.
 * Pure; run by pieces/sunPiece.ts, laid by direct/lay.ts Beat.sun.
 */
export const SUN = {
  /** how fast the shadow's foot comes on (px/s), and its lean: so far along is worth one px up */
  v: 220, lean: 2,
  /** a leaf trembles so long after the light has left it, and holds him still (s) */
  droop: 0.6,
  /** the end: he is at the last tree so long (s), the light goes out. Somebody small sits on the next leaf before him; he comes so near (px), it is off to the next one in so long (s), and the leaf it held falls shut */
  end: { after: 0.15, near: 150, hop: 0.4 },
  /** it waits for whoever is coming down on it, no longer than this, and holds him so long from then (s) */
  waits: 0.9, under: 0.45,
  /** the leap off a folding one: up, and on (px/s) */
  leap: { up: 900, on: 300 },
  /** at a tree the shadow stands so long, for him to look (s). At a flag, after a fall, it waits for his thumb */
  looks: 1,
  /** behind the trunk's shadow the leaves open so much later than the light is there (s): somebody has to get there first */
  late: 0.4,
  /** he comes to it early or late: the trunk's shadow sweeps in from so far behind its place (px), in the time he has to look */
  sweep: 900,
  /** each fall at one tree gives him so much more room before the shadow (px), at most so many times */
  kind: 60, kinds: 3,
  /** he waited at a tree, or on its vine, till both ways were shut: so long after it (s) the sun comes out once more, and the shadow goes back so fast (times its own pace) */
  again: { after: 0.8, by: 5 },
  /** he takes a petal so near (px) */
  near: 46,
  /** a leaf is so wide unless it says otherwise, and so thick (px) */
  wide: 112, thick: 16,
} as const;
/** a tree: its bough never folds. `edge`: at its bough's height the shadow's edge comes no farther than here before he is at this tree; `v`, `lean`: how it comes on from here. `trunk`: a great trunk stands before
 *  the sun: its shadow, so wide, goes so far ahead of the hill's, and between the two there is light once more: what it shut opens again */
export interface SunTree { x: number; y: number; w?: number; edge: number; v?: number; lean?: number; trunk?: { ahead: number; wide: number }; /** there is ground under the way on from here, at this height: who falls loses nothing */ ground?: number; /** the vine on the way on from here (laid by the level) */ vine?: { x: number; top: number; bottom: number } }
export interface LeafRow { /** its middle, its top */ x: number; y: number; w?: number; way?: 'on' | 'up'; /** the tree whose question it is */ of?: number; petal?: true; /** the last ones: they stay open when the light is gone, and shut one after another */ kept?: true }
export interface SunRow { /** the height the lean is counted from */ floor: number; trees: readonly SunTree[]; leaves: readonly LeafRow[]; /** he falls so far under the lowest thing by him, and is back at the last tree */ deep?: number }

export type LeafIs = 'open' | 'folds' | 'shut';
export interface Leaf { row: LeafRow; is: LeafIs; /** so long (s) */ t: number; /** folding, it has waited so long for him (s) */ waited: number; /** shut, it has been in the light again so long (s) */ lit?: number }
export class Sun {
  /** the shadow's foot, its lean now, and how fast it comes */
  foot: number; lean: number; v: number;
  /** the last tree he stood on */
  tree = 0;
  /** it stands so long yet (s); Infinity: until his thumb does something */
  stands = Infinity;
  /** the trunk's shadow is on its way */
  trunk?: { ahead: number; wide: number };
  /** the trunk's shadow has so far to sweep yet (px) */
  private sweeps = 0;
  /** the light goes out: so long since (s) */
  out = -1;
  /** he stands at his tree and every way on is shut: so long (s); then the shadow draws back, and he may choose again */
  private lost = 0; draws = false;
  /** how often he fell at this tree */
  private fell = 0;
  readonly leaves: Leaf[];
  constructor(readonly row: SunRow) {
    const t = row.trees[0];
    this.lean = t.lean ?? SUN.lean; this.foot = this.footAt(t, this.lean); this.v = t.v ?? SUN.v; this.trunk = t.trunk;
    this.leaves = row.leaves.map((l) => ({ row: l, is: 'open', t: 9, waited: 0 }));
    this.settle();
  }
  /** where the shadow's edge is at this height */
  edge(y: number): number { return this.foot - this.lean * (this.row.floor - y); }
  private footAt(t: SunTree, lean: number): number { return t.edge + lean * (this.row.floor - t.y); }
  lights(x: number, y: number): boolean { const d = x - this.edge(y), t = this.trunk; return this.out < 0 && d > 0 && !(t && d > t.ahead && d < t.ahead + t.wide); }
  private settle(): void { for (const l of this.leaves) { if (l.row.kept) continue; l.is = this.lights(l.row.x, l.row.y) ? 'open' : 'shut'; l.t = 9; l.waited = 0; } }
  /** it waits for his thumb; not where a trunk's shadow lies on his way: he waits for THAT to go by */
  private waitsFor(t: SunTree): number { return t.trunk ? SUN.looks : Infinity; }
  /** all as it was when he came to his last tree */
  again(): void { const t = this.row.trees[this.tree]; this.lean = t.lean ?? SUN.lean; this.foot = this.footAt(t, this.lean) - Math.min(SUN.kinds, this.fell++) * SUN.kind * Math.max(1, this.lean / SUN.lean); this.v = t.v ?? SUN.v; this.trunk = t.trunk; this.sweeps = 0; this.stands = this.waitsFor(t); this.draws = false; this.lost = 0; this.settle(); }
  /** he stands on this tree for the first time */
  reach(i: number): void { if (i <= this.tree) return; this.tree = i; this.fell = 0; this.v = this.row.trees[i].v ?? SUN.v; const t = this.row.trees[i]; this.trunk = t.trunk && { wide: t.trunk.wide, ahead: this.footAt(t, this.lean) + t.trunk.ahead - this.foot - SUN.sweep }; this.sweeps = t.trunk ? SUN.sweep : 0; this.stands = SUN.looks; this.draws = false; this.lost = 0; }
  /** one step; the leaves that shut in it */
  step(dt: number, thumb: boolean, /** he is over this one, on his way down to it */ over = -1, /** he is on the bough of his last tree (or hops about on it), or hangs on its vine */ home: boolean | 'vine' = false): number[] {
    const at = this.row.trees[this.tree], next = this.row.trees[this.tree + 1], shut: number[] = [];
    if (this.stands === Infinity) { if (thumb || !home) this.stands = 0; } else this.stands = Math.max(0, this.stands - dt);
    // (its lean turns about the bough he left, so nothing leaps)
    const want = at.lean ?? SUN.lean, turn = Math.sign(want - this.lean) * Math.min(Math.abs(want - this.lean), 1.5 * dt);
    this.lean += turn; this.foot += turn * (this.row.floor - at.y);
    if (this.trunk && this.sweeps > 0) { const d = Math.min(this.sweeps, (SUN.sweep / SUN.looks) * dt); this.sweeps -= d; this.trunk = { ...this.trunk, ahead: this.trunk.ahead + d }; }
    // (from a bough it is the first leaf of each way that counts: one far off that is open still is no way on)
    const own = this.leaves.filter((l) => l.row.of === this.tree), mine = home === 'vine' ? own.filter((l) => l.row.x > at.vine!.x && l.row.x < at.vine!.x + 260) : own.filter((l) => l === own.find((q) => q.row.way === l.row.way && q.row.way)), back = this.footAt(at, this.lean);
    this.lost = home && next && mine.length && mine.every((l) => l.is === 'shut') && this.foot > back + 1 ? this.lost + dt : 0;
    if (this.lost > SUN.again.after) this.draws = true;
    if (this.draws) { this.foot = Math.max(back, this.foot - SUN.again.by * this.v * dt); if (this.foot <= back) { this.draws = false; this.lost = 0; this.stands = this.waitsFor(at); } }
    else if (!this.stands) { const cap = next ? this.footAt(next, this.lean) : Infinity; if (this.foot < cap) this.foot = Math.min(cap, this.foot + this.v * dt); }
    if (this.out >= 0) this.out += dt;
    this.leaves.forEach((l, i) => {
      l.t += dt;
      if (l.row.kept) return;
      const lit = this.lights(l.row.x, l.row.y);
      if (l.is === 'open' && !lit) { l.is = 'folds'; l.t = 0; l.waited = 0; }
      else if (l.is === 'shut' && lit) { l.lit = (l.lit ?? 0) + dt; if (!this.trunk || l.lit > SUN.late) { l.is = 'open'; l.t = 0; l.lit = 0; } }
      else if (l.is === 'folds') { if (lit) { l.is = 'open'; l.t = 9; } else if (i === over && l.t > SUN.droop - SUN.under && l.waited < SUN.waits) { l.waited += dt; l.t = SUN.droop - SUN.under; } else if (l.t >= SUN.droop) { l.is = 'shut'; l.t = 0; shut.push(i); } }
    });
    return shut;
  }
  /** the last leaves, in their order; the first of them that is open still, or -1; and it falls shut */
  get kept(): Leaf[] { return this.leaves.filter((l) => l.row.kept); }
  letGo(): void { const l = this.kept.find((q) => q.is !== 'shut'); if (l) { l.is = 'shut'; l.t = 0; } }
  /** is it a floor now */
  holds(i: number): boolean { return this.leaves[i].is !== 'shut'; }
  /** the light leaves this one in so many seconds, if the shadow comes on as it does */
  left(i: number): number { const l = this.leaves[i].row; return Math.max(0, (l.x - this.edge(l.y)) / this.v); }
}
export function sunFaults(r: SunRow): string[] {
  const out: string[] = [];
  if (r.trees.length < 2) out.push('the sun has no tree to go to');
  const top = Math.min(...r.trees.map((t) => t.y), ...r.leaves.map((l) => l.y)); if (top < 420) out.push(`its top is ${Math.round(top)} under the sky: the view can't follow him there (420)`);
  r.trees.forEach((t, i) => {
    if (i && t.x <= r.trees[i - 1].x && t.y >= r.trees[i - 1].y) out.push(`tree ${i} is neither on nor up`);
    if (i && t.edge < r.trees[i - 1].edge && t.y >= r.trees[i - 1].y) out.push(`the shadow goes back at tree ${i}`);
  });
  return out;
}
