/**
 * 8-3 "LONG SWINGS" (World 8; ENG-W5E; reference/design/v2/w8-3-level.md with the lead's rulings of 12-24 and 12-25): the monkeys are playing catch, and he is the ball. One sentence: hang, and flick up when somebody
 * holds out her hands. They throw him across the night; the other troop, the pale ones, throws him back; four of them let go with him, all at once, and fly past the moon; and at the end it is his turn to throw.
 * Laid by troopHarness.ts troopLevelLayout, painted by troopPaint.ts (it has a night of its own: none of the world's scenery stands in it).
 *   What opens the end: the shrine, with nothing counted. The third star: he let no little one fall (BabiesPiece.star). No clock behind it (stagePlan.ts untimed).
 *   A fall: a heart, never twice at the same bough, none in the first climb; he is set down on the last bough he stood on (TroopPiece.sets). No water under it: directLevel83.test.ts drops him everywhere.
 */
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';
import { troopLevelLayout } from './troopHarness.ts';

/** the painted level: Dot says its few words, and nothing of it is gray */
export const troopPainted = (s: Setting): DirectLayout => {
  const l = troopLevelLayout(s);
  return { ...l, gray: undefined, beats: l.beats.map((b) => ({ ...b, ...(b.troop ? { troop: { ...b.troop, level: true as const } } : {}), ...(b.babies ? { babies: { ...b.babies, level: true as const } } : {}) })) };
};
export const LEVEL_83: DirectLevel = { id: '8-3', layouts: [{ normal: troopPainted('normal'), easy: troopPainted('easy') }] };
