/**
 * THE TOP OF THE SPIRE: THE LOOK DOWN AND HER DOOR (4-9's pieces 5 and 6, ENG-49B; World 4's mix 4-9: "The look down near the top: the
 * gorge, the falls, the white far below ... Dot: 'Look at the up!'"; "Her door: a feather drifts down, and the guardian scene begins"):
 * `?fixture=spireTop` / `window.__play('4-76')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 *
 * The spire as 4-96's, four rings over the foot. He starts on ring 3. On it a LOOK-DOWN spot (pieces/lookDownPiece.ts): standing still
 * there, the view widens down past the foot to the white. Its line is the act card's own (storyStage.ts COST, Dot's: the bookend), here
 * only as the toy's data: the level's words are the level's. A climbing vine up to HER LEDGE, a stretch of ring 4; her door at its end is
 * the exit (its painted mouth, spire.ts exitDoor). Stepping onto her ledge lets go a FEATHER (pieces/featherPiece.ts), which drifts down
 * onto the ledge before her door.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { circ, type SpireSpec } from '../spire/spire.ts';
import { COURSE, LEDGE_FACE } from '../spire/spireArt.ts';

export const SPIRE_TOP_TOY = '4-76';
/** the toy's numbers (world px): the spire; the look spot on ring 3 (from turn 1's start) and how far below the foot the look goes; the
 *  climb to her ledge and her ledge (from turn 2's start); her door; the feather's let-go, its start over the ledge and its landing */
export const TOP_ROW = { r: 160, ringH: 270, foot: 1500, x0: 200, turns: 4, depth: 35, height: 1900, rings: 3,
  look: { x0: 300, x1: 420, below: 200 }, climb: 100,
  /** the rock's top this many stone courses over her ledge (spireArt.ts COURSE: on a mortar line), its crown just over her door */ crown: 3, ledge: { x0: 120, x1: 620 }, door: 520, feather: { let: 160, up: 360, from: 300, land: 420 },
  /** the act card's own line (storyStage.ts COST: Dot's), the toy's data */
  say: 'Look at the up!' } as const;

const ringY = (k: number): number => TOP_ROW.foot - k * TOP_ROW.ringH;

export function spireTopSpec(): SpireSpec {
  const T = TOP_ROW, c = 2 * Math.PI * T.r, s2 = T.x0 + 2 * c;
  return { r: T.r, ringH: T.ringH, ringY: T.foot, x0: T.x0, turns: T.turns, depth: T.depth, top: ringY(T.rings + 1) - T.crown * COURSE, foot: T.foot + LEDGE_FACE.h,
    exitDoor: { x: Math.round(s2 + T.door), y: ringY(T.rings + 1) },
    herLedge: { x0: Math.round(s2 + T.ledge.x0), x1: Math.round(s2 + T.ledge.x1), y: ringY(T.rings + 1) } };
}

export function spireTopLayout(_setting: Setting): DirectLayout {
  const T = TOP_ROW, s = spireTopSpec(), c = circ(s), s1 = T.x0 + c, s2 = T.x0 + 2 * c;
  const width = Math.round(T.x0 * 2 + T.turns * c);
  const shelf = (x0: number, x1: number, y: number): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone', thin: LEDGE_FACE.h });
  const top = ringY(T.rings + 1);
  return {
    width, height: T.height, spire: s,
    spawn: { x: Math.round(s1 + 60), floor: ringY(T.rings) },
    exit: { x: s.exitDoor!.x, floor: top },
    beats: [
      { name: 'the rings', x0: 0, x1: width, floors: Array.from({ length: T.rings + 1 }, (_, k) => shelf(0, width, ringY(k))) },
      {
        name: 'the look down', x0: s1, x1: s2,
        looks: [{ x0: Math.round(s1 + T.look.x0), x1: Math.round(s1 + T.look.x1), floor: ringY(T.rings), down: T.foot + T.look.below, say: T.say }],
        flags: [{ x: Math.round(s1 + 160), floor: ringY(T.rings) }],
      },
      {
        name: 'her ledge', x0: s2, x1: width,
        climbs: [{ x: Math.round(s2 + T.climb), top, bottom: ringY(T.rings) }],
        floors: [shelf(s2 + T.ledge.x0, s2 + T.ledge.x1, top)],
        feathers: [{ x: Math.round(s2 + T.feather.let), from: { x: Math.round(s2 + T.feather.from), y: top - T.feather.up }, to: { x: Math.round(s2 + T.feather.land), floor: top } }],
      },
    ],
  };
}
