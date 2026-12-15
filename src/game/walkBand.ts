/**
 * The walk-under band (ENG-SLOT and ENG-FALL, the lead 12-11): where a thin piece's side at a floor's end lets him walk under it and fall.
 * Its own small module (ENG-TOOLS 12-12) so the level check (levelCheck.ts, which re-exports all three) and the gen2 tower's own lay
 * (gen2/tower.ts: a down tower's catch is never laid in the band) read the one definition with no import loop. Pure.
 */
import { WALL_H } from './physics.ts';
import type { Platform } from './types.ts';

/**
 * A "walk-under slot": a solid shelf too shallow to be his wall (under WALL_H, physics.ts: engine.ts's side-wall pass skips a solid
 * lower than that) whose BOTTOM sits less than SLOT.level (12) px over the top of a floor that runs up to its side (or a little under it). Walking along that floor into
 * the shelf, his feet are at its bottom: the shelf is no wall, nothing is under it, so he walks out under it and falls (3-7's roof walk:
 * shelves 40 thick cut by ditches 40 deep, ~750 px down to the crawl; CHECKED by the lead in RealPlay). Nothing holds him past the
 * joint unless another floor's top at the same height starts within SLOT.walk of it (1-3's and 1-5's 25 px bumps stand on the floor they
 * sit on; a short block over a short gap is walked across: no slot), or a wall at his height stands at the joint (a shallow shelf
 * that caps a taller column is the column's top: he stops at its face). A shelf 50 deep or more is a wall: he stops in the ditch and hops out. Pure: reads the stage's platforms only.
 */
export const SLOT = {
  /** a shelf at his floor's end whose BOTTOM sits less than this many px over his feet reads as his floor carrying on: a slot (and another
   *  floor's top within this of his feet's height past the joint is ground he walks onto, under STEP_WALK). THE LEAD'S PICK (12-15 3:16 PM
   *  ET) from ENG-WIND's seam sheet, reference/qa-reports/ENG-WIND/job7/seam-sheet.png (4-6 seed 1's live seam, upright and sideways): at
   *  2 and 6 px the shelf's grass meets his floor's grass as one ground and a child walks on and drops; from 12 px its underside stands
   *  clear and reads as a ledge to hop. RealPlay drops him at every rise above the walk-up (15-76 px, tools/engine/riseProbe.ts), so the
   *  line is the eye's, not the physics'. Was 2 (ENG-SLOT: level only) */
  level: 12,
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
 * Does a thin piece (`shelf`) beside a floor whose top is `floorTop` make a walk-under fall (ENG-FALL, the lead 12-11)? Walking along
 * that floor into the shelf's side, he neither walks up onto it (its top more than STEP_WALK over his feet) nor meets a wall (it is
 * under WALL_H), and its bottom is less than SLOT.level over his feet: he passes into or under it and falls (RealPlay, ENG-FALL's
 * rise probe: World 4 Normal, a 24 px plank at a rise of 15-26 px, he fell every time; 14 he walked up). The band where the generator
 * must never lay a thin piece's side at a floor's end: the three places that did (protoStage closeGap, gen2 pitUnder, gen2 catchUnder)
 * read it. Pure.
 */
export function walkUnder(shelf: Pick<Platform, 'y' | 'height' | 'type'>, floorTop: number): boolean {
  return shelf.type === 'solid' && shelf.height < WALL_H && floorTop > shelf.y + STEP_WALK && floorTop < shelf.y + shelf.height + SLOT.level;
}
