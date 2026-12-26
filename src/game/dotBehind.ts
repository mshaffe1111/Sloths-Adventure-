/**
 * "Behind him" for Dot's queue (ENG-DQ; dotGuide.ts GuideLine.pastX, TickEnv.behind): a general tip about a thing he has walked past is
 * old news. 3-5 in 0.10.9: World 3's fern card ("One of these plants isn't like the others.") stayed up while he walked 1,400 px past
 * the hidden find's fern, and the engine's fern tip came on screen 2,000 px past it (the lead's page traces, 12-09).
 * Judged the way the stage travels (its data, LevelConfig.travel, in the guide's view): on a run right, he is past it once his body is
 * BEHIND_PX beyond it; on a run left the same the other way; on a level that goes nowhere ('stay': one screen after another, whichever way) as far off
 * on either side. On a climb up or a way down x is not the way on: nothing is behind by x
 * there (a tower's tips go by their band, engine.ts passTips). No stage id, world or x: the senders give the thing's place.
 */
import type { GuideLine } from './dotGuide.ts';
import { offScreen, type GuideCollectible, type GuideView } from './dotGuideView.ts';

/** past a thing by this much, it is behind him (STAGE-RULES section 6: "a line that is stale (she has walked on ~500 px) is dropped") */
export const BEHIND_PX = 500;

/** is a thing at world x behind him now? (x: the thing's middle; the view's px is his left edge, pw his width) */
export function thingBehind(x: number, v: Pick<GuideView, 'px' | 'pw' | 'travel'>): boolean {
  if (v.travel === 'right') return v.px > x + BEHIND_PX;
  if (v.travel === 'left') return v.px + v.pw < x - BEHIND_PX;
  if (v.travel === 'stay') return v.px > x + BEHIND_PX || v.px + v.pw < x - BEHIND_PX;
  return false;
}

/** where the stage's find still hidden in a fern stands (the wayside fern card is about it), or undefined (none, or found) */
export function hiddenFindX(cs: ReadonlyArray<Pick<GuideCollectible, 'type' | 'x' | 'hidden' | 'collected'> & { plain?: boolean }>): number | undefined {
  for (const c of cs) if (c.type === 'find' && c.hidden && !c.plain && !c.collected) return c.x;
  return undefined;
}

/** further than this between two pictures (px) he has not gone himself: he has been set down (a hollow, a door, a flag). His fastest, 30 px a step, through a phone's long hitch is under it */
export const SET_DOWN_PX = 240;
/** the picture follows him there within this long (guide clock, ms) */
const FOLLOWS_MS = 2000;
/**
 * SET DOWN ELSEWHERE (8-8, the lead on the phone, 12-26: the fern's "Slide down beside the fern to search it." went with him through a hollow and stood 12 s over the three doors, where there is no fern). A tip that
 * belongs to a thing is said where the thing is. Once he has been set down in another place and the thing is out of the picture, it is over, read or not, up or waiting (GuideQueue.over); one whose thing is still to
 * be seen stays. It looks at every line that was there as he was moved, and only at those: what is said to him in the new place is about the new place
 */
export class SetDown {
  private was: { x: number; y: number } | null = null; private old: ReadonlySet<GuideLine> | null = null; private at = 0;
  /** each picture: `lines` are the queue's now; `off` says whether a line's thing is out of the picture. The ones that are over */
  step(v: Pick<GuideView, 'px' | 'py'>, clock: number, lines: () => readonly GuideLine[], off: (l: GuideLine) => boolean): GuideLine[] {
    if (this.was && Math.hypot(v.px - this.was.x, v.py - this.was.y) > SET_DOWN_PX) { this.old = new Set(lines()); this.at = clock; }
    this.was = { x: v.px, y: v.py };
    if (this.old && clock - this.at > FOLLOWS_MS) this.old = null;
    const old = this.old; return old ? lines().filter((l) => old.has(l) && off(l)) : [];
  }
}

/** the thing a line is about, if its sender said where it stands (GuideLine.place, pastX), is out of the picture (its height: as the stage has a thing there; nobody knows it: by its x alone) */
export function thingOff(l: GuideLine, v: GuideView): boolean {
  const q = l.place ?? (l.pastX === undefined ? null : { x0: l.pastX, x1: l.pastX, y: v.collectibles.find((c) => c.x === l.pastX)?.y });
  return !!q && offScreen(v, { x: Math.max(q.x0, Math.min(q.x1, v.px)), y: q.y ?? v.py });
}
