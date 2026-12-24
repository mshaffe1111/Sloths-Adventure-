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
  /** it waits for whoever is coming down on it, no longer than this, and holds him so long from then (s) */
  waits: 0.9, under: 0.45,
  /** the leap off a folding one: up, and on (px/s) */
  leap: { up: 900, on: 300 },
  /** at a tree the shadow stands so long, for him to look (s). At a flag, after a fall, it waits for his thumb */
  looks: 1,
  /** he takes a petal so near (px) */
  near: 46,
  /** a leaf is so wide unless it says otherwise, and so thick (px) */
  wide: 112, thick: 16,
} as const;
/** a tree: its bough never folds. `foot`: the shadow's foot comes no farther than here before he is at this tree; `v`, `lean`: how it comes on from here */
export interface SunTree { x: number; y: number; w?: number; foot: number; v?: number; lean?: number }
export interface LeafRow { /** its middle, its top */ x: number; y: number; w?: number; way?: 'on' | 'up'; petal?: true }
export interface SunRow { /** the height the lean is counted from */ floor: number; trees: readonly SunTree[]; leaves: readonly LeafRow[]; /** he falls so far under the lowest thing by him, and is back at the last tree */ deep?: number }

export type LeafIs = 'open' | 'folds' | 'shut';
export interface Leaf { row: LeafRow; is: LeafIs; /** so long (s) */ t: number; /** folding, it has waited so long for him (s) */ waited: number }
export class Sun {
  /** the shadow's foot, its lean now, and how fast it comes */
  foot: number; lean: number; v: number;
  /** the last tree he stood on */
  tree = 0;
  /** it stands so long yet (s); Infinity: until his thumb does something */
  stands = Infinity;
  readonly leaves: Leaf[];
  constructor(readonly row: SunRow) {
    const t = row.trees[0];
    this.foot = t.foot; this.lean = t.lean ?? SUN.lean; this.v = t.v ?? SUN.v;
    this.leaves = row.leaves.map((l) => ({ row: l, is: 'open', t: 9, waited: 0 }));
    this.settle();
  }
  /** where the shadow's edge is at this height */
  edge(y: number): number { return this.foot - this.lean * (this.row.floor - y); }
  lights(x: number, y: number): boolean { return x > this.edge(y); }
  private settle(): void { for (const l of this.leaves) { l.is = this.lights(l.row.x, l.row.y) ? 'open' : 'shut'; l.t = 9; l.waited = 0; } }
  /** all as it was when he came to his last tree */
  again(): void { const t = this.row.trees[this.tree]; this.foot = t.foot; this.lean = t.lean ?? SUN.lean; this.v = t.v ?? SUN.v; this.stands = Infinity; this.settle(); }
  /** he stands on this tree for the first time */
  reach(i: number): void { if (i <= this.tree) return; this.tree = i; this.v = this.row.trees[i].v ?? SUN.v; this.stands = SUN.looks; }
  /** one step; the leaves that shut in it */
  step(dt: number, thumb: boolean, /** he is over this one, on his way down to it */ over = -1): number[] {
    const at = this.row.trees[this.tree], next = this.row.trees[this.tree + 1], shut: number[] = [];
    if (this.stands === Infinity) { if (thumb) this.stands = 0; } else this.stands = Math.max(0, this.stands - dt);
    // (its lean turns about the bough he left, so nothing leaps)
    const want = at.lean ?? SUN.lean, turn = Math.sign(want - this.lean) * Math.min(Math.abs(want - this.lean), 1.5 * dt);
    this.lean += turn; this.foot += turn * (this.row.floor - at.y);
    if (!this.stands) { const cap = next ? next.foot : Infinity; if (this.foot < cap) this.foot = Math.min(cap, this.foot + this.v * dt); }
    this.leaves.forEach((l, i) => {
      l.t += dt;
      const lit = this.lights(l.row.x, l.row.y);
      if (l.is === 'open' && !lit) { l.is = 'folds'; l.t = 0; l.waited = 0; }
      else if (l.is === 'shut' && lit) { l.is = 'open'; l.t = 0; }
      else if (l.is === 'folds') { if (lit) { l.is = 'open'; l.t = 9; } else if (i === over && l.t > SUN.droop - SUN.under && l.waited < SUN.waits) { l.waited += dt; l.t = SUN.droop - SUN.under; } else if (l.t >= SUN.droop) { l.is = 'shut'; l.t = 0; shut.push(i); } }
    });
    return shut;
  }
  /** is it a floor now */
  holds(i: number): boolean { return this.leaves[i].is !== 'shut'; }
  /** the light leaves this one in so many seconds, if the shadow comes on as it does */
  left(i: number): number { const l = this.leaves[i].row; return Math.max(0, (l.x - this.edge(l.y)) / this.v); }
}
export function sunFaults(r: SunRow): string[] {
  const out: string[] = [];
  if (r.trees.length < 2) out.push('the sun has no tree to go to');
  r.trees.forEach((t, i) => {
    if (i && t.x <= r.trees[i - 1].x && t.y >= r.trees[i - 1].y) out.push(`tree ${i} is neither on nor up`);
    if (i && t.foot < r.trees[i - 1].foot) out.push(`the shadow goes back at tree ${i}`);
  });
  return out;
}
