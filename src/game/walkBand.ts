/**
 * The walk-under band (ENG-SLOT and ENG-FALL, the lead 12-11): where a thin piece's side at a floor's end lets him walk under it and fall.
 * Its own small module (ENG-TOOLS 12-12) so the level check (levelCheck.ts, which re-exports all three) and the gen2 tower's own lay
 * (gen2/tower.ts: a down tower's catch is never laid in the band) read the one definition with no import loop. Pure.
 */
import { WALL_H } from './physics.ts';
import type { Platform } from './types.ts';

/**
 * A "walk-under slot": a solid shelf too shallow to be his wall (under WALL_H, physics.ts: engine.ts's side-wall pass skips a solid
 * lower than that) whose BOTTOM is level (within 2 px) with the top of a floor that runs up to its side. Walking along that floor into
 * the shelf, his feet are at its bottom: the shelf is no wall, nothing is under it, so he walks out under it and falls (3-7's roof walk:
 * shelves 40 thick cut by ditches 40 deep, ~750 px down to the crawl; CHECKED by the lead in RealPlay). Nothing holds him past the
 * joint unless another floor's top at the same height starts within SLOT.walk of it (1-3's and 1-5's 25 px bumps stand on the floor they
 * sit on; a short block over a short gap is walked across: no slot), or a wall at his height stands at the joint (a shallow shelf
 * that caps a taller column is the column's top: he stops at its face). A shelf 50 deep or more is a wall: he stops in the ditch and hops out. Pure: reads the stage's platforms only.
 */
export const SLOT = {
  /** his floor's top and the shelf's bottom count as level within this (px) */
  level: 2,
  /** the floor ends at the shelf's side within this (px) */
  joint: 6,
  /** a gap under the shelf he walks across with no jump (px): another floor at his height starting this near past the joint holds him.
   *  MEASURED in RealPlay (ENG-SLOT, 1-1 layout 4's shelf widened, Normal, from rest and from a run): <= 60 walked across (a dip of up to
   *  17 px), >= 70 fell. (STAND_SIDE keeps a foot on ~11 px past an end; his speed and the landing carry him the rest) */
  walk: 60,
} as const;
/** the highest step he WALKS up with no jump (px): the engine's landing catch, engine.ts onFloor `14 + ASSIST.catchDrop * assist`, at no
 *  assist (Normal past the early stages). walkUnder.test.ts reads engine.ts and fails if the two part */
export const STEP_WALK = 14;
/**
 * A step up onto a thin floor laid beside his road on a hand-made level (levelCheck.ts thinSteps; DIRECT-57's find, the lead 12-22). A floor
 * under WALL_H deep, or a crumbling one of any depth, has no side: at any step over STEP_WALK he walks in under it and falls, however it
 * compares with its depth. MEASURED on the engine in RealPlay on 5-2, both ways, from rest and from a run, floors 24, 34 and 49 deep, every
 * step 1-230 (walkUnderSlot.test.ts flies the edges):
 */
export const THIN_STEP = {
  /** SCOPE (the lead's ruling, 2026-12-22): hand-made levels from this world on. The shipped hand-made levels of the worlds before it are
   *  judged as they were, by the slot rule above, because one of them has such a fall and shipped levels are not changed today: 3-9 at
   *  x 19,250, both settings, its bank's end (y 820, 580 deep) beside the friends' chimney's step (y 725, 22 deep) over an 80 px gap. With the
   *  friends come, he walks in under the step and falls (flown, 12-22). An open fault in the engine queue; cured there, this line goes */
  fromWorld: 5,
  /** the highest thin floor one jump puts him on (px; Easy's, Normal's is 111): a floor higher than that is another storey over his head,
   *  not a step in his road */
  hop: 117,
  /** the highest one jump brings him back up (px; Normal's, the lower): walked in under a step onto a floor no further down than this, he
   *  hops back (a stair of boughs), and it is no fault */
  back: 111,
  /** a hold a flick of the thumb brings him up to from where he fell off a stone that leaves by itself (px; a touch flick rises 97) */
  near: 95,
  /** ... if that floor lies under all of where he comes down (px past the joint): from a step off its end to a run's fall of `back` */
  under: [12, 106],
  /** how far past a floor's end his middle still stands on it (px; engine.ts onFloor: STAND_SIDE of his 44, no early help) */
  foot: 11,
  /** a floor under the thin one holds him if it starts this near past the joint (px): level with his or up to STEP_WALK lower (Normal with
   *  no early help, the narrower; SLOT.walk's 60 was measured on 1-1, with it) */
  hold: 40,
  /** ... and this near if it is higher than his, up to STEP_WALK */
  holdUp: 22,
} as const;
/**
 * Does a thin piece (`shelf`) beside a floor whose top is `floorTop` make a walk-under fall (ENG-FALL, the lead 12-11)? Walking along
 * that floor into the shelf's side, he neither walks up onto it (its top more than STEP_WALK over his feet) nor meets a wall (it is
 * under WALL_H), and its bottom is no higher than his feet (+ SLOT.level): he passes into or under it and falls (RealPlay, ENG-FALL's
 * rise probe: World 4 Normal, a 24 px plank at a rise of 15-26 px, he fell every time; 14 he walked up). The band where the generator
 * must never lay a thin piece's side at a floor's end: the three places that did (protoStage closeGap, gen2 pitUnder, gen2 catchUnder)
 * read it. Pure.
 */
export function walkUnder(shelf: Pick<Platform, 'y' | 'height' | 'type'>, floorTop: number): boolean {
  return shelf.type === 'solid' && shelf.height < WALL_H && floorTop > shelf.y + STEP_WALK && floorTop <= shelf.y + shelf.height + SLOT.level;
}
