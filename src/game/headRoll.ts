/**
 * headRoll — THE HEAD (7-4, ENG-W7HEAD; the lead, 12-23): a great round stone head that rolls down through the temple with Pokey trotting on top of it. He leans, and A
 * BREATH LATER it goes that way: it does what his thumb said a moment ago, so he leans for the next corner while he hops for this one. It is heavy: it gathers, it rolls on
 * by itself, it thumps off a wall, it goes through anything brittle. The rule alone, plain and pure: pieces/headPiece.ts runs it on a stage, with him, and draws it;
 * direct/lay.ts Beat.heads lays it. It names no stage and no x.
 */
import type { Platform } from './types.ts';

export const HEAD = {
  /** half its height (px): it stands 124, Pokey 89 on top of it */
  r: 62,
  /** a breath: how long after his thumb it goes (s) */
  late: { normal: 0.6, easy: 0.45 },
  /** the most it rolls (px/s), how fast it gathers and turns (px/s²), and rolls out with no lean (px/s²); in the air a lean moves it this share as much (all of it: the fork is won in the fall) */
  top: { normal: 330, easy: 280 }, gain: 620, out: 90, air: 1,
  /** it falls (px/s², and the most px/s); off a wall it comes back with this share of its speed; a floor it lands on from this fast shakes (px/s) */
  g: 2100, fall: 1150, back: 0.32, thump: 300,
  /** through something brittle from this fast (px/s), and this share of its speed is left */
  smash: 110, through: 0.86,
  /** knocked off (px/s): back and up; it looks round (s), rolls home to him so fast (px/s), and from this near (px) has him up again (s); and from anywhere after so long (s) */
  off: { x: 190, y: 380 }, looks: 0.35, home: 260, near: 92, up: 0.4, most: 2.5,
  /** its shut eye opens and looks where he leans at once: heard; a blink now and then (s) */
  blink: 3.1,
} as const;

/** a beam across the hall: hop over it (low) or duck under it (high) */
export interface HeadBeam { x: number; y0: number; y1: number }
/** something brittle: a thin wall of the hall's height, or a pot */
export interface HeadCrumb { x: number; floor: number; kind: 'wall' | 'pot' }
/** a gong on a wall: it rings when it is run into */
export interface HeadGong { x: number; y: number }
export interface HeadRow { /** where it waits, asleep, for him to come down on it */ x: number; floor: number; beams?: HeadBeam[]; crumbs?: HeadCrumb[]; gongs?: HeadGong[]; /** the shaft's two walls: the view holds all of it across */ x0: number; x1: number }
export interface HeadLaid extends HeadRow { /** the top he stands on, by its platform's id */ id: number }

export type HeadEvent = { what: 'thump' | 'wall' | 'smash' | 'gong'; at: number; v: number };
/** the ball itself */
export class Ball {
  x: number; y: number; vx = 0; vy = 0; air = false;
  /** how far round it has gone (rad) */
  turn = 0;
  /** what his thumb said, and when */
  private readonly said: Array<{ t: number; lean: number }> = [];
  private t = 0;
  readonly broken: boolean[];
  constructor(readonly row: HeadRow, readonly easy: boolean, public late: number = HEAD.late[easy ? 'easy' : 'normal']) { this.x = row.x; this.y = row.floor - HEAD.r; this.broken = (row.crumbs ?? []).map(() => false); }
  get top(): number { return this.y - HEAD.r; }
  /** the lean it is doing now: his thumb's, a breath ago */
  get lean(): number { let v = 0; for (const s of this.said) if (s.t <= this.t - this.late) v = s.lean; else break; return v; }
  /** forgets what was said (he is off it) */
  hush() { this.said.length = 0; }

  /** one step; `lean`: his thumb now (-1, 0, 1), or `go`: a speed it makes for by itself */
  step(dt: number, lean: number, solids: readonly Platform[], go?: number): HeadEvent[] {
    const out: HeadEvent[] = [], most = HEAD.top[this.easy ? 'easy' : 'normal'], R = HEAD.r;
    this.t += dt;
    if (this.said.length === 0 || this.said[this.said.length - 1].lean !== lean) this.said.push({ t: this.t, lean });
    while (this.said.length > 1 && this.said[1].t <= this.t - this.late) this.said.shift();
    const l = go === undefined ? this.lean : 0, k = this.air ? HEAD.air : 1;
    if (go !== undefined) this.vx += Math.sign(go - this.vx) * Math.min(Math.abs(go - this.vx), HEAD.gain * dt);
    else if (l) this.vx = Math.max(-most, Math.min(most, this.vx + l * HEAD.gain * k * dt));
    else if (!this.air) this.vx -= Math.sign(this.vx) * Math.min(Math.abs(this.vx), HEAD.out * dt);
    // across, and what stands in its way
    const x0 = this.x;
    this.x += this.vx * dt;
    (this.row.crumbs ?? []).forEach((c, i) => {
      if (this.broken[i] || Math.abs(c.floor - (this.y + R)) > (c.kind === 'wall' ? 190 : 60) || Math.abs(c.x - this.x) > R - (c.kind === 'pot' ? 6 : 0)) return;
      if (c.kind === 'pot' || Math.abs(this.vx) >= HEAD.smash) { this.broken[i] = true; if (c.kind === 'wall') this.vx *= HEAD.through; out.push({ what: 'smash', at: i, v: Math.abs(this.vx) }); }
      else if ((c.x - x0) * this.vx > 0) { this.x = c.x - Math.sign(this.vx) * (R + 1); this.vx *= -HEAD.back; }
    });
    for (const p of solids) {
      if (p.broken || p.type !== 'solid' || p.height < 50 || p.y > this.y + R - 14 || p.y + p.height < this.y - R + 14) continue;
      // (a slab's own edge: the nearer its middle passes, the more of the round is in it)
      const dy = Math.max(p.y - this.y, 0, this.y - p.y - p.height), half = Math.sqrt(Math.max(0, R * R - dy * dy));
      const side = this.x < p.x + p.width / 2 ? -1 : 1, edge = side < 0 ? p.x - half : p.x + p.width + half;
      if ((this.x - edge) * side < 0) { const v = this.vx * -side; this.x = edge; if (v > 0) { if (v > 60) { const g = (this.row.gongs ?? []).findIndex((q) => Math.abs(q.x - this.x) < R + 40 && Math.abs(q.y - this.y) < 90); out.push(g >= 0 ? { what: 'gong', at: g, v } : { what: 'wall', at: -1, v }); } this.vx *= -HEAD.back; } }
    }
    // down
    const y0 = this.y;
    this.vy = Math.min(HEAD.fall, this.vy + HEAD.g * dt);
    this.y += this.vy * dt;
    let floor = Infinity;
    for (const p of solids) if (!p.broken && p.type === 'solid' && p.height >= 50 && this.x > p.x - 2 && this.x < p.x + p.width + 2 && p.y >= y0 + R - 6 && p.y <= this.y + R) floor = Math.min(floor, p.y);
    if (floor < Infinity) { if (this.air && this.vy > HEAD.thump) out.push({ what: 'thump', at: -1, v: this.vy }); this.y = floor - R; this.vy = 0; this.air = false; } else this.air = true;
    this.turn += (this.x - x0) / R;
    return out;
  }
}

/** what is wrong with one, in words */
export function headFaults(h: HeadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], name = `the head at x ${h.x}`, stands = (x: number, y: number, room: number) => floors.some((q) => Math.abs(q.y - y) < 1 && q.x0 <= x - room && q.x1 >= x + room);
  if (!stands(h.x, h.floor, HEAD.r)) bad.push(`${name}: no floor under all of it at y ${h.floor}`);
  if (!(h.x1 - h.x0 >= 400 && h.x1 - h.x0 <= 640)) bad.push(`${name}: its shaft is ${h.x1 - h.x0} px across: 400 to 640, or an upright phone does not show all of it`);
  for (const c of h.crumbs ?? []) if (!stands(c.x, c.floor, 10)) bad.push(`${name}: the ${c.kind} at x ${c.x} stands on nothing at y ${c.floor}`);
  for (const b of h.beams ?? []) {
    const f = floors.filter((q) => q.x0 <= b.x && q.x1 >= b.x && q.y > b.y1).map((q) => q.y).sort((p, q) => p - q)[0];
    if (f === undefined) { bad.push(`${name}: the beam at x ${b.x} is over no floor`); continue; }
    const under = f - b.y1, over = f - b.y0;
    if (under < 2 * HEAD.r + 6) bad.push(`${name}: the beam at x ${b.x} is ${under} px over its floor: the head itself does not go under it (${2 * HEAD.r + 6})`);
    // (low: he hops it, a plain jump with 25 px to spare; high: he ducks it, standing he does not go under)
    else if (!(over <= 2 * HEAD.r + 78) && !(under >= 2 * HEAD.r + 52 && under <= 2 * HEAD.r + 72)) bad.push(`${name}: the beam at x ${b.x}, ${under} to ${over} px over its floor, is neither for a hop (its top ${2 * HEAD.r + 78} at the most) nor for a duck (its foot ${2 * HEAD.r + 52} to ${2 * HEAD.r + 72})`);
  }
  return bad;
}
