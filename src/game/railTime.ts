/**
 * railTime — HOW LONG A ROOF-RAIL HEAD'S OWN SCRIPT HOLDS HIM where it sleeps over dry leaves (predators/rail.ts; hush.ts): the one
 * definition the quick route model reads (tools/inspect/eraRoll.ts variantRoute), as gaitTime.ts is for a walking giant. A model that
 * walks a stage's floor at a player's pace knows nothing of a head on its roof rail (REL-0109, the lead's rulings 7:22 and 7:29 PM 12-09:
 * 3-5's quick route walked under every head as if it were not there).
 *
 * What the script forces, read off its own numbers:
 *   - an ASLEEP head sees nothing and only a noise wakes it (rail.ts). On plain floor he makes none (heroNoise.ts: nothing he does on flat
 *     ground is loud), so a head over BARE floor forces NOTHING: a perfect player passes under it, or times its drift;
 *   - DRY LEAVES sound on every step (hush.ts leafStep: a walk's step carries HUSH.leaves.walk px, a creep's, at or under
 *     HUSH.leaves.creepV px/s, HUSH.leaves.creep px; a noise is heard NOISE.hearY up and down, and a rail hangs well inside that);
 *   - so a head whose WHOLE sleeping loop lies over one strip of leaves holds him, however good his timing, at the least:
 *       the CREEP BAND   within a walk's reach of the head, either side, every walking step wakes it: he creeps that band
 *                        (2 x the walk's reach, clipped to the strip) at HUSH.leaves.creepV at most;
 *       the LOOK         he must pass under it ON the leaves, and even a creep's step there is heard (its reach is over 0): it wakes WARY
 *                        over him and looks `hears` s with its light, and moving in its light is seen, so he holds still that long;
 *       the DRIFT        asleep again it is still over him, so his next step (a creep's, HUSH.leaves.step px on) is heard until it has
 *                        drifted its loop at `speed.rest` past a creep's reach: (creep reach - step) / rest.
 *   That time is a FLOOR on the band: a model takes the longer of its own time there and this.
 * Every number is the script's own, never a bot's. Easy: each reach x the head's `rail.easyHear` (rail.ts hearOf).
 * Pure; no stage id, world number, seed or x.
 */
import { HUSH, type LeafStrip } from './hush.ts';
import { hearOf } from './predators/rail.ts';
import type { PredatorDef } from './predators/types.ts';

/** a roof-rail head as a built stage lays it: its kind's data and the loop it drifts asleep (direct/lay.ts: patrolMinX..patrolMaxX) */
export interface RailHead { def: PredatorDef; loop: readonly [number, number] }

/** where and how long a head's script holds him: the creep band [x0, x1] on its strip, and the least seconds he can cross it in */
export interface RailHold { x0: number; x1: number; seconds: number }

/**
 * the hold a head's script makes, or null when it makes none: no rail data, or its sleeping loop not wholly over one strip of leaves
 * (a perfect player then passes under it, or past it, without a sound)
 */
export function railHold(head: RailHead, strips: readonly LeafStrip[], easy = false): RailHold | null {
  const r = head.def.rail;
  if (!r) return null;
  const [l0, l1] = head.loop;
  const strip = strips.find((s) => s.x0 <= l0 && s.x1 >= l1);
  if (!strip) return null;
  const L = HUSH.leaves, hear = hearOf(head.def, easy);
  const walk = L.walk * hear, creep = L.creep * hear;
  // (the band is centred on the loop's middle: where it drifts, on average, when he comes)
  const mid = (l0 + l1) / 2;
  const x0 = Math.max(strip.x0, mid - walk), x1 = Math.min(strip.x1, mid + walk);
  const look = head.def.hears ?? 0;
  const rest = head.def.speed.rest;
  const drift = rest > 0 ? Math.max(0, creep - L.step) / rest : 0;
  return { x0, x1, seconds: (x1 - x0) / L.creepV + look + drift };
}

/**
 * What a time model adds for a stage's roof-rail heads: over each head's band, the seconds its script holds him LONGER than the model's
 * own time there (`own(x0, x1)`: the model's seconds from x0 to x1; NaN when its route does not cross the band, which adds nothing),
 * never under 0. No head over leaves: 0.
 */
export function railFloor(heads: readonly RailHead[], strips: readonly LeafStrip[], own: (x0: number, x1: number) => number, easy = false): number {
  let more = 0;
  for (const h of heads) {
    const hold = railHold(h, strips, easy);
    if (!hold) continue;
    const t = own(hold.x0, hold.x1);
    if (Number.isFinite(t)) more += Math.max(0, hold.seconds - t);
  }
  return more;
}
