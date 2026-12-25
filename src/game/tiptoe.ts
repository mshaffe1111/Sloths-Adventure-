/**
 * tiptoe — GRANDMOTHER'S FOOTSTEPS WITH A LITTLE ONE ON HIS BACK (a trial for 8-8, alone in gray; ENG-W6LIGHTS, 12-24). The smallest of the seven lies asleep, not in her nest. He walks into her and has her on
 * his back, and carries her past the ones he has put to bed. Running by a door he is heard: an ear goes up; he stops, and it sinks. Heard too long, one eye opens; he stands, and it shuts. Moving still, and she
 * sits up and looks at him: he freezes, they hold their breath, and she lies down again. That is all that can happen: an opened eye is a joke and never a threat (World 8's law), and nothing begins again.
 * No new button and no new move: go, and stop.
 * Pure: px, seconds, no canvas, no stage. pieces/tiptoePiece.ts runs it.
 */
export type By2 = Readonly<Record<'normal' | 'easy', number>>;
export const TIP = {
  /** she hears him so far to each side of her door (px); on the move from this speed (px/s) */
  hears: 300, moves: 45,
  /** so long on the move right by her, and an eye opens (s); at the edge of her hearing it takes so many times as long; coming down from a hop is so much of it at once */
  ear: { normal: 0.38, easy: 0.58 } as By2, far: 1.7, thud: 0.45,
  /** he stands: her ear is down again from all the way up in so long (s) */
  sinks: { normal: 0.95, easy: 0.75 } as By2,
  /** the eye is open so long (s); so long he may still take to stop */
  eye: 1.15, grace: { normal: 0.35, easy: 0.6 } as By2,
  /** she sits up, looks, and lies down again: so long (s); he is held so long of it */
  sits: 2.3, held: 1.75,
  /** and then she sleeps like a stone, so long (s): he can go on */
  sound: 0.9,
  /** he has her as he comes so near (px); the nest has her so near */
  near: 34, nest: 40,
} as const;
export interface TipDoor { x: number; /** who sleeps there */ kind: 'tayra' | 'ocelot' | 'harpy' }
/** one bough: where it begins and ends, its height; the doors along it; where the little one lies; her nest */
export interface TipRow { x0: number; x1: number; y: number; doors: readonly TipDoor[]; babe: number; nest: number }
export interface TipHim { x: number; y: number; vx: number; vy: number; grounded: boolean }
export type TipEvent = { what: 'has' | 'eye' | 'shut' | 'up' | 'down' | 'home'; who?: number };
export interface Sleeper { /** how far up its ear is, 0 to 1 */ ear: number; /** its eye is open, since (s), or -1 */ eye: number; /** it sits up, since (s), or -1 */ up: number; /** how often it has: 0 it stares, 1 its eyes fall shut as it sits, 2 it puts a finger to its lips itself */ times: number; /** sleeps like a stone, so long yet (s) */ sound: number }

export class Tiptoe {
  readonly sleepers: Sleeper[]; readonly set: 'normal' | 'easy';
  /** the little one: where she lies, on his back, or in her nest; since then (s) */
  babe: 'lies' | 'back' | 'nest' = 'lies'; since = 0;
  /** he is seen: he stands, and they hold their breath, so long yet (s) */
  held = 0; private air = false; t = 0;
  constructor(readonly row: TipRow, easy = false) { this.set = easy ? 'easy' : 'normal'; this.sleepers = row.doors.map(() => ({ ear: 0, eye: -1, up: -1, times: 0, sound: 0 })); }
  /** how loud a step of his is to this one: 1 right by its door, less further off, 0 out of its hearing */
  loud(i: number, x: number): number { const d = Math.abs(x - this.row.doors[i].x); return d >= TIP.hears ? 0 : 1 / (1 + (TIP.far - 1) * d / TIP.hears); }
  step(dt: number, him: TipHim): TipEvent[] {
    const out: TipEvent[] = [], r = this.row, S = this.set; this.t += dt; this.since += dt; this.held = Math.max(0, this.held - dt);
    if (this.babe === 'lies' && him.grounded && Math.abs(him.x - r.babe) < TIP.near) { this.babe = 'back'; this.since = 0; out.push({ what: 'has' }); }
    if (this.babe === 'back' && Math.abs(him.x - r.nest) < TIP.nest && !this.held) { this.babe = 'nest'; this.since = 0; out.push({ what: 'home' }); }
    const thud = this.air && him.grounded, moving = !this.held && him.grounded && Math.abs(him.vx) > TIP.moves; this.air = !him.grounded;
    this.sleepers.forEach((s, i) => {
      const loud = this.babe === 'back' ? this.loud(i, him.x) : 0; s.sound = Math.max(0, s.sound - dt);
      if (s.up >= 0) { if ((s.up += dt) >= TIP.sits) { s.up = -1; s.ear = 0; s.sound = TIP.sound; out.push({ what: 'down', who: i }); } return; }
      if (s.eye >= 0) {
        s.eye += dt;
        if (loud && moving && s.eye > TIP.grace[S]) { s.eye = -1; s.up = 0; this.held = TIP.held; out.push({ what: 'up', who: i }); s.times++; return; }
        if (s.eye > TIP.eye) { s.eye = -1; s.ear = 0.3; out.push({ what: 'shut', who: i }); }
        return;
      }
      if (s.sound > 0) return;
      if (loud && (moving || thud)) s.ear += loud * ((moving ? dt / TIP.ear[S] : 0) + (thud ? TIP.thud : 0)); else if (him.grounded || !loud) s.ear = Math.max(0, s.ear - dt / TIP.sinks[S]);
      if (s.ear >= 1) { s.ear = 1; s.eye = 0; out.push({ what: 'eye', who: i }); }
    });
    return out;
  }
}
export function tipFaults(r: TipRow): string[] {
  const bad: string[] = [], at = `tiptoe at x ${r.x0}`, on = (x: number) => x > r.x0 + 20 && x < r.x1 - 20;
  if (![r.babe, r.nest, ...r.doors.map((d) => d.x)].every(on)) bad.push(`${at}: the little one, the nest or a door is off the bough`);
  if (r.doors.some((d) => Math.abs(d.x - r.nest) < 90 || Math.abs(d.x - r.babe) < 90)) bad.push(`${at}: a door right by the little one or the nest: he would be heard before he has her, or with her home`);
  return bad;
}
