/**
 * thornWay — HIS ARM IS THE WAY IN (S-1, round two; SCOUT-W7's idea, the lead 12-29): the rule alone. The hedge grows shut quicker than Pokey can bite it: a bite is gone again before the next. But the arm that comes for
 * him tears it open from inside, all the way, and as it goes back the way stands open behind it. At its end is a root; three of them, two bites each, and the hedge has nothing left to stand on.
 *   STILL   he may nibble: it closes. So many nibbles, or so long, and the eyes go red.
 *   RED     the way that will be torn glows, through the whole hedge and out to the old roots.
 *   OUT     the arm. Who is in it is struck; then it has what it came for, and it takes the thorns back with it: NO WAY OPENS. So a thumb that only holds on gets nowhere.
 *   BACK, OPEN   the arm goes back, and he may run in right behind it. The root glows.
 *   SHUTS   a root is through, or it has stood open long enough: it closes from the root outwards and puts him out. That costs nothing. What he has bitten of a root stays bitten.
 */
import type { HedgeRow, Arm } from './thornHedge.ts';

export const WAY = {
  /** so many nibbles and the eyes go red; and by themselves after so long (s) */ wakes: 3, alone: 2.4,
  /** the eyes (s); the arm out, how long it stays, back (s) */ red: 1.9, redEasy: 2.6, out: 0.14, stays: 0.36, back: 0.45,
  /** from the arm's going back on, the way stands open so long (s); a layer closes every so long, and a nibble after so long */ open: 3.1, openEasy: 4.1, /** the first time of all, so much longer (s) */ first: 0.9, /** and so much longer each time he came too late to get through a root, up to so often (s) */ waits: 0.45, most: 4, layer: 0.09, heals: 0.32,
  /** roots, and bites for each */ roots: 3, bites: 2, chews: 0.15, /** a bite reaches so far from his middle (px) */ reach: 76,
  /** the root stands so far before the hedge's far end; the way is so high (rows) */ root: 26, rows: 2, spare: 3,
  /** a finger that has just come down may still turn into a flick (s) */ sure: 0.26,
} as const;
export type WayMood = 'still' | 'red' | 'out' | 'back' | 'open' | 'shuts';
export type WayEvent = WayMood | 'snaps' | 'heals';

export class ThornWay {
  mood: WayMood = 'still'; t = 0; /** roots bitten through */ done = 0; /** bites in the one he is at */ bitten = 0; nibbles = 0; rest = Infinity; struck = false; arms = 0;
  /** nibbled now: 0 or 1; how deep the way is open (layers), as it closes */ nib = 0; private left = 0; private was: 'nibble' | 'root' | null = null; private wasNib = 0;
  constructor(readonly row: HedgeRow, readonly easy = false) {}
  get end(): number { return this.row.x + this.row.deep * this.row.bite[0]; }
  get rootX(): number { return this.end - WAY.root; }
  get through(): boolean { return this.done >= WAY.roots; }
  get redFor(): number { return this.easy ? WAY.redEasy : WAY.red; }
  get openFor(): number { return (this.easy ? WAY.openEasy : WAY.open) + (this.done || this.missed ? 0 : WAY.first) + WAY.waits * Math.min(WAY.most, this.missed); }
  /** the way was open and he did not get through a root */ private missed = 0;
  /** there is a way in now, behind the arm or without it */
  get way(): boolean { return (this.mood === 'back' && !this.struck) || this.mood === 'open'; }
  /** what the arm sweeps, whole; it is what glows red */
  sweep(): Arm { const F = this.row.floor; return { x0: this.row.roots[1] + 4, x1: this.end, y0: F - WAY.rows * this.row.bite[1] + WAY.spare, y1: F - WAY.spare }; }
  arm(): Arm | null {
    if (this.mood !== 'out' && this.mood !== 'back') return null;
    const s = this.sweep(), k = this.mood === 'out' ? Math.min(1, this.t / WAY.out) : 1 - Math.min(1, this.t / WAY.back); return { ...s, x0: s.x1 - (s.x1 - s.x0) * (this.mood === 'out' ? 1 - (1 - k) ** 2 : k) };
  }
  /** how deep the lowest rows are open (layers); all others are whole */
  depth(r: number): number { if (r >= WAY.rows) return 0; const D = this.row.deep; return this.through || this.mood === 'out' || this.way ? D : this.mood === 'shuts' || (this.mood === 'back' && this.struck) ? this.left : r === 1 ? this.nib : 0; }
  /** how far right his middle may go */
  stop(x: number, half: number): number {
    const front = this.row.x - half, root = this.rootX - 16 - half; if (this.through) return this.end - half; if (this.way) { const a = this.arm(); return a ? Math.max(front, Math.min(root, a.x0 - half)) : root; }
    return this.mood === 'shuts' && x > front ? Math.max(front, this.row.x + this.left * this.row.bite[0] - half) : front;
  }
  strikes(x: number, y: number, half: number, high: number): boolean { const a = this.mood === 'out' ? this.arm() : null; return !!a && !this.struck && x + half > a.x0 && x - half < a.x1 && y > a.y0 + 4 && y - high < a.y1 - 4; }
  hit() { this.struck = true; }
  /** what a bite would find here */
  near(x: number, y: number, facing: number): 'nibble' | 'root' | null {
    if (facing <= 0 || y < this.row.floor - 60 || this.through) return null;
    if (this.way) return this.rootX - x < WAY.reach ? 'root' : null;
    return this.mood === 'still' && this.row.x - x < WAY.reach && x < this.row.x ? 'nibble' : null;
  }
  bite(x: number, y: number, facing: number): { what: 'nibble' | 'root'; x: number; y: number } | null {
    const what = this.rest < WAY.chews ? null : this.near(x, y, facing); if (!what) return null; this.was = what; this.wasNib = this.nib; this.rest = 0;
    if (what === 'nibble') { this.nib = 1; this.nibbles++; } else this.bitten++;
    return { what, x: what === 'nibble' ? this.row.x + 11 : this.rootX, y: this.row.floor - (what === 'nibble' ? 66 : 44) };
  }
  unbite(): boolean { if (!this.was || this.rest > WAY.sure || (this.was === 'root' && !this.bitten)) return false; if (this.was === 'nibble') { this.nibbles--; this.nib = this.wasNib; } else this.bitten--; this.was = null; return true; }
  /** a life lost: the roots he is through stay so */
  life() { this.go('still'); }
  private go(m: WayMood): WayMood { this.mood = m; this.t = 0; if (m === 'still') { this.nibbles = 0; this.nib = 0; } if (m === 'shuts' || m === 'back') this.left = this.row.deep; if (m === 'out') { this.struck = false; this.arms++; } return m; }
  step(dt: number): WayEvent | null {
    this.t += dt; this.rest += dt; if (this.through) return null;
    if (this.mood === 'shuts' || (this.mood === 'back' && this.struck)) this.left = Math.max(0, this.row.deep - Math.floor(this.t / WAY.layer));
    if (this.way && this.bitten >= WAY.bites && this.rest > (this.done === WAY.roots - 1 ? WAY.sure : 0.16)) { this.done++; this.bitten = 0; this.missed = 0; if (!this.through) this.go('shuts'); return 'snaps'; }
    switch (this.mood) {
      case 'still': if ((this.nibbles >= WAY.wakes && (this.rest > WAY.sure || this.nibbles > WAY.wakes)) || this.t > WAY.alone) { this.nib = 0; return this.go('red'); } if (this.nib && this.rest > WAY.heals) { this.nib = 0; return 'heals'; } return null;
      case 'red': return this.t < this.redFor ? null : this.go('out');
      case 'out': return this.t < WAY.out + WAY.stays ? null : this.go('back');
      case 'back': return this.t < WAY.back || (this.struck && this.left > 0) ? null : this.struck ? this.go('still') : this.go('open');
      case 'open': if (this.t < this.openFor - WAY.back) return null; this.missed++; return this.go('shuts');
      case 'shuts': return this.left > 0 || this.t < 0.75 ? null : this.go('still');
    }
  }
}
