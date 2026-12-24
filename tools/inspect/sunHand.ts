/**
 * A HAND FOR "UP OR ON?" (8-1; ENG-W5T; src/game/sunLeaves.ts): it sees what the screen showed `react` steps ago, and plays by the pad. Five who play it differently:
 *   on     always the low way: he likes petals          up    always the high one: he likes to be safe
 *   read   he looks how near the shadow is, and takes the low way where he will make it
 *   new    a child, the first time: any way, a slow start, and a leap now and then that is too early or too late
 *   stay   he takes the low way and stands on its first leaf till it folds: to be flung up
 */
import type { SunPiece } from '../../src/game/pieces/sunPiece.ts';
import { SUN, type LeafIs } from '../../src/game/sunLeaves.ts';
export interface Pad { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }
interface Me { x: number; y: number; vx: number; vy: number; grounded: boolean; jumpsLeft: number }
export type Style = 'on' | 'up' | 'read' | 'new' | 'stay';
interface Spot { x: number; y: number; half: number; leaf: number; tree: number }
export class SunHand {
  private past: LeafIs[][] = [];
  private held = 0; private seed: number; private off = 0; private wait = 0; private to: Spot | null = null; private way: 'on' | 'up' = 'on'; private asked = -1; private flung = false; private late = 0; private wasOn = false; private fell = false; private last: 'on' | 'up' = 'on'; private falls = 0;
  /** steps it did nothing, the longest of them; what it chose at each tree */
  still = 0; most = 0; readonly chose: string[] = [];
  constructor(private readonly P: SunPiece, private readonly react = 9, readonly style: Style = 'read', seed = 1) { this.seed = seed * 7919 + 13; }
  private rnd(): number { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647; }
  pad(p: Me): Pad {
    const q = this.think(p); if (q.left || q.right || q.press || q.jump) this.still = 0; else this.most = Math.max(this.most, ++this.still);
    return q;
  }
  private leaf(i: number): Spot { const l = this.P.sun.row.leaves[i]; return { x: l.x, y: l.y, half: (l.w ?? SUN.wide) / 2, leaf: i, tree: -1 }; }
  private bough(i: number): Spot { const t = this.P.sun.row.trees[i]; return { x: t.x, y: t.y, half: (t.w ?? 150) / 2, leaf: -1, tree: i }; }
  /** where he goes from here: the next leaf of his way, or the next tree */
  private after(from: Spot): Spot | null {
    const S = this.P.sun, k = S.tree, next = S.row.trees[k + 1]; if (!next) return null;
    const here = S.row.trees[k], up = next.y < here.y - 60, far = (s: { x: number; y: number }) => (up && Math.abs(next.x - here.x) < 260 ? here.y - s.y : s.x - here.x), mine = S.row.leaves.map((l, i) => ({ l, i })).filter(({ l }) => l.way === this.way && far(l) > 0 && (up ? l.y > next.y - 100 : l.x < next.x));
    const on = mine.filter(({ l }) => far(l) > (from.tree >= 0 ? 0 : far(from) + 10)).sort((a, b) => far(a.l) - far(b.l))[0];
    return on ? this.leaf(on.i) : this.bough(k + 1);
  }
  private think(p: Me): Pad {
    const S = this.P.sun, L = S.row.leaves;
    this.past.push(S.leaves.map((l) => l.is)); while (this.past.length > this.react + 1) this.past.shift();
    const seen = this.past[0], falls = this.P.log.filter((q) => q.what === 'falls').length;
    if (falls > this.falls) { this.falls = falls; this.fell = true; this.wasOn = false; this.flung = false; }
    if (p.grounded) {
      this.held = 0;
      const i = L.findIndex((l, n) => Math.abs(l.x - p.x) < this.leaf(n).half + 20 && Math.abs(l.y - p.y) < 6), t = S.row.trees.findIndex((q, n) => p.x > (n ? q.x - 100 : -1e9) && p.x < q.x + (q.w ?? 150) / 2 + 20 && Math.abs(q.y - p.y) < 6);
      const here = i >= 0 ? this.leaf(i) : t >= 0 ? this.bough(t) : null;
      if (!here) return { right: true };
      if (here.tree === S.row.trees.length - 1) return { right: true };
      if (i >= 0 && this.flung) { this.way = L[i].way ?? 'on'; this.flung = false; }
      if (here.tree >= 0 && !this.wasOn) { // which way? he looks, and that takes him a moment
        this.wasOn = true;
        const f = L.map((l, n) => ({ l, n })).filter(({ l }) => l.way === 'on' && l.x > here.x && l.x < (S.row.trees[here.tree + 1]?.x ?? 0)), quick = f.every(({ n }, z) => S.left(n) + (S.stands === Infinity ? 0.4 : S.stands) > 0.75 * (z + 1) + this.react / 30 - 0.35);
        this.way = this.style === 'on' || this.style === 'stay' ? 'on' : this.style === 'up' ? 'up' : this.style === 'read' ? (quick ? 'on' : 'up') : this.rnd() < 0.5 ? 'on' : 'up';
        // (it went wrong this way: he tries the other; a child mostly)
        if (this.fell && (this.style !== 'new' || this.rnd() < 0.7)) this.way = this.last === 'on' ? 'up' : 'on';
        this.fell = false; this.last = this.way;
        if (!L.some((l) => l.way === this.way && l.x > here.x - 300 && l.x < (S.row.trees[here.tree + 1]?.x ?? 0) + 60)) this.way = this.way === 'on' ? 'up' : 'on';
        this.chose.push(this.way); this.wait = this.react + Math.round(this.style === 'new' ? 12 + 30 * this.rnd() : 0);
      }
      if (here.leaf >= 0) this.wasOn = false;
      if (this.wait > 0) { this.wait--; return {}; }
      const folds = i >= 0 && seen[i] === 'folds' && S.leaves[i].is === 'folds';
      const to = this.after(here); if (!to) return { right: true };
      if (folds && this.way === 'on') { // it goes under him: up, to the high way, if there is one near; else on
        const high = L.map((l, n) => ({ l, n })).filter(({ l }) => l.way === 'up' && l.y < p.y - 90 && l.y > p.y - 330 && l.x > p.x - 40 && l.x < p.x + 330).sort((a, b) => Math.abs(a.l.x - p.x - 150) - Math.abs(b.l.x - p.x - 150))[0];
        this.to = high && seen[to.leaf] !== 'open' ? this.leaf(high.n) : to; this.flung = true; this.held = 1; this.off = 0; return { press: true, jump: true, ...(this.to.x > p.x + 20 ? { right: true } : this.to.x < p.x - 20 ? { left: true } : {}) };
      }
      if (this.style === 'stay' && i >= 0 && L[i].way === 'on' && L[i].x < S.row.trees[S.tree].x + 400) return Math.abs(p.x - here.x) < 14 ? {} : p.x < here.x ? { right: true } : { left: true };
      if (this.to?.x !== to.x || this.to?.y !== to.y) { this.to = to; this.off = (this.rnd() - 0.5) * (this.style === 'new' ? 70 : 26); this.late = (this.rnd() - 0.5) * (this.style === 'new' ? 46 : 16); }
      // off the end that is nearer to it; straight up if it hangs over him
      const gap = Math.abs(to.x - here.x) - to.half - here.half, dir = to.x > p.x ? 1 : -1, edge = here.x + dir * (here.half - 18) + dir * Math.min(12, this.late);
      const off = gap < -20 ? Math.abs(p.x - to.x) < to.half + 40 : (edge - p.x) * dir <= 0;
      if (!off) return dir > 0 ? { right: true } : { left: true };
      this.held = 1; return { press: true, jump: true, ...(dir > 0 ? { right: true } : { left: true }) };
    }
    const to = this.to; if (!to) return { right: true };
    const drop = (y: number) => (p.vy < 0 ? -p.vy / 1900 + Math.sqrt((2 * Math.max(0, y - p.y + (p.vy * p.vy) / 3800)) / 2500) : (-p.vy + Math.sqrt(p.vy * p.vy + 5000 * Math.max(0, y - p.y))) / 2500);
    const time = drop(to.y), x = to.x + Math.max(-to.half + 16, Math.min(to.half - 16, this.off)), need = Math.abs(x - p.x) - to.half + 16;
    const press = p.jumpsLeft > 0 && p.vy > -60 && (need > 270 * time || p.y > to.y - 14) && this.held > 6;
    this.held = press ? 1 : this.held + 1;
    // (he lets go early where he would come down past it)
    const stop = p.vx * p.vx / 2400, dx = x - p.x, way = Math.abs(dx) < 10 + (Math.sign(dx) === Math.sign(p.vx) ? Math.min(stop, 40) : 0) ? {} : dx > 0 ? { right: true } : { left: true };
    return { ...way, press, jump: press || this.held < 12 };
  }
}
