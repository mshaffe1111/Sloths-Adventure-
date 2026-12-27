/**
 * THE PALM (7-9; the lead, 7:26 PM, after the first cold play: "a floor he can see may not put him back"): he has dropped through a hole on to a floor below, without the three. It is a
 * real floor, he walks about on it; its door stays shut, there is one dot over it. Under the hole he fell through an open hand lies on the floor, for him alone: he stands on it, one
 * breath, and it lifts him back up through that hole. The same rule as every piece's (hall.ts). Up there it sets him down on their side, and goes. Fell he through two floors by two holes, two
 * hands lie there, one after the other. Pure: pieces/hallPiece.ts moves him and the platforms. All x and y are the hall's own.
 */
import { colAt, HALL, left, wayAt, type HallRow, type HallRun } from './hall.ts';

export interface Palm {
  c: number; /** the floor it lies on, and the one it lifts him to */ from: number; to: number;
  /** its top (px, the hall's), its pace, how long he has stood on it, or been off it (s), how much of it is to be seen (0..1) */
  y: number; v: number; t: number; out: number;
  ph: 'lies' | 'lifts' | 'top' | 'sinks';
}
export const PALM = { pull: 520, pace: 230, sinks: 420, off: 0.25, sets: 130, /** he is kept this far from its ends as it lifts (px) */ rim: 22 } as const;
const FH = HALL.floor;

/** the open part of a column, all the way down (x): a piece of plain floor in it takes its share */
export function shaft(r: HallRow, c: number): [number, number] {
  let a = left(c), b = left(c) + HALL.piece;
  for (const q of r.part ?? []) if (q[0] === c) { if (q[2] > HALL.piece - q[3]) b = Math.min(b, left(c) + q[2]); else a = Math.max(a, left(c) + q[3]); }
  return [a, b];
}

export interface PalmIn { x: number; y: number; stands: boolean; moves: boolean; /** his pace up (below 0) or down (px/s) */ vy: number }
export class Palms {
  list: Palm[] = [];
  /** the floor he is on (theirs is HallRun.g) */
  f = 0;
  /** the floors he has come down past since he last stood, and by which column */
  private past: Array<[number, number]> = [];
  private y = 0;
  private rode = false;
  private vy = 0;
  constructor(f = 0) { this.f = f; }
  alone(s: HallRun): boolean { return this.f !== s.g; }
  /** the one that has him now, on its way up */
  get lifts(): Palm | null { return this.list.find((q) => q.ph === 'lifts') ?? null; }

  /** how far the hand has brought him sideways in this step (px) */
  dx = 0;
  /** one step. Returns how far the hand he is on has gone (px, up is negative) */
  step(r: HallRow, s: HallRun, dt: number, i: PalmIn): number {
    const was = this.y;
    this.y = i.y; this.dx = 0;
    // (a hop pressed as he came down: he has touched the floor, and is off it again in the same step)
    const at = Math.round(i.y / FH), touched = !i.stands && this.vy > 0 && i.vy < -400 && Math.abs(i.y - at * FH) < 2 && at > this.f && at > s.g && at < r.floors;
    this.vy = i.vy;
    // (they ride together, and it may have come to rest in this very step while he is in a hop)
    const rode = this.rode;
    this.rode = !!s.ride;
    if (s.ride || rode) { this.f = s.g; this.past = []; }
    if (s.ride) for (const q of this.list) q.ph = 'sinks';
    let by = 0;
    if (s.ride) this.past = [];
    else if (touched && !this.lifts) { this.lay(at); this.f = at; this.past = []; }
    else if (!i.stands) {
      for (let g = Math.max(0, this.f); g < r.floors; g++) if (was <= g * FH + 8 && i.y > g * FH + 8) this.past.push([g, this.hole(r, s, g, i.x)]);
    } else if (!this.lifts) {
      const g = Math.round(i.y / FH);
      if (Math.abs(i.y - g * FH) < 8 && g < r.floors) {
        if (g > this.f && g > s.g) this.lay(g);
        this.f = g; this.past = [];
      }
    }
    for (const q of this.list) {
      const [a, b] = shaft(r, q.c), on = i.stands && i.x > a - 10 && i.x < b + 10 && Math.abs(i.y - q.y) < 8;
      q.out += ((q.ph === 'sinks' ? 0 : 1) - q.out) * Math.min(1, dt * 7);
      if (q.ph === 'lies') {
        q.t = on && !i.moves ? q.t + dt : 0;
        if (this.f === s.g) { q.ph = 'sinks'; q.t = 0; } else if (q.t > HALL.breath) { q.ph = 'lifts'; q.v = 0; q.t = 0; }
      } else if (q.ph === 'lifts' && i.stands && !on && Math.abs(i.y - q.to * FH) < 4) {
        // (a hand short of the top he has stepped over on to the ledge himself)
        q.ph = 'sinks'; q.t = 0; this.f = q.to; this.past = [];
      } else if (q.ph === 'lifts') {
        const y0 = q.y;
        q.v = Math.min(PALM.pace, q.v + PALM.pull * dt); q.y = Math.max(q.to * FH, q.y - q.v * dt);
        by = q.y - y0;
        if (q.y <= q.to * FH) { q.ph = 'top'; q.t = 0; this.f = q.to; this.past = []; }
      } else if (q.ph === 'top') {
        q.t = i.stands && !on ? q.t + dt : 0;
        // (he stands there still: over to the side the three are on)
        if (on && !i.moves && q.to === s.g) this.dx = Math.sign(s.three.reduce((m, z) => m + z.x, 0) / 3 - (a + b) / 2) * PALM.sets * dt;
        if (q.t > PALM.off) q.ph = 'sinks';
      } else q.y = Math.min(q.from * FH, q.y + PALM.sinks * dt);
    }
    if (this.list.some((q) => q.ph === 'sinks')) this.list = this.list.filter((q) => q.ph !== 'sinks' || q.y < q.from * FH || q.out > 0.05);
    this.y += by;
    return by;
  }
  /** he has come down on floor g: a hand under every hole he came through; two floors by the same hole are one way up */
  private lay(g: number) {
    let from = g, last = null as Palm | null;
    for (const [to, c] of [...this.past].reverse()) {
      if (last?.c === c) { last.to = to; from = to; continue; }
      this.list = this.list.filter((q) => q.c !== c);
      this.list.push((last = { c, from, to, y: from * FH, v: 0, t: 0, out: 0, ph: 'lies' }));
      from = to;
    }
  }
  /** the column of the hole at x in floor g (his foot may be over a ledge beside it) */
  private hole(r: HallRow, s: HallRun, g: number, x: number): number {
    const at = { ...s, g };
    for (const d of [0, -14, 14, -28, 28]) { const c = colAt(r, x + d); if (c >= 0 && wayAt(r, at, x + d) === null) return c; }
    return Math.max(0, colAt(r, x));
  }
  /** the ends he is kept between as it lifts him (x), or null */
  ends(r: HallRow): [number, number] | null { const q = this.lifts; if (!q) return null; const [a, b] = shaft(r, q.c); return [a + PALM.rim, b - PALM.rim]; }
}
