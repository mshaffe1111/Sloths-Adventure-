/**
 * dive — THE DIVE PASS's rules (ENG-46A; pieces/divePiece.ts runs and draws it, direct/lay.ts lays it): her clock, her body down the line,
 * the rock lip that covers him, the wake's lean and its ride. Plain functions, no drawing, so the stage builder and the tests read them.
 * No stage id, world number, seed or x of its own.
 */
import type { Platform } from './types.ts';
import { zoneEffect, type Zone } from './zones.ts';
import { GLIDE } from './glide.ts';

/** a box of the world (px) */
export interface WakeBox { x0: number; x1: number; top: number; bottom: number }

/** one dive as the stage lays it */
export interface DiveRow {
  /** her line: from high over the falls down to its foot (world px) */
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** the line's width (px): the mist's lane, and her body's reach across it */
  width: number;
  /** her clock (s): a dive every `period`, the first at `offset` (a `once` dive counts from when he reaches `once.at`) */
  period: number;
  offset: number;
  /** the tell (the mist parting), the dive itself, and the wake's blowing (s) */
  tell: number;
  dive: number;
  wake: WakeBox & { time: number };
  /** how far the column leans per px of its height at a full gust (px/px; 0 or none: upright) */
  lean?: number;
  /** a feather rides each wake up */
  feather?: boolean;
  /** Dot's line the first time he passes x */
  say?: { x: number; text: string };
  /** her great dive: once, when he reaches `at`; she pulls up to `spire` and is gone; whole again on a respawn until he stands above `above` */
  once?: { at: number; above: number; spire: { x: number; y: number } };
  /** the tall fall painted behind the ground (diveArt.ts 'tallfall', a back layer, not in play): its middle x, its foot, its width (px) */
  fall?: { x: number; bottom: number; w?: number };
}

/**
 * the dive's numbers: the rock lip that covers him (a solid's underside within `lip` px over his head, over at least `cover` of his
 * half width either side), his half width (px, the engine's wall half), the pull-up (s, inside the wake's first part: drawn only), her
 * the quiet spell a cycle must leave and the
 * shortest tell (s, diveFaults), and the wake's ride: the open leaf rises at GLIDE.liftMax, so a wake must blow for its height at that
 * speed and `rideSpare` more; a great dive he missed (its wake blown out with him still below its mist) comes again `again` s after it
 * has gone, while he is at its mark or past it
 */
export const DIVE = { lip: 72, cover: 10, half: 19, pull: 0.9, quietMin: 1, tellMin: 1, rideSpare: 0.8, again: 2.5 } as const;
/** Easy (STAGE-RULES §1b, softened, never removed): the tell this much longer, the wake this much wider (px, split either side) and
 *  longer, and the cycle this much longer (direct/lay.ts diveEasy) */
export const DIVE_EASY = { tell: 1.5, widen: 60, wake: 1.5, cycle: 1.5 } as const;

export type DivePhase = 'wait' | 'tell' | 'dive' | 'wake' | 'quiet' | 'gone';

/** where a dive is at game time t (`t0`: when a `once` dive was armed, NaN before): its phase and how far into it (0..1) */
export function divePhase(d: DiveRow, t: number, t0 = NaN): { phase: DivePhase; u: number; since: number } {
  let c: number;
  if (d.once) {
    if (!(t >= t0)) return { phase: 'wait', u: 0, since: 0 };
    c = t - t0;
    if (c >= d.tell + d.dive + d.wake.time) return { phase: 'gone', u: 1, since: c - d.tell - d.dive - d.wake.time };
  } else {
    if (t < d.offset) return { phase: 'quiet', u: 0, since: 0 };
    c = (t - d.offset) % d.period;
  }
  if (c < d.tell) return { phase: 'tell', u: c / d.tell, since: c };
  c -= d.tell;
  if (c < d.dive) return { phase: 'dive', u: c / d.dive, since: c };
  c -= d.dive;
  if (c < d.wake.time) return { phase: 'wake', u: c / d.wake.time, since: c };
  return { phase: 'quiet', u: 0, since: c - d.wake.time };
}

/** when the next wake of a dive on her cycle starts, at or after game time t (`tell + dive` into the first cycle that starts it then);
 *  NaN for a great dive (`once`: it waits on his mark) or a row with no cycle. Where a rider who waits for her next blow goes in: the
 *  reach check (realReach.ts) starts its rides here */
export function nextWakeStart(d: DiveRow, t: number): number {
  if (d.once || !(d.period > 0)) return NaN;
  for (let n = Math.max(0, Math.floor((t - d.offset) / d.period)); ; n++) {
    const start = d.offset + n * d.period + d.tell + d.dive;
    if (start >= t) return start;
  }
}

/** her body's middle `u` (0..1) of the way through the dive: down the line, faster as she goes (a stoop, not a glide) */
export function diveBody(d: DiveRow, u: number): { x: number; y: number } {
  const s = u * u * 0.6 + u * 0.4;
  return { x: d.from.x + (d.to.x - d.from.x) * s, y: d.from.y + (d.to.y - d.from.y) * s };
}

/** the time a wake must blow to carry an open leaf from its foot to its top (s), and the spare (diveFaults) */
export const wakeRide = (w: WakeBox) => (w.bottom - w.top) / GLIDE.liftMax + DIVE.rideSpare;

/** is a body at (px, feet y, height h) tucked under a rock lip: a solid whose underside is just over his head, across his width */
export function underLip(platforms: readonly Platform[], px: number, feet: number, h: number): boolean {
  const head = feet - h;
  return platforms.some((q) => !q.broken && q.type !== 'fragile' && q.x <= px - DIVE.cover && q.x + q.width >= px + DIVE.cover
    && q.y + q.height <= head + 2 && q.y + q.height >= head - DIVE.lip);
}

/** does her body (a round reach of half the line's width at its middle) meet his box (px, feet y, height h) */
export function bodyMeets(d: DiveRow, body: { x: number; y: number }, px: number, feet: number, h: number): boolean {
  const r = d.width / 2;
  const cx = Math.max(px - DIVE.half, Math.min(px + DIVE.half, body.x)), cy = Math.max(feet - h, Math.min(feet, body.y));
  return (body.x - cx) ** 2 + (body.y - cy) ** 2 <= r * r;
}

/** how far the column stands over at height y, for a signed gust `g` (-1..1: its strength times its way) */
export const wakeShift = (d: DiveRow, g: number, y: number) => (d.lean ?? 0) * g * (d.wake.bottom - Math.max(d.wake.top, Math.min(d.wake.bottom, y)));

/** the signed gust blowing over a wake now (-1..1), from the stage's wind zones at the column's middle */
export function wakeGust(zones: readonly Zone[] | undefined, d: DiveRow, t: number): number {
  if (!d.lean || !zones) return 0;
  const { strength, zone } = zoneEffect(zones, 'wind', (d.wake.x0 + d.wake.x1) / 2, (d.wake.top + d.wake.bottom) / 2, t);
  return zone ? zone.dir * strength : 0;
}

/** the column's box at height y, leaned by `g` */
export function wakeAt(d: DiveRow, g: number, y: number): { x0: number; x1: number } {
  const s = wakeShift(d, g, y);
  return { x0: d.wake.x0 + s, x1: d.wake.x1 + s };
}
