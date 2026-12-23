/**
 * fistVine — A VINE ROLLED UP IN A STONE FIST (ENG-W6LEAF; 7-2, DIRECT-72/OUTSIDE.md). High up a stone fist with a face holds a brown vine, rolled tight.
 * Its toe is on his sill. He treads on the toe: its eyes open at once, it takes World 7's ONE BREATH (faceStone.ts breathNow), and it lets go: the vine
 * comes down where he has hopped to. Once down it is a green vine like every other, and stays. Pure: no canvas, no engine. Run by
 * pieces/fistVinePiece.ts, drawn by fistVineArt.ts.
 *
 *   rolled  its eyes are lines, the vine is not there to take (Vine.off). Trodden on, it hears him: `breath`, the same step
 *   breath  eyes open; its four knuckles light one after another, the last as the breath ends. Trodden on again it blinks once; the breath never starts over
 *   fall    the hand is open and the vine falls: he may take it from the step its end is down (FIST.fall s)
 *   down    it stays, for ever. A put-back rolls it up again (the toe with it): the way is whole, and is asked again
 *
 * A row with a `drop` is SLOW TO WAKE and lets go of it all at once: the same breath, sleepy eyes, then the vine runs out `drop` px past its length and
 * springs back. He may take it on the same step as any other: the joke costs him nothing.
 */
import { FACE } from './faceStone.ts';

export const FIST = {
  /** the toe on his sill: how wide it is to tread on (px), and how far it stands out of the floor (art only: the floor is the floor) */
  toe: 60, toeUp: 12,
  /** let go, its end is down this long after (s) */
  fall: 0.3,
  /** a `drop`'s end hangs at its lowest this long (s), and is back this long after that */
  low: 0.12, back: 0.55,
  /** brown to green, from when it is down (s) */
  greens: 0.9,
  /** the fist's own size (px), its middle this far over the vine's top, and the longest arm it is held out on */
  w: 96, h: 84, over: 26, arm: 150,
  /** a floor's top may lie this far off the vine's top for the arm to come out of its end */
  level: 70,
  /** this near its toe (px), the fist is kept in his view */
  near: 200,
} as const;

/** ONE ROW: this toe, that vine */
export interface FistVineRow {
  /** the toe's middle and the floor it is on */
  toe: { x: number; floor: number };
  /** the vine once it is down: its line, its top (the fist holds it there) and its end */
  vine: { x: number; top: number; bottom: number };
  /** the stone the fist is held out from: that floor's end is this far from the vine (px, right of it; under 0: left) */
  arm: number;
  /** slow to wake: it lets go of it all at once, and it runs out this far past its length before it is back (px) */
  drop?: number;
}
/** a row as the stage holds it */
export interface FistVineLaid extends FistVineRow { vineId: number }

export type FistPhase = 'rolled' | 'breath' | 'fall' | 'down';
export interface FistRun { phase: FistPhase; /** seconds in this phase */ t: number; /** the breath this ask is taking (s) */ breath: number; /** he stood on the toe last step */ on: boolean; /** seconds left of a blink */ blink: number }
export const newFistRun = (): FistRun => ({ phase: 'rolled', t: 0, breath: 0, on: false, blink: 0 });
export type FistEvent = 'heard' | 'blink' | 'opens' | 'down' | null;

/** is he on the toe: on that floor, his middle over it */
export const onToe = (l: Pick<FistVineRow, 'toe'>, x: number, y: number, grounded: boolean): boolean => grounded && Math.abs(y - l.toe.floor) < 2 && Math.abs(x - l.toe.x) <= FIST.toe / 2 + 6;

/** one fixed step. `on`: he stands on the toe now. `breathS`: the breath's length now (breathNow) */
export function stepFist(r: FistRun, dt: number, on: boolean, breathS: number): FistEvent {
  const trod = on && !r.on, eps = dt * 0.01;
  r.on = on;
  r.blink = Math.max(0, r.blink - dt);
  r.t += dt;
  if (r.phase === 'rolled') { if (!trod) return null; r.phase = 'breath'; r.t = 0; r.breath = breathS; return 'heard'; }
  if (r.phase === 'breath' && r.t >= r.breath - eps) { r.phase = 'fall'; r.t = 0; return 'opens'; }
  if (r.phase === 'fall' && r.t >= FIST.fall - eps) { r.phase = 'down'; r.t = 0; return 'down'; }
  if (trod) { r.blink = FACE.blink; return 'blink'; }
  return null;
}

const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** how much of the vine is out of the fist, `t` s after it let go (px): it falls as a thing falls; a `drop` runs on past its length and springs back */
export function hangs(l: Pick<FistVineRow, 'vine' | 'drop'>, t: number): number {
  const len = l.vine.bottom - l.vine.top, all = len + (l.drop ?? 0), end = FIST.fall * Math.sqrt(all / len);
  if (t <= 0) return 0;
  if (t < end) return Math.min(all, len * (t / FIST.fall) ** 2);
  const s = t - end;
  // (a small bounce as it comes to its length, dying away)
  if (!l.drop) return len + 9 * Math.exp(-5 * s) * Math.sin(16 * s);
  const u = s - FIST.low;
  return u < FIST.back ? all - l.drop * ease(u / FIST.back) : len - 14 * Math.exp(-5 * (u - FIST.back)) * Math.sin(16 * (u - FIST.back));
}
/** seconds since it let go (none: it has not) */
export const loose = (r: FistRun): number => (r.phase === 'fall' ? r.t : r.phase === 'down' ? FIST.fall + r.t : 0);

/** how the fist looks now: its eyes (0 shut, a line; 1 wide), how many of its four knuckles are lit (0..4), its hand open, how green the vine is (0..1),
 *  how much it starts at hearing him (0..1) */
export interface FistLook { open: number; lit: number; hand: boolean; green: number; start: number }
export function fistLook(l: Pick<FistVineRow, 'drop'>, r: FistRun): FistLook {
  const o: FistLook = { open: 0, lit: 0, hand: r.phase === 'fall' || r.phase === 'down', green: r.phase === 'down' ? ease(r.t / FIST.greens) : 0, start: 0 };
  if (r.phase === 'rolled') return o;
  if (r.phase === 'breath') {
    o.lit = Math.min(4, Math.floor((r.t / r.breath) * 4 + 1e-6));
    o.start = Math.max(0, 1 - r.t / FACE.start);
    // (slow to wake: half open, dropping off again once in the middle of it)
    o.open = l.drop ? (r.t > r.breath * 0.45 && r.t < r.breath * 0.7 ? 0 : 0.5) : 1;
  } else { const t = loose(r); o.lit = 4; o.start = l.drop ? Math.max(0, 1 - t / 1.2) : 0; o.open = t < 1.6 ? 1 : t < 2.2 ? 0.5 : 0; if (t > 2.2) o.lit = 0; }
  if (r.blink > 0) o.open = 0;
  return o;
}

/** what is wrong with a row, in words (none: it may be laid) */
export function fistFaults(l: FistVineRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, height: number): string[] {
  const out: string[] = [], at = `the fist's vine at x ${l.vine.x}`, half = FIST.toe / 2, v = l.vine;
  if (!floors.some((q) => Math.abs(q.y - l.toe.floor) < 1 && l.toe.x - half >= q.x0 - 1 && l.toe.x + half <= q.x1 + 1)) out.push(`${at}: no floor laid at y ${l.toe.floor} under the whole of its toe at x ${l.toe.x}`);
  if (!(v.bottom - v.top >= 100)) out.push(`${at}: ${v.bottom - v.top} px long, too short to be a way up`);
  if (v.top - FIST.over - FIST.h < 0) out.push(`${at}: its fist is over the world's top`);
  if (v.bottom + (l.drop ?? 0) > height) out.push(`${at}: its end runs out of the world's foot`);
  if (Math.abs(v.x - l.toe.x) < half + 54) out.push(`${at}: it comes down on its own toe: he must hop to it`);
  const end = v.x + l.arm;
  if (Math.abs(l.arm) > FIST.arm || Math.abs(l.arm) < 24) out.push(`${at}: an arm ${l.arm} px long`);
  else if (!floors.some((q) => Math.abs(q.y - v.top) <= FIST.level && Math.abs((l.arm > 0 ? q.x0 : q.x1) - end) < 1)) out.push(`${at}: no floor near y ${v.top} ends at x ${end}: its fist comes out of nothing`);
  // (he has to be able to take it from a floor: its end over that floor by less than a hop, and within one)
  if (!floors.some((q) => q.y >= v.bottom - 5 && q.y - v.bottom <= 90 && Math.max(q.x0 - v.x, v.x - q.x1, 0) <= 90)) out.push(`${at}: no floor under its end (y ${v.bottom}) to take it from`);
  return out;
}
