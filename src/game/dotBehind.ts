/**
 * "Behind him" for Dot's queue (ENG-DQ; dotGuide.ts GuideLine.pastX, TickEnv.behind): a general tip about a thing he has walked past is
 * old news. 3-5 in 0.10.9: World 3's fern card ("One of these plants isn't like the others.") stayed up while he walked 1,400 px past
 * the hidden find's fern, and the engine's fern tip came on screen 2,000 px past it (the lead's page traces, 12-09).
 * Judged the way the stage travels (its data, LevelConfig.travel, in the guide's view): on a run right, he is past it once his body is
 * BEHIND_PX beyond it; on a run left the same the other way. On a climb up or a way down x is not the way on: nothing is behind by x
 * there (a tower's tips go by their band, engine.ts passTips). No stage id, world or x: the senders give the thing's place.
 */
import type { GuideCollectible, GuideView } from './dotGuideView.ts';
import { viewLeft, viewRight } from './heroPoint.ts';

/** past a thing by this much, it is behind him (STAGE-RULES section 6: "a line that is stale (she has walked on ~500 px) is dropped") */
export const BEHIND_PX = 500;

/** is a thing at world x behind him now? (x: the thing's middle; his body's back edge BEHIND_PX past it: heroPoint.ts, the view's px
 *  is his MIDDLE; it read px as his left edge, so going left he was judged past a thing 22 px late and going right 22 px early, ENG-MIDPLAY) */
export function thingBehind(x: number, v: Pick<GuideView, 'px' | 'pw' | 'travel'>): boolean {
  if (v.travel === 'right') return viewLeft(v) > x + BEHIND_PX;
  if (v.travel === 'left') return viewRight(v) < x - BEHIND_PX;
  return false;
}

/** where the stage's find still hidden in a fern stands (the wayside fern card is about it), or undefined (none, or found) */
export function hiddenFindX(cs: readonly Pick<GuideCollectible, 'type' | 'x' | 'hidden' | 'collected'>[]): number | undefined {
  for (const c of cs) if (c.type === 'find' && c.hidden && !c.collected) return c.x;
  return undefined;
}
