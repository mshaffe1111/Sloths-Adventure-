/**
 * gaitTime — HOW LONG A GIANT'S OWN SCRIPT HOLDS HIM on its stretch: the one definition the time models read (stageTime.ts modelStage,
 * tools/inspect/eraRoll.ts's quick route). A model that walks a stage's floor at a player's pace knows nothing of a walking giant
 * (gait.ts): behind one that walks his way he cannot be past its stretch before its hindmost foot is, however fast his hands are, and
 * at a closing he cannot be out before he has held still, it has sniffed and its last stamp has broken the wall. That time is a FLOOR
 * on the stretch: a model takes the longer of its own time there and this.
 *
 * It is read off the script itself: the giant is stepped by gait.ts's own stepGait, at the game's 30 steps a second, with him standing
 * still at the start of its stretch (never heard, nothing lost: a clean run, as the models' are), so every stride, stop, half-step
 * and the closing's hold count exactly as they play. One that walks TOWARD him holds him by no pace of its own (he passes under it):
 * no floor. Pure; no stage id, world number, seed or x.
 */
import { GAIT_REST, along, bodyBefore, gaitX, newGait, printsOf, setOf, stepGait, stretchLen, tallOf, travelOf, type GaitDef, type GaitEvent, type GaitHero } from './gait.ts';
import { hindOf } from './gaitDraw.ts';

const DT = 1 / 30;
/** a script that has not let him by in this long never will by its pace (it marks time at its path's end): the floor stops counting */
const CAP_S = 600;

/**
 * seconds from his coming to a giant's stretch until its script lets him past the stretch's end:
 *   one that walks his way   its hindmost foot stands past the end of his stretch (he follows behind that foot), or it has walked its
 *                            whole path and marks time (from there the way out is under it, at his own pace);
 *   a closing                its last stamp has broken the wall;
 *   one that walks toward him: 0.
 * `defs`: the stage's giants (a stretch whose body was asleep first gets up, GAIT_REST.rise).
 */
export function gaitSeconds(defs: readonly GaitDef[], def: GaitDef, easy = false): number {
  if (!def.closing && def.dir !== travelOf(def)) return 0;
  const set = setOf(def, easy), s = newGait(def, easy), prints = printsOf(def), out: GaitEvent[] = [];
  // (he stands still where its stretch starts, on its floor: on the stretch, so a closing counts his hold)
  const h: GaitHero = { x: def.from, y: def.y, grounded: true, airborne: false, moving: false };
  const rear = 2 * def.stride + hindOf(def, tallOf(def));
  let t = bodyBefore(defs, def)?.sleeps ? GAIT_REST.rise : 0;
  for (let n = 0; n < CAP_S / DT; n++) {
    stepGait(def, set, s, h, DT, prints, out);
    t += DT;
    if (def.closing) { if (s.broke) return t; continue; }
    if (along(def, gaitX(def, s) - def.dir * rear) >= stretchLen(def) || s.moved >= def.far - 1e-9) return t;
  }
  return 0;
}

/**
 * What a time model adds for a stage's giants: over each giant's stretch, the seconds its script holds him LONGER than the model's
 * own time there (`own(def)`: the model's seconds from his coming to the stretch to his leaving it), never under 0. No giants: 0.
 */
export function gaitFloor(defs: readonly GaitDef[] | undefined, own: (def: GaitDef) => number, easy = false): number {
  let more = 0;
  for (const def of defs ?? []) more += Math.max(0, gaitSeconds(defs!, def, easy) - own(def));
  return more;
}
