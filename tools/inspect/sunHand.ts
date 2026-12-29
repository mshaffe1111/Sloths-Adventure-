/**
 * A HAND FOR "UP OR ON?" (8-1; ENG-W5T; src/game/sunLeaves.ts): it sees what the screen showed `react` steps ago, and plays by the pad. Five who play it differently:
 *   on     always the low way: he likes petals          up    always the high one: he likes to be safe
 *   read   he looks how near the shadow is, and takes the low way where he will make it
 *   new    a child, the first time: any way, a slow start, and a leap now and then that is too early or too late
 *   stay   he takes the low way and stands on its first leaf till it folds: to be flung up
 */
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SUN, type LeafIs } from '../../src/game/sunLeaves.ts';
export interface Pad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean; up?: boolean }
interface Me { x: number; y: number; vx: number; vy: number; grounded: boolean; climbing: boolean; jumpsLeft: number }
export type Style = 'on' | 'up' | 'read' | 'new' | 'stay';
interface Spot { x: number; y: number; half: number; leaf: number; tree: number; vine?: true }
export class SunHand {
  private past: LeafIs[][] = [];
  private held = 0; private seed: number; private off = 0; private wait = 0; private to: Spot | null = null; private way: 'on' | 'up' = 'on'; private asked = -1; private flung = false; private late = 0; private wasOn = false; private fell = false; private last: 'on' | 'up' = 'on'; private falls = 0; private upto = 0; private hang = 0; private slip = 0; private dark = 0; private on = -1; private still0 = 0; private atTree = -1;
  /** steps it did nothing, the longest of them; what it chose at each tree */
  /** on the way out: so often it does not wait for the lights (0 to 1) */ hasty = 0;
  still = 0; most = 0; readonly chose: string[] = [];
  /** `clumsy`: a child's thumbs, whatever it chooses */
  constructor(private readonly P: SunPiece, private readonly react = 9, readonly style: Style = 'read', seed = 1, private readonly clumsy = style === 'new', /** it looks so many steps on every leaf before it hops on */ private readonly looks = 0) { this.seed = seed * 7919 + 13; }
  private rnd(): number { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  pad(p: Me): Pad {
    const q = this.think(p); if (q.left || q.right || q.press || q.jump || q.up) this.still = 0; else this.most = Math.max(this.most, ++this.still);
    return q;
  }
  private leaf(i: number): Spot { const l = this.P.sun.row.leaves[i]; return { x: l.x, y: l.y, half: (l.w ?? SUN.wide) / 2, leaf: i, tree: -1 }; }
  private ledge(p: Me): Spot | null { const T = this.P.sun.row.trees, l = [...(T[this.P.sun.tree].ledges ?? []), ...(T[this.P.sun.tree - 1]?.ledges ?? [])].find((q) => Math.abs(q.x - p.x) < 80 && Math.abs(q.y - p.y) < 6); return l ? { x: l.x, y: l.y, half: 60, leaf: -1, tree: -1 } : null; }
  private bough(i: number): Spot { const t = this.P.sun.row.trees[i]; return { x: t.x, y: t.y, half: (t.w ?? 150) / 2, leaf: -1, tree: i }; }
  /** where he goes from here: the next leaf of his way, or the next tree */
  private after(from: Spot): Spot | null {
    const S = this.P.sun, k = S.tree, next = S.row.trees[k + 1]; if (!next) return null;
    const here = S.row.trees[k], up = next.y < here.y - 500 || !!here.rest, far = (s: { x: number; y: number }) => (up ? here.y - s.y : s.x - here.x), mine = S.row.leaves.map((l, i) => ({ l, i })).filter(({ l }) => (l.way ?? this.way) === this.way && l.of === k);
    const on = mine.filter(({ l }) => far(l) > (from.tree >= 0 ? 0 : far(from) + 10)).sort((a, b) => far(a.l) - far(b.l))[0];
    // (on a ledge of the tree before: he had been up, and fell back in)
    const was = S.row.trees[k - 1]?.ledges; if (was?.some((l) => l.x === from.x && l.y === from.y)) { const l = was.filter((q) => q.y < from.y).sort((a, b) => b.y - a.y)[0]; return l ? { x: l.x, y: l.y, half: 60, leaf: -1, tree: -1 } : this.bough(k); }
    const ledge = here.ledges?.map((l): Spot => ({ x: l.x, y: l.y, half: 60, leaf: -1, tree: -1 })).filter((l) => far(l) > (from.tree >= 0 ? 0 : far(from) + 10)).sort((a, b) => far(a) - far(b))[0];
    const to = ledge ?? (on ? this.leaf(on.i) : this.bough(k + 1)), V = here.vine;
    return V && from.x < V.x - 1 && to.x > V.x ? { x: V.x, y: Math.max(V.top + 60, Math.min(V.bottom - 20, from.y - 50)), half: 20, leaf: -1, tree: -1, vine: true } : to;
  }
  /** the way out: from leaf to leaf as the lights he brings open them; fallen, back to where he can get up */
  private wayOut(p: Me, seen: LeafIs[]): Pad {
    const S = this.P.sun, O = S.row.last!.out; if (!O) return { right: true };
    const lamps = S.row.leaves.map((l, n) => ({ l, n })).filter(({ l }) => l.lamp).map(({ n }) => this.leaf(n)), spots = [...lamps, ...O.boughs.map((b): Spot => ({ x: (b.x0 + b.x1) / 2, y: b.y, half: (b.x1 - b.x0) / 2, leaf: -1, tree: -1 }))].sort((a, b) => a.x - b.x), is = (q: Spot) => Math.abs(p.x - q.x) < q.half + 20 && Math.abs(p.y - q.y) < 6;
    // (down on a long bough he goes on, up its steps, to where the last leaf of that flight hangs by the trunk; before the first trunk it is the first leaf)
    const k = spots.findIndex(is), here = k >= 0 ? spots[k] : null, up = (n: number): Spot => lamps.filter((q) => q.x < O.boughs[n].x0).at(-1)!, to = here ? spots[k + 1] : p.x < O.boughs[0].x0 ? lamps[0] : p.x < O.low[0].x1 ? up(1) : up(2);
    if (!to) return { right: true }; if (this.wait > 0) { this.wait--; return {}; }
    const dir = Math.abs(to.x - p.x) < 24 ? 0 : to.x > p.x ? 1 : -1, go = (d: number): Pad => (d > 0 ? { right: true } : d < 0 ? { left: true } : {});
    if (!here) { if (Math.abs(p.x - to.x) > 14) { this.still0 = Math.abs(p.vx) < 5 ? this.still0 + 1 : 0; if (this.still0 <= this.react) return go(to.x - p.x); this.still0 = 0; this.to = { ...to, x: p.x + 90, y: p.y - 72, leaf: -1 }; this.off = 0; this.slip = 9; this.held = 1; return { press: true, jump: true, ...go(to.x - p.x) }; } }
    else { const at = here.x + dir * (here.half - 24); if ((at - p.x) * dir > 0) return go(dir); }
    // (a child does not always wait: it goes by what it hopes)
    if (to.leaf >= 0 && seen[to.leaf] !== 'open' && this.rnd() >= (this.hasty || (this.clumsy ? 0.03 : 0))) return {};
    this.to = to; this.off = (this.rnd() - 0.5) * (this.clumsy ? 60 : 20); this.slip = Math.floor(this.rnd() * 3); this.held = 1; return { press: true, jump: true, ...go(dir) };
  }
  private think(p: Me): Pad {
    const S = this.P.sun, L = S.row.leaves;
    this.past.push(S.leaves.map((l) => l.is)); while (this.past.length > this.react + 1) this.past.shift();
    const seen = this.past[0], falls = this.P.log.filter((q) => q.what === 'falls').length;
    if (falls > this.falls) { this.falls = falls; this.to = null; /* (a slip of the thumb is drawn anew at every try) */ this.fell = true; this.wasOn = false; this.flung = false; }
    if (p.grounded && !p.climbing) {
      this.held = 0;
      const i = L.findIndex((l, n) => Math.abs(l.x - p.x) < this.leaf(n).half + 20 && Math.abs(l.y - p.y) < 6), t = S.row.trees.findIndex((q, n) => p.x > (n ? q.x - 100 : -1e9) && p.x < q.x + (q.w ?? 150) / 2 + 20 && Math.abs(q.y - p.y) < 6);
      const last = S.row.last && S.tree === S.row.trees.length - 1 ? S.row.last : null;
      if (last && p.x >= last.land) return this.wayOut(p, seen);
      const here = i >= 0 ? this.leaf(i) : last && p.x < last.land ? { x: last.x, y: S.row.trees[S.tree].y, half: 90, leaf: -1, tree: S.tree } : t >= 0 ? this.bough(t) : /* (on a ledge in the hollow trunk, or down on its floor: ENG-BOTS2) */ this.ledge(p) ?? null;
      if (i !== this.on) { this.on = i; if (i >= 0 && this.looks) this.wait = this.looks; }
      // (down on the hollow trunk's own floor, or fallen back into it: up its ledges again)
      if (!here) { const k = [S.tree, S.tree - 1].find((n) => S.row.trees[n]?.rest && Math.abs(p.y - S.row.trees[n].y) < 8), l = k !== undefined && S.row.trees[k].ledges![0]; if (l) { if (Math.abs(p.x - l.x) > 30) return p.x < l.x ? { right: true } : { left: true }; this.to = { x: l.x, y: l.y, half: 60, leaf: -1, tree: -1 }; this.off = 0; this.held = 1; return { press: true, jump: true }; } }
      // (on the ground at the throw's lesson: back under its leaf, and up on to it)
      if (!here && S.row.trees[S.tree].throws && p.y > S.row.trees[S.tree].y + 20) { const l = this.leaf(L.findIndex((q) => q.of === S.tree)); if (Math.abs(p.x - l.x) > 30) return p.x < l.x ? { right: true } : { left: true }; if (seen[l.leaf] !== 'open') return {}; this.to = l; this.off = 0; this.held = 1; return { press: true, jump: true }; }
      if (!here) { // on the ground under it all: on to the next bough, and up
        // (a low bank before the first tree has stopped him: a hop, as he sees it)
        if (!S.tree && p.x < S.row.trees[0].x && p.y > S.row.trees[0].y + 20) { this.still0 = p.vx < 5 ? this.still0 + 1 : 0; if (this.still0 <= this.react) return { right: true }; this.still0 = 0; this.to = { ...this.bough(0), x: p.x + 90 }; this.off = 0; this.slip = 9; this.held = 1; return { press: true, jump: true, right: true }; }
        // (on the treetop his vine hangs from: from there down to the first leaf beyond the vine that is open, the high one first; both shut, he waits)
        const V = S.row.trees[S.tree].vine; if (V && Math.abs(p.y - V.top) < 6) { const n = (['up', 'on'] as const).map((w) => L.findIndex((l) => l.of === S.tree && l.way === w && l.x > V.x)).find((q) => q >= 0 && seen[q] === 'open'); if (n === undefined) return {};
          this.to = this.leaf(n); this.way = L[n].way!; this.off = 0; if (p.x < V.x - 32) return { right: true }; this.held = 1; return { press: true, jump: true, right: true }; }
        const own = this.bough(S.tree); if (S.tree && S.row.trees[S.tree - 1].ground && p.x > own.x - 80 && p.y > own.y + 20) { if (p.x > own.x + 50) return { left: true }; this.to = own; this.off = 0; this.held = 1; this.wasOn = false; this.fell = true; return { press: true, jump: true }; } // (he leapt at a shut leaf: back up, and the other way)
        const n = this.bough(Math.min(S.tree + 1, S.row.trees.length - 1)); if (p.y < n.y + 20 || Math.abs(p.x - n.x) > n.half + 10) return { right: true };
        this.to = n; this.off = 0; this.held = 1; return { press: true, jump: true };
      }
      if (i >= 0) { this.way = L[i].way ?? this.way; this.flung = false; }
      if (here.tree >= 0 && here.tree !== this.atTree) { this.atTree = here.tree; this.wasOn = false; } // (another tree, however he came to it: he looks anew)
      if (here.tree >= 0 && !this.wasOn) { // which way? he looks, and that takes him a moment
        this.wasOn = true;
        const f = L.map((l, n) => ({ l, n })).filter(({ l }) => l.way === 'on' && l.of === here.tree), quick = f.every(({ n }, z) => S.left(n) + (S.stands === Infinity ? 0.4 : S.stands) > 0.75 * (z + 1) + this.react / 30 - 0.35);
        this.way = this.style === 'on' || this.style === 'stay' ? 'on' : this.style === 'up' ? 'up' : this.style === 'read' ? (quick ? 'on' : 'up') : this.rnd() < 0.5 ? 'on' : 'up';
        // (it went wrong this way: he tries the other; a child mostly)
        if (this.fell && (this.style !== 'new' || this.rnd() < 0.7)) this.way = this.last === 'on' ? 'up' : 'on';
        this.fell = false; this.last = this.way;
        if (!L.some((l) => l.way === this.way && l.of === here.tree)) this.way = this.way === 'on' ? 'up' : 'on';
        this.chose.push(this.way); this.wait = this.react + Math.round(this.style === 'new' ? 12 + 30 * this.rnd() : 0);
      }
      if (here.leaf >= 0 || here.tree < 0) this.wasOn = false; if (here.tree > this.asked) { this.asked = here.tree; this.upto = this.falls; }
      if (this.wait > 0) { this.wait--; return {}; }
      const lifts = (q: Spot) => q.y < p.y - 188;
      const folds = i >= 0 && seen[i] === 'folds' && S.leaves[i].is === 'folds';
      if (last && S.last) { // the end: into the sun, and stand; then from leaf to leaf, as they open
        const K = S.kept, j = i >= 0 ? K.indexOf(S.leaves[i]) : -1; 
        const next = j + 1 < K.length ? this.leaf(S.leaves.indexOf(K[j + 1])) : { x: last.land + 60, y: here.y, half: 60, leaf: -1, tree: -1 };
        if (next.leaf >= 0 && seen[next.leaf] !== 'open') return Math.abs(p.x - here.x) < 16 ? {} : p.x < here.x ? { right: true } : { left: true };
        this.to = next; this.off = 0; if (p.x < here.x + here.half - 16) return { right: true }; this.held = 1; return { right: true, press: true, jump: true };
      }
      const to = this.after(here); if (!to) return { right: true };
      if (S.trunk && to.leaf >= 0 && seen[to.leaf] === 'shut' && !(i >= 0 && seen[i] === 'folds')) { if (S.trunk.stays && here.tree >= 0 && ++this.dark > 30 && S.leaves.find((l) => l.row.of === S.tree && l.row.way !== this.way)?.is === 'open') { this.dark = 0; this.way = this.way === 'on' ? 'up' : 'on'; } return {}; } // (the trunk's shadow lies on it: it will pass)
      if (lifts(to) && !folds) return Math.abs(p.x - here.x) < 14 ? {} : p.x < here.x ? { right: true } : { left: true };
      if (folds && (this.way === 'on' || lifts(to))) { // it goes under him: up, to the high way, if there is one near; else on
        const high = L.map((l, n) => ({ l, n })).filter(({ l, n }) => l.way === 'up' && seen[n] !== 'shut' && l.y < p.y - 90 && l.y > p.y - 330 && l.x > p.x - 40 && l.x < p.x + 330).sort((a, b) => Math.abs(a.l.x - p.x - 150) - Math.abs(b.l.x - p.x - 150))[0];
        this.to = lifts(to) ? to : high && !to.vine && to.tree < 0 && seen[to.leaf] !== 'open' ? this.leaf(high.n) : to; this.flung = true; this.held = 1; this.off = 0; return { press: true, jump: true, ...(this.to.x > p.x + 20 ? { right: true } : this.to.x < p.x - 20 ? { left: true } : {}) };
      }
      if (this.style === 'stay' && this.falls === this.upto && i >= 0 && L[i].way === 'on' && L[i].x < S.row.trees[S.tree].x + 400) return Math.abs(p.x - here.x) < 14 ? {} : p.x < here.x ? { right: true } : { left: true };
      if (this.to?.x !== to.x || this.to?.y !== to.y) { this.to = to; this.off = (this.rnd() - 0.5) * (this.clumsy ? 70 : 26); if (to.y > here.y + 20) this.off = Math.sign(to.x - here.x) * Math.abs(this.off); this.slip = Math.floor(this.rnd() * (this.clumsy ? 9 : 3)); this.late = (this.rnd() - 0.5) * (this.clumsy ? 46 : 16); }
      // off the end that is nearer to it; straight up if it hangs over him
      const gap = Math.abs(to.x - here.x) - to.half - here.half, dir = to.x > p.x ? 1 : -1, edge = here.x + dir * (here.half - 18) + dir * Math.min(12, this.late);
      const off = gap < -20 ? Math.abs(p.x - to.x) < to.half + 40 : (edge - p.x) * dir <= 0;
      if (!off) return dir > 0 ? { right: true } : { left: true };
      this.held = 1; return { press: true, jump: true, ...(dir > 0 ? { right: true } : { left: true }) };
    }
    const to = this.to; if (!to) return { right: true };
    if (p.climbing) { // on the vine: he looks which leaf beyond it is open, and will be when he is there; both shut, he waits
      const V = S.row.trees[S.tree].vine!, sees = (w: 'on' | 'up') => L.findIndex((l) => l.way === w && l.x > V.x && l.x < V.x + 260), other = this.way === 'on' ? 'up' : 'on', good = (n: number) => n >= 0 && seen[n] === 'open' && S.left(n) > 0.9;
      this.hang++;
      const n = good(sees(this.way)) ? sees(this.way) : good(sees(other)) && this.hang > 20 ? sees(other) : -1;
      if (n < 0 || this.hang < this.react) return this.hang > 200 ? { right: true, press: true, jump: true } : {};
      const high = L[n].y - 30;
      if (p.y > high + 70) return { up: true };
      this.way = L[n].way as 'on' | 'up'; this.to = this.leaf(n); this.held = 1; this.off = 0; this.hang = 0; return { right: true, press: true, jump: true };
    }
    if (to.vine) { const dx = to.x - p.x; this.held++; if (Math.abs(dx) < 26) return p.y > S.row.trees[S.tree].vine!.top + 40 ? { up: true } : {}; return { ...(dx > 0 ? { right: true } : { left: true }), press: p.vy > 0 && p.jumpsLeft > 0 && this.held > 6 && p.y > S.row.trees[S.tree].vine!.top + 40, jump: this.held < 12 }; }
    const drop = (y: number) => (p.vy < 0 ? -p.vy / 1900 + Math.sqrt((2 * Math.max(0, y - p.y + (p.vy * p.vy) / 3800)) / 2500) : (-p.vy + Math.sqrt(p.vy * p.vy + 5000 * Math.max(0, y - p.y))) / 2500);
    const time = drop(to.y), x = to.x + Math.max(-to.half + 16, Math.min(to.half - 16, this.off)), need = Math.abs(x - p.x) - to.half + 16;
    const press = p.jumpsLeft > 0 && p.vy > -60 && (need > 270 * time || p.y > to.y - 14) && this.held > 6 && (this.slip -= 1) < 0;
    this.held = press ? 1 : this.held + 1;
    // (he lets go early where he would come down past it)
    const stop = p.vx * p.vx / 2400, dx = x - p.x, way = Math.abs(dx) < 10 + (Math.sign(dx) === Math.sign(p.vx) ? Math.min(stop, 40) : 0) ? {} : dx > 0 ? { right: true } : { left: true };
    return { ...way, press, jump: press || this.held < 12 };
  }
}
