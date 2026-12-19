/**
 * A MISS LANDS ON THE RING BELOW (4-9's piece 2, ENG-49B; spire/ringCatch.ts): the turning spire laid so that every ledge edge of a ring
 * is over the ring under it, far enough out that a full-speed run-off comes down on it. `?fixture=spireCatch` / `window.__play('4-97')`,
 * DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config.
 *
 * Ring 0 is the foot's walk all the way round, and so is ring 1. Ring 2 is two ledges with a hop between them, each lip at least CATCH
 * px in from where ring 1 would have to stop (the furthest a run-off carries him down one ring is 140, measured). The plant lays ring 1
 * as its catch pieces only (each under one of ring 2's hops) and leaves one out.
 * The last turn is the foot alone, with the exit, and ring 2 stops a turn before ring 1: every way to the exit drops off ring 2 onto ring 1
 * and off ring 1 onto the foot (each bot falls off on purpose and lands). He starts on ring 2's last ledge. Read by spire.test.ts (ringCatchFaults, both settings; and the plant: one ring 1 ledge taken out).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { circ, joinLedges, unroll, type RingLedge, type SpireSpec } from '../spire/spire.ts';
import { LEDGE_FACE } from '../spire/spireArt.ts';

export const SPIRE_CATCH_TOY = '4-97';
/** the toy's spire (as 4-96's) and its rings: ring 2's ledges and hops, and how far ring 1 reaches past a hop's two lips (px) */
export const CATCH_ROW = { r: 160, ringH: 270, foot: 1200, turns: 8, x0: 200, depth: 35, height: 1400, ledges: 2, ledge: 400, catch: 175 } as const;

/** the toy's spire (spire.ts) */
export function spireCatchSpec(): SpireSpec {
  const T = CATCH_ROW;
  return { r: T.r, ringH: T.ringH, ringY: T.foot, x0: T.x0, turns: T.turns, depth: T.depth, top: -4000, foot: T.foot + LEDGE_FACE.h };
}

/** the toy's rings in turn space. Ring 1 runs all the way round; the plant (`without`, by index) lays it instead as its catch pieces, one
 *  under each of ring 2's hops (from CATCH before its left lip to CATCH past its right lip), with those pieces left out */
export function spireCatchRings(without: readonly number[] = []): RingLedge[] {
  const T = CATCH_ROW, c = circ(spireCatchSpec()), step = c / T.ledges, y1 = T.foot - T.ringH;
  const ring2 = Array.from({ length: T.ledges }, (_, i): RingLedge => ({ a0: i * step, a1: i * step + T.ledge, y: T.foot - 2 * T.ringH }));
  const ring1 = !without.length ? [{ a0: 0, a1: c, y: y1 }]
    : Array.from({ length: T.ledges }, (_, i): RingLedge => ({ a0: i * step + T.ledge - T.catch, a1: (i + 1) * step + T.catch, y: y1 })).filter((_, i) => !without.includes(i));
  return [{ a0: 0, a1: c, y: T.foot }, ...ring1, ...ring2];
}

export function spireCatchLayout(_setting: Setting, without: readonly number[] = []): DirectLayout {
  const T = CATCH_ROW, s = spireCatchSpec(), c = circ(s);
  // (the last turn is the foot alone, and ring 2 stops a turn before ring 1: off the end of ring 2 he drops, or jumps, onto ring 1, a turn
  //  of it still ahead, and off ring 1 onto the foot, where the exit is; the bots' falls. A real ring closes on itself: these ends are the toy's)
  const ringOf = (y: number) => Math.round((T.foot - y) / T.ringH);
  const floors: Floor[] = joinLedges(unroll(s, spireCatchRings(without)).filter((l) => l.turn < T.turns - ringOf(l.y))).map((l) => ({ x0: Math.round(l.x0), x1: Math.round(l.x1), y: l.y, style: 'moss_stone', thin: LEDGE_FACE.h }));
  const width = Math.ceil(T.x0 * 2 + T.turns * c);
  return {
    width, height: T.height, spire: s,
    // (near the right end of ring 2's last ledge: ahead of him that end, ring 1 under it, and no ledge to hop to, so the way on is a drop off that end, never
    //  through a hop: a first-timer hops every gap it can clear)
    spawn: { x: Math.round(T.x0 + (T.turns - 3) * c + (T.ledges - 1) * (c / T.ledges) + T.ledge - 80), floor: T.foot - 2 * T.ringH },
    exit: { x: Math.round(T.x0 + (T.turns - 0.5) * c), floor: T.foot },
    beats: [{ name: 'A the spire, ring catch', x0: 0, x1: width, floors }],
  };
}
