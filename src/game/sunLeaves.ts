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
  /** the end: the last patch of sun lies on the last bough, so wide either side (px); he stands in it, thumb off, so long (s), and it goes out in so long; then the first star; then somebody small, who sat by
   *  it, holds the next leaf open for him, and when he is on it so long, the next one */
  /* (`lit`: the light on the bough reaches so far to each side, and so far it counts: whoever is lit is in it (DIRECT-58, 12-25: lit, 66 px off its middle, and nothing came). `rest`: the same of the quiet place's patch) */
  end: { half: 46, lit: 90, rest: 80, stand: 0.9, out: 0.8, star: 0.9, go: 2, next: 0.15, hop: 0.4 },
  /** it waits for whoever is coming down on it, no longer than this, and holds him so long from then (s) */
  waits: 0.9, under: 0.45,
  /** the leap off a folding one: up, and on (px/s) */
  leap: { up: 900, on: 300 },
  /** where it first is seen (`wakes`): from so far behind its place (px) it comes to it in the time he looks back (s) */
  wakes: { from: 760, stand: 1 },
  /** at a tree the shadow stands so long, for him to look (s). At a flag, after a fall, it waits for his thumb */
  looks: 1,
  /** and from his thumb's first move after a fall it stands so long yet (s): he is no worse off than when he came here first */
  breath: 0.8,
  /** behind the trunk's shadow the leaves open so much later than the light is there (s): somebody has to get there first */
  late: 0.4,
  /** he comes to it early or late: the trunk's shadow sweeps in from so far behind its place (a crown's from before it) (px), in the time he has to look */
  sweep: 900,
  /** where a tree says so (`close`): his leaf has its light longer than this yet (s): the shadow comes so many times as fast, so a quick one never waits for it, and it hurries nobody */
  close: { over: 1.1, by: 2.5 },
  /** each fall at one tree gives him so much more room before the shadow (px), at most so many times */
  kind: 60, kinds: 3,
  /** he waited at a tree, or on its vine, till both ways were shut: so long after it (s) the sun comes out once more, and the shadow goes back so fast (times its own pace) */
  again: { after: 0.8, by: 5 },
  /** ground under a way goes on so far past the next bough's middle (px): who leaps at the first shut leaf there falls a step, not the whole way */
  past: 270,
  /** a petal beside a vine is his if he goes by so near to its side, no more than so far under it or over it (px): a leap off the vine rises */
  beside: { side: 42, under: 60, over: 190 },
  /** a small light on the way out wakes when he is so near (px) */
  wakesLight: 150,
  /** THE LIGHT HE BRINGS (Carried): the small lights are so long behind him (s), reach so far (px), and lean so far toward the leaf that is next; a shut leaf opens when they have been by it so long (s). Two of
   *  them come with him so fast (px/s), each one more that he wakes makes them so much faster, and over so `many` much faster, and a leaf opens so much sooner; and farther from him than `far` they `hurry` (times what is over it); to the door they go ahead of him, so fast. A leaf is next if it is so near, along and up (px) */
  lamp: { behind: 0.4, reach: 165, ahead: 70, opens: 0.5, v: 105, each: 4, many: { over: 4, each: 26, sooner: 0.12 }, far: 160, hurry: 5, kind: { far: 18, opens: 0.06, most: 3 }, first: 2, door: 900, near: 330, up: 160 },
  /** the find on its ledge is his if he comes over the ledge, on it or flying by: so far to the side, so high over it (px) */
  find: { side: 60, over: 90 },
  /** THE THROW FORGIVES: a leap so shortly before the leaf would fold throws him too (s); it stirs so long before that (s), to be seen; and where only the throw gets him on, a leaf folds so much slower (s) */
  early: { leap: 0.28, stirs: 0.4, slower: 0.3 },
  /** and so shortly after it has shut (s): his thumb was on its way (0.2, and the frame a flick takes to reach him) */
  after: 0.24,
  /** DOT'S CARD about the throw stands, or one that says "I'll wait!": the shadow stands, and the leaf he is on; so long at most once it lies there, and so long while she brings it (s). Then the leaf shakes anew */
  card: { lies: 3, comes: 1.5 },
  /** UP THE GOLDEN TREE (the climbs): a leaf shakes so much longer before it shuts (s). There every hop hangs on seeing it shake, and a child sees it, thinks, and jumps half a second later (READ-2 and ENG-BOTS2, 12-26) */
  climb: 0.6,
  /** the throw's lesson helps him after he fell short so often */
  short: 2,
  /** THE THROW HE HAS NOT NOTICED: from a leaf with nothing over it in his own reach (`reach`, px) he leapt before it folded, and so often at one tree: from then on its leaves tremble so much longer (s), and where
   *  he needs the throw the shadow is at his leaf almost as he lands (so many times as fast): his next leap is the one that throws him, and he sees it */
  often: { missed: 5, /* (up the golden tree: he fell there so often. It was five; a slow thumb lost five tries on each of two trees, 12-26) */ fell: 2, holds: 0.6, by: 7, reach: 190 },
  /** for a leaf he stands on it comes so far past its middle (px) */
  comes: 60,
  /** and when he has stood there still so long (s) it comes so many times as fast: he waits to be thrown, and it lets him wait no longer than a child does */
  stays: { after: 1.5, by: 2 },
  /** he takes a petal so near (px) */
  near: 46,
  /** a leaf is so wide unless it says otherwise, and so thick (px) */
  wide: 112, thick: 16,
} as const;
/** a tree: its bough never folds. `edge`: at its bough's height the shadow's edge comes no farther than here before he is at this tree; `v`, `lean`: how it comes on from here. `trunk`: a great trunk stands before
 *  the sun: its shadow, so wide, goes so far ahead of the hill's, and between the two there is light once more: what it shut opens again */
export interface SunTree { /** the ways on from here that are no leaves: ledges of wood, which no light opens and no dark shuts (the hollow's) [middle, top] */ ledges?: ReadonlyArray<{ x: number; y: number }>; /** THE FIRST THAT IS SEEN OF THE SHADOW is here: till now it was far behind; it lets go of the hill's foot as he stands here, and comes (SUN.wakes) */ wakes?: true; /** A QUIET PLACE: while this is his last tree the shadow comes to its place at the door and no farther, however long he stays */ rest?: true; /** however early he is, the shadow is at its place (`edge`) by the time he has looked: he sees the low way go */ comes?: true; /** (SUN.close) */ close?: true; /** THE THROW'S LESSON: one leaf over ground, and the next bough so high that only the leap off it as it folds gets him there; on the ground under it he is at home, and the sun comes back for him */ throws?: true; x: number; y: number; w?: number; edge: number; v?: number; lean?: number; trunk?: { ahead: number; wide: number; /** its near edge stays where it is: a crown over the way, and the high leaves lie dark from the first */ stays?: true }; /** there is ground under the way on from here, at this height: who falls loses nothing */ ground?: number; /** the vine on the way on from here (laid by the level) */ vine?: { x: number; top: number; bottom: number } }
export interface LeafRow { /** its middle, its top */ x: number; y: number; w?: number; way?: 'on' | 'up'; /** the tree whose question it is */ of?: number; /** it trembles so much longer than the others before it shuts (s) */ holds?: number; petal?: true; /** the last ones: they stay open when the light is gone, and shut one after another */ kept?: true; /** on the way out: shut in the night, and open while the lights he brings are by it (SUN.lamp) */ lamp?: true }
export interface SunRow { /** what only a leaf that folds under him can throw him up to (`tree`: whose question it hangs over): a leaf somebody tied back, and three small scratches */ find?: { x: number; y: number; tree: number }; /** in a quiet place one patch of sun lies here (`tree`: its tree). Who stands still in it has a guest: so he knows, at the end, what standing in the light is for */ nook?: { x: number; y: number; tree: number; /** the hollow trunk round it */ room: { x0: number; x1: number; y0: number; y1: number } }; /** the last patch of sun: here on the last tree's bough */ last?: { x: number; /** beyond the last leaf there is ground from here on */ land: number; /** on the way out these small lights wake as he comes by, one after another, and go along with him */ lights?: ReadonlyArray<{ x: number; y: number }>; /** the way out goes up from leaf to leaf over these boughs, the door on the last one; `low`: the long boughs under it, where a fall ends */ out?: { boughs: ReadonlyArray<{ x0: number; x1: number; y: number }>; low: ReadonlyArray<{ x0: number; x1: number; y: number }>; /** each long bough goes up in steps to the trunk at its end, under the last leaf of its flight */ steps: ReadonlyArray<{ x0: number; x1: number; y: number }>; door: { x: number; y: number } } }; /** the height the lean is counted from */ floor: number; trees: readonly SunTree[]; leaves: readonly LeafRow[]; /** petals that hang free, to the side of a vine: only a leap off it, leaning, gets them (SUN.beside) */ air?: ReadonlyArray<{ x: number; y: number }>; /** he falls so far under the lowest thing by him, and is back at the last tree */ deep?: number }

export type LeafIs = 'open' | 'folds' | 'shut';
export interface Leaf { row: LeafRow; is: LeafIs; /** so long (s) */ t: number; /** folding, it has waited so long for him (s) */ waited: number; /** shut, it has been in the light again so long (s) */ lit?: number }
/** THE END, a few seconds that go at his pace: the last sun, the star, and the leaves somebody holds open across the dark */
export class LastSun {
  /** he has stood in it so long; it is out so long (-1: it shines) */
  stood = 0; out = -1;
  /** the leaf the small one holds; -1: it sits by the sun; as many as there are: it is away */
  at = -1;
  /** since it set off for where it is now (s) */
  hop = 9;
  private on = 0;
  constructor(readonly n: number) {}
  /** he fell among its leaves so often */
  private fell = 0;
  /** (who does not wait for it found the third one shut every time: after a fall it keeps one leaf ahead of him; SCOUT-W6, 12-26) */
  open(i: number): boolean { return i === this.at || (i === this.at - 1 && this.at > 0) || (this.fell > 0 && this.at >= 0 && i === this.at + 1); }
  /** he fell: it comes back for him */
  again(): void { if (this.at >= 0) { if (this.at < this.n) this.fell++; this.at = 0; this.hop = 0; } this.on = 0; }
  step(dt: number, inIt: boolean, /** the kept leaf he stands on, or -1; as many as there are: he is over */ on: number): 'out' | 'star' | 'holds' | 'away' | null {
    this.hop += dt;
    if (this.out < 0) { /* (he runs through it, or leaves it: it is as it was) */ this.stood = inIt ? this.stood + dt : Math.max(0, this.stood - 2 * dt); if (this.stood < SUN.end.stand) return null; this.out = 0; return 'out'; }
    const was = this.out; this.out += dt;
    if (was < SUN.end.star && this.out >= SUN.end.star) return 'star';
    if (this.at < 0) { if (this.out < SUN.end.go) return null; this.at = 0; this.hop = 0; return 'holds'; }
    this.on = on >= this.at ? this.on + dt : 0;
    // (from the last one it is off as he touches it, and if he was too quick for it, when he is over)
    if (this.at < this.n && (this.on > (this.fell ? 0 : SUN.end.next) || (on >= this.n - 1 && on >= this.at))) { this.at = on >= this.n ? this.n : Math.min(this.n, Math.max(this.at, on) + 1); this.hop = 0; this.on = 0; return this.at < this.n ? 'holds' : 'away'; }
    return null;
  }
}
/** THE LIGHT HE BRINGS: all through the level he ran from the dark; now it is night, and the small lights he woke come along after him. A shut leaf opens where they are. Who runs ahead of them finds it shut, who waits
 *  a breath always gets on: they come to where he stands, whatever he woke */
export class Carried {
  private readonly past: Array<{ x: number; y: number }> = [];
  /** `n`: how many they are */
  n: number = SUN.lamp.first;
  /** how often he fell here: they keep nearer to him, and a leaf opens sooner (SUN.lamp.kind) */
  fell = 0;
  /** a leaf opens when they have been by it so long (s): when they are many, sooner (the second flight goes at a run) */
  get opens(): number { return Math.max(0.15, SUN.lamp.opens - this.kind * SUN.lamp.kind.opens - this.many * SUN.lamp.many.sooner); }
  private get many(): number { return Math.max(0, this.n - SUN.lamp.many.over); }
  get kind(): number { return Math.min(this.fell, SUN.lamp.kind.most); }
  constructor(public x: number, public y: number) {}
  /** `him`: where he is, at the height he last stood; `next`: the leaves that are shut or open for them; `door`: he is on the door's bough, and they go there before him */
  step(dt: number, him: { x: number; y: number }, leaves: ReadonlyArray<{ x: number; y: number }>, door: { x: number; y: number } | null): void {
    this.past.push({ ...him }); while (this.past.length > SUN.lamp.behind / dt) this.past.shift();
    const was = this.past[0], L = SUN.lamp, by = leaves.filter((l) => Math.abs(l.y - was.y) < L.up && Math.abs(l.x - was.x) < L.near && Math.abs(l.x - was.x) > 60), on = by.filter((l) => l.x > was.x).sort((a, b) => a.x - b.x)[0] ?? by.sort((a, b) => b.x - a.x)[0];
    const to = door ?? { x: was.x + (on ? Math.sign(on.x - was.x) * L.ahead : 0), y: was.y }, d = Math.hypot(to.x - this.x, to.y - this.y), go = Math.min(d, (door ? L.door : L.v + L.each * (this.n - L.first) + L.many.each * this.many + L.hurry * Math.max(0, d - L.far + this.kind * L.kind.far)) * dt);
    if (d > 0) { this.x += ((to.x - this.x) / d) * go; this.y += ((to.y - this.y) / d) * go; }
  }
  lights(x: number, y: number): boolean { return Math.hypot(x - this.x, y - this.y) < SUN.lamp.reach; }
}
export class Sun {
  /** the lights he brings, from when the way out begins */
  carried?: Carried;
  /** the shadow's foot, its lean now, and how fast it comes */
  foot: number; lean: number; v: number;
  /** the last tree he stood on */
  tree = 0;
  /** it stands so long yet (s); Infinity: until his thumb does something */
  stands = Infinity;
  /** the trunk's shadow is on its way */
  trunk?: { ahead: number; wide: number; stays?: true };
  /** the end of it (only where the row has one) */
  readonly last?: LastSun;
  /** the trunk's shadow has so far to sweep yet (px) */
  private sweeps = 0;
  /** he is here again: after a fall, or the sun came out once more */
  private anew = false;
  /** he stands at his tree and every way on is shut: so long (s); then the shadow draws back, and he may choose again */
  private lost = 0; draws = false;
  /** how often he fell short at the throw's lesson (the piece says) */
  short = 0;
  /** how often he fell at this tree */
  private fell = 0;
  /** the leaves of the climbs that only the throw gets him on from */
  private readonly hard = new Set<LeafRow>();
  /** it is open yet, but the shadow is so near that it folds within so long (s) */
  soon(i: number, within: number): boolean { const l = this.leaves[i]; return !!l && l.is === 'open' && !l.row.kept && !l.row.lamp && !this.stands && !this.draws && this.left(i) < within; }
  /** Dot's card stands: the shadow waits, and the leaf he is on (the piece says) */
  waits = false;
  /** how often he missed the throw at this tree (the piece says) */
  missed = 0;
  /** the leaf of this tree he stood on last: helped, he is never overtaken: the shadow comes no farther than that leaf */
  private at_ = -1;
  /** is there nothing over this leaf that his own leap gets to, on this tree or the next bough */
  needs(i: number): boolean { const l = this.row.leaves[i], t = this.row.trees[(l?.of ?? -1) + 1]; if (!l || l.of === undefined || !t || l.kept || l.lamp) return false; const over = [/* (the other ladder's leaves are no way on from here) */ ...this.row.leaves.filter((q) => q.of === l.of && (!q.way || !l.way || q.way === l.way)), t].map((q) => l.y - q.y).filter((d) => d > 20); return over.length > 0 && Math.min(...over) > SUN.often.reach; }
  /** he missed the throw so often here, or lost this tree of a climb so often: the shadow is patient with him now */
  private get helped(): boolean { return this.missed >= SUN.often.missed || (this.fell >= SUN.often.fell && !!this.row.trees[this.tree].lean); }
  /** one of the golden tree's: there he has to see it shake */
  climbs(i: number): boolean { const l = this.row.leaves[i]; return l.of !== undefined && !!this.row.trees[l.of].lean; }
  /** a leaf trembles so long (s) */
  trembles(l: LeafRow): number { return SUN.droop + (l.holds ?? 0) + (this.hard.has(l) ? SUN.early.slower : 0) + (l.of !== undefined && this.row.trees[l.of].lean ? SUN.climb : 0) + (l.of === this.tree && this.helped ? SUN.often.holds : 0); }
  /** he walked back to an earlier bough, and stands there: the shadow goes back with him, and that tree asks him again */
  returns(i: number): void { if (i >= this.tree) return; this.tree = i; this.fell = 0; this.again(); this.fell = 0; }
  /** the run goes on from a flag on this tree's bough: as after a fall there, but where the shadow wakes it is yet to wake */
  resumes(i: number): void { if (i <= 0) return; if (this.row.trees[i].wakes) { this.tree = i - 1; this.reach(i); this.settle(); return; } this.tree = i; this.missed = this.fell = 0; this.again(); this.fell = 0; }
  readonly leaves: Leaf[];
  constructor(readonly row: SunRow) {
    const t = row.trees[0];
    this.lean = t.lean ?? SUN.lean; this.foot = this.footAt(t, this.lean); this.v = t.v ?? SUN.v; this.trunk = t.trunk;
    this.leaves = row.leaves.map((l) => ({ row: l, is: 'open', t: 9, waited: 0 }));
    row.leaves.forEach((l, i) => { if (l.of !== undefined && row.trees[l.of].lean && this.needs(i)) this.hard.add(l); });
    if (row.last) this.last = new LastSun(row.leaves.filter((l) => l.kept).length);
    this.settle();
  }
  /** where the shadow's edge is at this height */
  edge(y: number): number { return this.foot - this.lean * (this.row.floor - y); }
  private footAt(t: SunTree, lean: number): number { return t.edge + lean * (this.row.floor - t.y); }
  lights(x: number, y: number): boolean { const d = x - this.edge(y), t = this.trunk; return d > 0 && !(t && d > t.ahead && d < t.ahead + t.wide); }
  private settle(): void { for (const l of this.leaves) { if (l.row.kept || l.row.lamp) { l.is = 'shut'; l.t = 9; continue; } l.is = this.lights(l.row.x, l.row.y) ? 'open' : 'shut'; l.t = 9; l.waited = 0; } }
  /** it waits for his thumb; not where a trunk's shadow lies on his way: he waits for THAT to go by */
  private waitsFor(t: SunTree): number { return t.trunk && !t.trunk.stays ? SUN.looks : Infinity; }
  /** so much farther back it stands for him who has lost here before, a leap or the light (px) */
  private room(): number { return Math.min(SUN.kinds, this.fell) * SUN.kind * Math.max(1, this.lean / SUN.lean); }
  /** all as it was when he came to his last tree */
  again(): void { const t = this.row.trees[this.tree]; this.last?.again(); this.lean = t.lean ?? SUN.lean; this.foot = this.footAt(t, this.lean) - this.room(); this.fell++; this.v = t.v ?? SUN.v; /* (a crown's shadow lies where it lay, however much room he is given: it would come back with the hill's onto his leaves) */ this.trunk = t.trunk?.stays ? { ...t.trunk, ahead: t.trunk.ahead + this.footAt(t, this.lean) - this.foot } : t.trunk; this.sweeps = 0; this.stands = this.waitsFor(t); this.anew = true; this.draws = false; this.lost = 0; this.settle(); }
  /** he stands on this tree for the first time */
  reach(i: number): void { if (i <= this.tree) return; this.tree = i; this.fell = 0; this.missed = 0; this.anew = false; this.v = this.row.trees[i].v ?? SUN.v; const t = this.row.trees[i]; this.trunk = t.trunk && { wide: t.trunk.wide, ahead: this.footAt(t, this.lean) + t.trunk.ahead - this.foot - (t.trunk.stays ? -SUN.sweep : SUN.sweep), ...(t.trunk.stays ? { stays: true as const } : {}) }; this.sweeps = t.trunk ? SUN.sweep : 0; this.stands = t.wakes ? SUN.wakes.stand : SUN.looks; if (t.wakes) this.foot = Math.max(this.foot, this.footAt(t, this.lean) - SUN.wakes.from); this.draws = false; this.lost = 0; }
  /** one step; the leaves that shut in it */
  step(dt: number, thumb: boolean, /** he is over this one, on his way down to it */ over = -1, /** he is on the bough of his last tree (or hops about on it), or hangs on its vine */ home: boolean | 'vine' = false): number[] {
    const at = this.row.trees[this.tree], next = this.row.trees[this.tree + 1], shut: number[] = [], was = this.foot;
    if (this.stands === Infinity) { if (thumb || !home) this.stands = this.anew ? SUN.breath : 0; } else this.stands = Math.max(0, this.stands - dt);
    this.still = this.on >= 0 && !thumb ? this.still + dt : 0;
    // (its lean turns about the bough he left, so nothing leaps)
    const want = at.lean ?? SUN.lean, turn = Math.sign(want - this.lean) * Math.min(Math.abs(want - this.lean), 1.5 * dt);
    this.lean += turn; this.foot += turn * (this.row.floor - at.y);
    if (this.trunk && this.sweeps > 0) { const d = Math.min(this.sweeps, (SUN.sweep / SUN.looks) * dt); this.sweeps -= d; this.trunk = { ...this.trunk, ahead: this.trunk.ahead + (this.trunk.stays ? -d : d) }; }
    // (from a bough it is the first leaf of each way that counts: one far off that is open still is no way on)
    const own = this.leaves.filter((l) => l.row.of === this.tree), mine = home === 'vine' ? own.filter((l) => l.row.x > at.vine!.x && l.row.x < at.vine!.x + 260) : own.filter((l) => l === own.find((q) => q.row.way === l.row.way && q.row.way)), back = this.footAt(at, this.lean);
    this.lost = home && next && mine.length && mine.every((l) => l.is === 'shut') && this.foot > back + 1 ? this.lost + dt : 0;
    if ((at.comes || at.wakes) && !this.draws && !this.anew && this.stands > 0 && this.stands < Infinity && this.foot < back) this.foot += (back - this.foot) * Math.min(1, dt / this.stands);
    // (it came past its place here for a leaf he stood on: it goes back to it while he looks; the trunk's shadow stays where it is)
    if (!this.draws && !this.anew && this.stands > 0 && this.stands < Infinity && this.foot > back) { const d = (back - this.foot) * Math.min(1, dt / this.stands); this.foot += d; if (this.trunk && !this.trunk.stays) this.trunk = { ...this.trunk, ahead: this.trunk.ahead - d }; }
    // (he lost the light here without a fall: that counts as one, or a slow thumb would stand on the bough for ever)
    if (this.lost > SUN.again.after && !this.draws) { this.draws = true; this.fell++; }
    if (this.draws) { const to = back - (this.trunk ? 0 : this.room()); this.foot = Math.max(to, this.foot - SUN.again.by * this.v * dt); if (this.foot <= to) { this.draws = false; this.lost = 0; this.stands = this.waitsFor(at); this.anew = true; } }
    else if (!this.stands && !this.waits) { let cap = at.rest ? back : next ? this.footAt(next, this.lean) : Infinity, v = this.v; /* (the throw's lesson, he fell short a few times: it hurries to the leaf's near side and waits there till he is on it, so his next leap is the one that throws him) */ if (at.throws && this.short >= SUN.short) { const l = own[0].row, by = l.x + this.lean * (this.row.floor - l.y) - 10; v *= 2; if (this.on < 0 && this.foot <= by) cap = by; } else if (this.helped) { if (this.on >= 0) this.at_ = this.on; const l = this.row.leaves[this.at_]; if (l?.of === this.tree) cap = Math.min(cap, l.x + this.lean * (this.row.floor - l.y) + 40); if (this.on >= 0 && this.leaves[this.on].is === 'open' && this.needs(this.on)) v *= SUN.often.by; }
      // (WHO STAYS ON HIS LEAF IS THROWN: the shadow comes as far as the leaf he stands on, though the next tree's place for it lies short of that: ENG-BOTS2, four leaves that never shook for him who did as he was told)
      const l_ = this.on >= 0 && !at.rest ? this.row.leaves[this.on] : undefined; if (l_ && l_.of === this.tree) { cap = Math.max(cap, l_.x + this.lean * (this.row.floor - l_.y) + SUN.comes); if (this.still > SUN.stays.after) v *= SUN.stays.by; }
      if (this.foot < cap) this.foot = Math.min(cap, this.foot + v * (at.close && this.on >= 0 && this.left(this.on) > SUN.close.over ? SUN.close.by : 1) * dt); }
    if (this.trunk?.stays) this.trunk = { ...this.trunk, ahead: this.trunk.ahead - (this.foot - was) };
    this.leaves.forEach((l, i) => {
      l.t += dt;
      if (l.row.kept) { const is = this.last?.open(this.kept.indexOf(l)) ? 'open' : 'shut'; if (l.is !== is) { l.is = is; l.t = 0; if (is === 'shut') shut.push(i); } return; }
      const lit = l.row.lamp ? !!this.carried?.lights(l.row.x, l.row.y) : this.lights(l.row.x, l.row.y);
      if (l.row.lamp && l.is === 'shut') { l.lit = lit ? (l.lit ?? 0) + dt : 0; if (this.carried && l.lit > this.carried.opens) { l.is = 'open'; l.t = 0; l.lit = 0; } }
      else if (l.is === 'open' && !lit) { l.is = 'folds'; l.t = 0; l.waited = 0; }
      else if (l.is === 'shut' && lit) { l.lit = (l.lit ?? 0) + dt; if (!this.trunk || l.lit > SUN.late) { l.is = 'open'; l.t = 0; l.lit = 0; } }
      else if (l.is === 'folds') { if (lit) { l.is = 'open'; l.t = 9; } else if (this.waits && i === this.on) l.t = 0; else if (i === over && l.t > this.trembles(l.row) - SUN.under && l.waited < SUN.waits) { l.waited += dt; l.t = this.trembles(l.row) - SUN.under; } else if (l.t >= this.trembles(l.row)) { l.is = 'shut'; l.t = 0; shut.push(i); } }
    });
    return shut;
  }
  /** the last leaves, in their order */
  get kept(): Leaf[] { return this.leaves.filter((l) => l.row.kept); }
  /** is it a floor now */
  holds(i: number): boolean { return this.leaves[i].is !== 'shut'; }
  /** he has stood on a leaf with his thumb still so long (s) */
  private still = 0;
  /** the leaf he stands on, or -1 (the piece says) */
  on = -1;
  /** the light leaves this one in so many seconds, if the shadow comes on as it does */
  left(i: number): number { const l = this.leaves[i].row; return Math.max(0, (l.x - this.edge(l.y)) / this.v); }
}
/** so high and so far a folding leaf throws him, his second jump counted (px): what sunLeaves.test.ts plays, no more. For the level check, which knows only his own leaps */
export const THROWS = { up: 240, on: 240 } as const;
/** every place the throw off a folding leaf gets him to and his own leap does not: from leaf `from` to a leaf of its own ladder, the next bough (`tree`) or the find's ledge */
export function sunThrows(r: SunRow): Array<{ from: number; x: number; y: number }> {
  const out: Array<{ from: number; x: number; y: number }> = [];
  r.leaves.forEach((l, i) => {
    if (l.of === undefined || l.kept || l.lamp) return; const t = r.trees[l.of + 1], F = r.find;
    for (const to of [...r.leaves.filter((q) => q.of === l.of && (!q.way || !l.way || q.way === l.way)), ...(t ? [t] : []), ...(F && F.tree === l.of ? [F] : [])]) { const up = l.y - to.y; if (up > 120 && up <= THROWS.up && Math.abs(to.x - l.x) <= THROWS.on) out.push({ from: i, x: to.x, y: to.y }); }
  });
  return out;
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
