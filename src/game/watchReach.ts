/**
 * "At hand": how near an animal, or a thing on its way to him, has to be for Dot's danger watch (dotGuideWatch.ts inDanger: no new line
 * starts) and for a lesson card's or a story panel's safe-to-stop (lessons.ts cardSafe, engine.ts safeToStop). ONE reach for both, so a
 * tip and a card never disagree about the same animal (ENG-WATCH3, the lead's ruling 12-21 4:37 PM).
 *
 * It LEANS the way he FACES: he runs at what is in front of him and away from what is behind, so the watch looks `ahead` px in front of
 * his middle and `behind` px back, whichever way that is. At his top run (PHYS.maxRun 285 px/s) that is 0.74 s ahead and 0.59 s behind.
 * Going right it is what the live game always had by accident (a read 22 px right of his middle, px + pw / 2); going left that read
 * leaned the wrong way, and the cards had no lean at all.
 */
export const REACH = { ahead: 212, behind: 168, foeDy: 150, hazard: 240 } as const;
/** how far in front of his middle the watch's own middle is, px */
export const LEAN = (REACH.ahead - REACH.behind) / 2;

/** the watch's middle (world x): `mid` his middle (heroPoint.ts), `facing` the way he looks */
export const watchFrom = (mid: number, facing: 1 | -1): number => mid + LEAN * facing;

/** an animal `dx`, `dy` px from his middle and his feet is at hand (`dx` positive to the right) */
export function foeAtHand(dx: number, dy: number, facing: 1 | -1): boolean {
  const u = dx * facing;
  return u < REACH.ahead && u > -REACH.behind && Math.abs(dy) < REACH.foeDy;
}

/**
 * An animal's middle (world x): its `x` IS its middle, on every kind. Its body is the box centred on it (fight.ts bodyRect), it is drawn
 * at translate(x, y) with its danger rim round it, its shadow falls centred on it, and its patrol, its strikes and its lessons all measure
 * from it. Its `width` is a size, never an offset from a left edge: the kick reach and the floor under one leaving read x + width / 2 and
 * looked half its body too far right. Every reach to an animal asks here (heroMidRead.test.ts scans for the old read).
 */
export const foeMid = (e: { readonly x: number }): number => e.x;
