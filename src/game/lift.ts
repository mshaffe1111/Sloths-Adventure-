/**
 * World 2's rope-and-basket lift (2-7 The Mailman's Route): a basket on a rope that rides between a low stop and a high one, waiting at
 * each end so he can step on and off. Pure (no canvas, no engine), so the stage builder, the checker, the engine and the tests agree on
 * where the basket is at any moment.
 */

import { cyclePos } from './clock.ts';

export interface LiftInfo {
  /** the basket floor's height at the top stop and at the bottom stop (y grows downward: top < bottom) */
  top: number;
  bottom: number;
  /** px per second while it moves */
  speed: number;
  /** seconds it waits at each stop */
  wait: number;
  /** seconds into the cycle at game time 0 (it starts waiting at the bottom) */
  phase: number;
  /** the crane stands on the right of the shaft (the upper ground is to the right: a lift going up) */
  postRight?: boolean;
}

/** seconds for one round trip: wait at the bottom, ride up, wait at the top, ride down */
export const liftCycle = (l: LiftInfo) => 2 * ((l.bottom - l.top) / l.speed + l.wait);

/** the basket floor's height at game time t (eased at each end, so it starts and stops gently) */
export function liftY(l: LiftInfo, t: number): number {
  const ride = (l.bottom - l.top) / l.speed;
  const T = liftCycle(l);
  const u = cyclePos(t, l.phase, T);
  const ease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, k)));
  if (u < l.wait) return l.bottom;
  if (u < l.wait + ride) return l.bottom - (l.bottom - l.top) * ease((u - l.wait) / ride);
  if (u < 2 * l.wait + ride) return l.top;
  return l.top + (l.bottom - l.top) * ease((u - 2 * l.wait - ride) / ride);
}

/** the basket is resting at a stop (0 = moving, 1 = at the top, -1 = at the bottom) */
export function liftStop(l: LiftInfo, t: number): -1 | 0 | 1 {
  const y = liftY(l, t);
  return y <= l.top + 0.5 ? 1 : y >= l.bottom - 0.5 ? -1 : 0;
}

/** a floor his feet can meet: where it is, and whether it moves (a lift's basket, a sliding ledge) */
export interface FloorLike {
  x: number;
  y: number;
  width: number;
  type: string;
  /** it lifts whoever stands on it out of the ground it rests flush on (a bud's pad, patience.ts): it wins a tie as a moving floor does */
  rises?: boolean;
}

/**
 * Of the floors his feet meet this frame (in stage order), the one he stands on. Usually the first; but where two meet him level, or
 * near enough (a basket at its bottom stop sits flush on the path under it, and on its last frames down it is a frame's fall above it),
 * the one under his middle wins, and a moving one (or one that rises, a bud's pad) over a still one: he is in the basket, not on the ground beneath it. Without this the
 * stage order decided, and a basket built after the path under it (every lift going up in 2-7) rose empty, leaving him on the path.
 * `was`: where his feet were a frame ago. A floor he was over then is never fallen through on to a lower one that comes first in the stage's order: a thin floor with a wall's top close under it
 * (closer than a fast fall goes in a frame) let him sink on to the wall for that frame (ENG-W5D, 9-8).
 */
export function pickFloor<T extends FloorLike>(floors: readonly T[], px: number, was = Infinity): T | undefined {
  if (floors.length < 2) return floors[0];
  const over = floors.filter((f) => was <= f.y), high = Math.min(...over.map((f) => f.y));
  const first = floors[0].y > high + FLOOR_TIE ? over.find((f) => f.y === high)! : floors[0];
  const top = Math.min(...floors.map((f) => f.y));
  // (a floor that rises (a bud's pad) grows out of the ground under it and lifts him: it rises from flush with that ground, as a basket
  //  from its path)
  const rank = (f: T) => (px >= f.x && px <= f.x + f.width ? 2 : 0) + (f.type === 'moving' || f.rises ? 1 : 0);
  let best = first;
  for (const f of floors) if (f.y <= top + FLOOR_TIE && rank(f) > rank(best)) best = f;
  return best;
}

/** floors this close in height count as level for pickFloor (px): more than a frame's fall from rest at 30 fps (2500 / 30² ≈ 2.8) */
export const FLOOR_TIE = 6;
