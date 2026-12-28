/**
 * vinePair — a climb's speed and reach, and the draped pair (1-4.md piece 4, R-165.170; Matt's feel test, feelPairStage.ts).
 *
 * A single climb (a vine up a trunk) is climbed at CLIMB_SPEED, 220 px/s, as it always was. The pair is ONE liana draped over a bough,
 * its two ends hanging side by side PAIR_GAP apart: no new button, up climbs, and from between the strands (or beside either) one grab
 * takes both. Its speed is a value on the vine piece (`Vine.climbSpeed`), so a stage (or the feel room's sign) sets how quick it is.
 */
import type { Vine } from './types.ts';

/** the single climb's speed, up or down (px/s): unchanged everywhere (engine.ts used it as a bare 220 until R-165.170) */
export const CLIMB_SPEED = 220;
/** how far apart the pair's two strands hang (px; 1-4.md: "strands 40 px apart") */
export const PAIR_GAP = 40;
/** the pair's speeds Matt tries in the feel room (times the single's), the room's sign switching between them; the first is where it starts */
export const PAIR_SPEEDS = [2, 1.6] as const;
/** how far from a climb's line his middle may be to take hold of it (px): standing or in the air, and once climbing (it keeps him) */
export const GRAB_REACH = 54;
export const HOLD_REACH = 60;

/** the speed a climb is climbed at, up or down (px/s) */
export function climbSpeedOf(v: Pick<Vine, 'climbSpeed'>): number {
  return v.climbSpeed ?? CLIMB_SPEED;
}

/** how far from `v.x` he can be and take hold (or keep hold): a pair reaches from beside either strand, so its half-gap is added */
export function climbReach(v: Pick<Vine, 'pair' | 'wide'>, climbing: boolean): number {
  return (climbing ? HOLD_REACH : GRAB_REACH) + (v.pair ? v.pair / 2 : 0) + (v.wide ?? 0);
}

/** two he could take as easily, so near alike (px): then it is the one he faces */
export const ALIKE = 24;
/**
 * WHICH OF TWO in reach he takes (`d` px to its middle, right of him positive; less is sooner): the nearer one; about as near, the one on the side he pushes or faces. It was whichever the stage had laid first
 * (READ-2 on 9-8: between two, facing right, he took the one behind him; ENG-W5D). Holding on to one, only how near it is counts: his own.
 */
export const vineRank = (d: number, side: number, climbing: boolean): number => Math.abs(d) - (!climbing && side !== 0 && Math.sign(d) === side ? ALIKE / 2 : 0) + (!climbing && side !== 0 && Math.sign(d) === -side ? ALIKE / 2 : 0);

/**
 * A trunk whose top is a FLOOR (a piece's top within 14 px of the trunk's top, the trunk within a grab's reach of it): he can climb DOWN
 * it (hold down at its top: engine.ts downAtTop), and a top flush with a floor reads as a stump. The dark's light at its top (engine.ts):
 * R-165.662, Matt on 3-1, "No way down I could see". Dot's climb-down lesson asks more: wayDownTrunk, below (ENG-47FIX job 1)
 */
export function floorTopTrunk(v: { x: number; topY: number; vineType?: string }, platforms: ReadonlyArray<{ x: number; y: number; width: number; broken?: boolean }>): boolean {
  return v.vineType === 'tree_climb' && platforms.some((p) => !p.broken && Math.abs(p.y - v.topY) <= 14 && v.x >= p.x - GRAB_REACH && v.x <= p.x + p.width + GRAB_REACH);
}

/** how far under a climb's foot a floor may lie and still be where climbing down it sets him (px): he steps off the foot a few px over
 *  it (engine.ts Exit B); a floor further down is a drop, not the climb's own floor */
export const FOOT_FLOOR_DROP = 120;

type Plat = { x: number; y: number; width: number; broken?: boolean };
/** the pieces a climb's line meets at height `y` (top `lo` px over it to `hi` px under it), within a grab's reach of its x */
const floorsAt = (v: { x: number }, platforms: ReadonlyArray<Plat>, y: number, lo: number, hi: number): Plat[] =>
  platforms.filter((p) => !p.broken && p.y >= y - lo && p.y <= y + hi && v.x >= p.x - GRAB_REACH && v.x <= p.x + p.width + GRAB_REACH);

/**
 * A WAY DOWN (Dot's climb-down lesson, lessons.ts pickLesson; ENG-47FIX job 1): a trunk whose top is a floor (floorTopTrunk) AND whose
 * foot sets him on a floor (a piece within FOOT_FLOOR_DROP under its foot) that goes ON: that floor reaches further along the stage's
 * travel (stageModes.ts, the stage's data) than the floor at its top. On a run right, its far right end lies past the top floor's; on a
 * run left, mirrored; on a way down, it is lower (always); on a climb up or in a room, never (down is back). So a one-way climb up a
 * wall, its floor behind the trunk and its top floor ahead (all six of 4-7's), is not a way down: climbing down it only goes back
 * (Matt's "the last lip: Dot says nothing"); 3-1's tower, a way down, keeps every trunk. No stage id, x or seed: the pieces and the travel.
 */
export function wayDownTrunk(v: { x: number; topY: number; bottomY: number; vineType?: string }, platforms: ReadonlyArray<Plat>, travel: 'right' | 'left' | 'up' | 'down' | 'stay'): boolean {
  if (!floorTopTrunk(v, platforms)) return false;
  const foot = floorsAt(v, platforms, v.bottomY, 14, FOOT_FLOOR_DROP);
  if (!foot.length) return false;
  if (travel === 'down') return true;
  if (travel === 'up' || travel === 'stay') return false;
  const top = floorsAt(v, platforms, v.topY, 14, 14);
  // (the furthest either reaches along the run: its far end the way the stage goes)
  const far = (ps: Plat[]) => (travel === 'right' ? Math.max(...ps.map((p) => p.x + p.width)) : -Math.min(...ps.map((p) => p.x)));
  return far(foot) > far(top);
}

/** the climb's rustle: a soft grip per hand, about every 0.36-0.48 s on a single; quicker in step with a quicker climb */
export function rustleGap(v: Pick<Vine, 'climbSpeed'>, rand: number): number {
  return (0.36 + rand * 0.12) * Math.min(1, CLIMB_SPEED / climbSpeedOf(v));
}
