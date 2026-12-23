/**
 * headRoll — THE HEAD (7-4, ENG-W7HEAD; the rule is DIRECT-52's, ruled by the lead 12-23): a great round stone head rolls down through the temple, floor by floor, with Pokey
 * trotting on top. IT KEEPS HIS LEAN FOR THE NEXT FLOOR: its eyes go there at once, and it takes the new way as it lands. It never goes before its breath is out: who leans
 * at the last moment lands, and waits. At a floor's closed end it bumps, waits one breath, and turns by itself. It sleeps until he leans the first time. The rule alone, plain
 * and pure: pieces/headPiece.ts runs it on a stage, with him, and draws it; direct/lay.ts Beat.heads lays it. It names no stage and no x.
 */
export const HEAD = {
  /** half its height (px): it stands 128, Pokey 89 on top of it */
  r: 64,
  /** its breath (s) */
  breath: { normal: 2, easy: 2.5 },
  /** it rolls so fast (px/s; a row may say otherwise, within `rolls`), gathers so (px/s²); falls so (px/s², at the most px/s), as he does; in the fall it comes over the middle of where it lands, so quickly (1/s) */
  roll: 150, rolls: [120, 190], gain: 260, g: 2500, fall: 950, over: 9,
  /** from where it lands to the open end, where it drops, and to the closed one, where it bumps (px); a floor's lamps hang along the open way; the next floor's landing is this far past the drop */
  open: 290, shut: 180, past: 58,
  /** a bar: it touches him who is under this high over its top (px) while it is this near its middle (px) */
  bar: { feet: 26, near: 22 },
  /** a bar has him off: up and back (px/s); it waits for him, and has him up again after so long, in so long (s) */
  off: { x: 150, y: 330 }, sits: 0.9, up: 0.4,
  /** the first floor's stopper (px): higher than he hops from anywhere near it; the head pushes it out as it rolls */
  plug: { wide: 30, high: 420 },
  /** asleep it is easy to land on: whoever comes down near it (px across, from over its top) is brought over its middle, no faster than this (px/s) */
  draw: { near: 210, most: 460 },
  /** a floor and the next one (px): it, him, and a whole hop */
  floors: 340, slab: 26, blink: 3.1,
} as const;

export interface HeadFloor { /** where it lands */ x: number; y: number; /** which end is open */ way: 1 | -1; /** a bar over the open way, this far along it (px): it goes under, he hops it */ bar?: number }
/** `path`: the floors in their order; `end`: the last one, where it stops. On the first it lies asleep */
export interface HeadRow { path: HeadFloor[]; end: { x: number; y: number }; /** a stopper in the first floor's open end, till the head pushes it out: whoever hops past the head asleep has not lost his ride */ shut?: true; /** how fast it rolls (px/s; unset HEAD.roll) */ roll?: number }
export interface HeadLaid extends HeadRow { /** the top he stands on, by its platform's id */ id: number; /** the stopper's */ plug?: number }
export type HeadEvent = 'lean' | 'wakes' | 'waits' | 'goes' | 'drop' | 'land' | 'bump' | 'turns' | 'end';

export class Ball {
  x: number; y: number; vx = 0; vy = 0; air = false;
  /** the floor it is on, or falls from; the last one is path.length */
  k = 0;
  /** the way it goes; where its eyes are; it is asleep */
  dir: 1 | -1; look: 1 | -1 | 0 = 0; asleep = true;
  /** the lean it keeps for the next floor, and when he said it */
  kept: { way: 1 | -1; at: number } | null = null;
  /** it waits so long yet (s): its breath, or after a bump */
  stun = 0; bumped = false;
  /** how far round it has gone (rad) */
  turn = 0; t = 0; ended = false;
  private leant = 0;
  constructor(readonly row: HeadRow, readonly easy: boolean) { this.x = row.path[0].x; this.y = row.path[0].y - HEAD.r; this.dir = row.path[0].way; }
  get breath(): number { return HEAD.breath[this.easy ? 'easy' : 'normal']; }
  get roll(): number { return this.row.roll ?? HEAD.roll; }
  get top(): number { return this.y - HEAD.r; }
  floor(k = this.k): { x: number; y: number; way?: 1 | -1; bar?: number } { return this.row.path[k] ?? this.row.end; }
  /** how much of its breath is out, for the light that creeps round it (0 to 1), or -1 */
  get out(): number { return this.kept ? Math.min(1, (this.t - this.kept.at) / this.breath) : this.stun > 0 && !this.bumped ? 1 - this.stun / this.breath : -1; }

  /** one step; `lean`: his thumb now (-1, 0, 1); `held`: he is off it, and it waits */
  step(dt: number, lean: number, held = false): HeadEvent[] {
    const out: HeadEvent[] = [], x0 = this.x;
    this.t += dt;
    // (a new way is a new word to it; the one it looks already is none)
    if (lean && lean !== this.leant && lean !== this.look) {
      this.look = lean > 0 ? 1 : -1; out.push('lean');
      if (this.asleep) { this.asleep = false; this.dir = this.look; this.stun = this.breath; out.push('wakes'); } else this.kept = { way: this.look, at: this.t };
    }
    this.leant = lean;
    if (this.asleep || this.ended) { this.vx = 0; return out; }
    if (this.air) this.falls(dt, out);
    else if (this.stun > 0) {
      this.vx = 0; if (!held) this.stun -= dt;
      if (this.stun <= 0) { this.stun = 0; if (this.bumped) { this.bumped = false; this.dir = -this.dir as 1 | -1; if (!this.kept) this.look = this.dir; out.push('turns'); } else out.push('goes'); }
    } else {
      const f = this.row.path[this.k], want = held ? 0 : this.dir * this.roll;
      this.vx += Math.sign(want - this.vx) * Math.min(Math.abs(want - this.vx), (held ? 4 : 1) * HEAD.gain * dt); this.x += this.vx * dt;
      const a = (this.x - f.x) * f.way;
      if (a < -HEAD.shut && this.vx * f.way < 0) { this.x = f.x - f.way * HEAD.shut; this.vx = 0; this.bumped = true; this.stun = this.breath; out.push('bump'); }
      else if (a > HEAD.open) { this.air = true; this.vy = 0; out.push('drop'); }
    }
    this.turn += (this.x - x0) / HEAD.r;
    return out;
  }
  private falls(dt: number, out: HeadEvent[]) {
    const n = this.floor(this.k + 1);
    this.vy = Math.min(HEAD.fall, this.vy + HEAD.g * dt); this.y += this.vy * dt; this.x += (n.x - this.x) * Math.min(1, dt * HEAD.over);
    if (this.y < n.y - HEAD.r) return;
    this.k++; this.y = n.y - HEAD.r; this.air = false; this.vy = 0; this.vx = 0; out.push('land');
    if (this.k >= this.row.path.length) { this.ended = true; out.push('end'); return; }
    if (this.kept) { this.dir = this.kept.way; this.stun = Math.max(0, this.breath - (this.t - this.kept.at)); this.kept = null; if (this.stun > 0) out.push('waits'); }
  }
}

/** what is wrong with one, in words */
export function headFaults(h: HeadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], on = (x: number, y: number) => floors.some((q) => Math.abs(q.y - y) < 1 && q.x0 <= x && q.x1 >= x);
  h.path.forEach((f, k) => {
    const name = `the head's floor ${k + 1} at x ${f.x}`, n = h.path[k + 1] ?? h.end;
    for (let d = -HEAD.shut - 40; d <= HEAD.open - 10; d += 10) if (!on(f.x + f.way * d, f.y)) { bad.push(`${name}: no floor under it at x ${f.x + f.way * d}: from ${HEAD.shut + 40} px on its closed side to ${HEAD.open - 10} on its open one`); break; }
    if (on(f.x + f.way * (HEAD.open + HEAD.past), f.y)) bad.push(`${name}: its open end is not open at x ${f.x + f.way * (HEAD.open + HEAD.past)}`);
    if (Math.abs(n.x - (f.x + f.way * (HEAD.open + HEAD.past))) > 30) bad.push(`${name}: it drops at x ${f.x + f.way * HEAD.open} and the next landing is at ${n.x}: ${HEAD.past} px on, within 30`);
    if (n.y - f.y < HEAD.floors) bad.push(`${name}: the next floor is ${n.y - f.y} px down: ${HEAD.floors} or more, for it, him, and a hop`);
    if (f.bar !== undefined && !(f.bar >= 120 && f.bar <= HEAD.open - 60)) bad.push(`${name}: its bar hangs ${f.bar} px along: 120 to ${HEAD.open - 60}, time to see it and to land`);
  });
  if (h.roll !== undefined && !(h.roll >= HEAD.rolls[0] && h.roll <= HEAD.rolls[1])) bad.push(`the head rolls ${h.roll} px/s: ${HEAD.rolls[0]} to ${HEAD.rolls[1]}`);
  if (!on(h.end.x, h.end.y)) bad.push(`the head's end at x ${h.end.x}: no floor at y ${h.end.y}`);
  return bad;
}
