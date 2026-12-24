/**
 * STAY IN THE SUN (ENG-W5T; 8-1, Super Mario Bros. 3's airships): the last patch of sun slides through the branches by itself; the great leaves lie open while its light is on them and fold behind it.
 * Pure; run by pieces/sunPiece.ts, laid by direct/lay.ts Beat.sun. The question the toy asks: is there anything to do but walk along with it? So both edges are worth being at:
 *   IN FRONT   a leaf that opens tosses up the petal it slept on: there for a second, for whoever is there. And it THROWS whoever comes down on it just then: he leaps into the dark, and it opens under him
 *   BEHIND     a leaf that is folding is a SPRINGBOARD: whoever leaps off it in that moment goes far, and high; who does not goes down with it
 * Where the sun climbs a storey (STOREY) his own two jumps are too low, and only an edge takes him up: the front, if he dares, or the back, if he waits.
 */
export const SUN = {
  /** half as wide as the patch is, and half as high (px); how fast it goes unless its road says otherwise (px/s) */
  r: 175, tall: 260, v: 175,
  /** a leaf trembles so long after the light has left it, and holds him still (s) */
  droop: 0.55,
  /** it waits for whoever is coming down on it, no longer than this, and holds him so long from then (s) */
  waits: 0.9, under: 0.45,
  /** just opened: so long (s), and how high it throws (px/s). Who comes by its bud so little too early is caught all the same (px under it) */
  fresh: 0.42, throws: 880, early: 60,
  /** the petal it tosses up as it opens: how fast (px/s), what draws it down (px/s2), how long it is there (s), how near he takes it (px) */
  petal: { up: 470, g: 760, for: 1.3, near: 52 },
  /** the leap off a folding one: up, and on (px/s) */
  leap: { up: 900, on: 320 },
  /** a leaf is so wide unless it says otherwise, and so thick (px) */
  wide: 112, thick: 16,
} as const;
/** its road: to here (its middle), at this speed (unset: SUN.v), this big (a share of SUN.r); `rests`: it stands so long before it goes on (s) */
/** a storey (px): over his two jumps (185), under a throw or a leap and one jump more (280) */
export const STOREY = 235;
export interface SunLeg { x: number; y: number; v?: number; big?: number; rests?: number }
export interface LeafRow { /** its middle, its top */ x: number; y: number; w?: number }
export interface SunRow { road: readonly SunLeg[]; leaves: readonly LeafRow[]; /** he falls this far under the light, and is back at the last flag */ deep?: number;
  /** where he and the sun begin again: a place to stand, and how far along its road the sun is (px) */ flags: ReadonlyArray<{ x: number; y: number; s: number }> }

export type LeafIs = 'bud' | 'open' | 'folds';
export interface Leaf { row: LeafRow; is: LeafIs; /** so long (s) */ t: number; /** folding, it has waited so long for him (s) */ waited?: number }
export interface SunAt { x: number; y: number; big: number }

/** the road's length, and where the sun is `s` along it */
export const roadLong = (road: readonly SunLeg[]): number => road.slice(1).reduce((n, q, i) => n + Math.hypot(q.x - road[i].x, q.y - road[i].y), 0);
export function sunAt(road: readonly SunLeg[], s: number): SunAt & { leg: number } {
  let left = Math.max(0, s);
  for (let i = 1; i < road.length; i++) {
    const a = road[i - 1], b = road[i], d = Math.hypot(b.x - a.x, b.y - a.y), k = d ? Math.min(1, left / d) : 1;
    if (left <= d || i === road.length - 1) return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, big: (a.big ?? 1) + ((b.big ?? 1) - (a.big ?? 1)) * k, leg: i };
    left -= d;
  }
  return { x: road[0].x, y: road[0].y, big: road[0].big ?? 1, leg: 0 };
}
export class Sun {
  s = 0;
  /** it has set off: his thumb did it */
  on = false;
  at: SunAt;
  readonly long: number;
  readonly leaves: Leaf[];
  constructor(readonly row: SunRow) {
    this.long = roadLong(row.road);
    this.leaves = row.leaves.map((l) => ({ row: l, is: 'bud', t: 9 }));
    this.at = sunAt(row.road, 0);
    this.settle();
  }
  get r(): number { return SUN.r * this.at.big; }
  get done(): boolean { return this.s >= this.long; }
  lights(x: number, y: number): boolean { return ((x - this.at.x) / this.r) ** 2 + ((y - this.at.y) / (SUN.tall * this.at.big)) ** 2 < 1; }
  /** everything as the light has it here, at once (the start, and a flag) */
  private settle(): void { for (const l of this.leaves) { l.is = this.lights(l.row.x, l.row.y) ? 'open' : 'bud'; l.t = 9; } }
  again(s: number): void { this.s = s; this.on = false; this.at = sunAt(this.row.road, s); this.settle(); }
  /** one step; the leaves that opened in it, and those that shut */
  step(dt: number, thumb: boolean, /** he is over this one, on his way down to it */ over = -1): { opened: number[]; shut: number[] } {
    if (thumb) this.on = true;
    const opened: number[] = [], shut: number[] = [];
    if (this.on && !this.done) { const leg = sunAt(this.row.road, this.s).leg; this.s = Math.min(this.long, this.s + (this.row.road[leg]?.v ?? SUN.v) * dt); this.at = sunAt(this.row.road, this.s); }
    this.leaves.forEach((l, i) => {
      l.t += dt;
      const lit = this.lights(l.row.x, l.row.y);
      if (l.is === 'bud' && lit) { l.is = 'open'; l.t = 0; opened.push(i); }
      else if (l.is === 'open' && !lit) { l.is = 'folds'; l.t = 0; l.waited = 0; }
      else if (l.is === 'folds') { if (lit) { l.is = 'open'; l.t = 9; } else if (i === over && l.t > SUN.droop - SUN.under && (l.waited ?? 0) < SUN.waits) { l.waited = (l.waited ?? 0) + dt; l.t = SUN.droop - SUN.under; } else if (l.t >= SUN.droop) { l.is = 'bud'; l.t = 0; shut.push(i); } }
    });
    return { opened, shut };
  }
  /** is it a floor now */
  holds(i: number): boolean { return this.leaves[i].is !== 'bud'; }
}
export function sunFaults(r: SunRow): string[] {
  const out: string[] = [];
  if (r.road.length < 2) out.push('the sun has no road');
  if (!r.flags.length) out.push('the sun has no flag to begin at');
  for (const f of r.flags) if (f.s < 0 || f.s > roadLong(r.road)) out.push(`a flag at ${f.s} along a road of ${Math.round(roadLong(r.road))}`);
  return out;
}
