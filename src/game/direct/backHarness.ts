/**
 * THE WAY BACK on one toy row (ENG-42A P8; 4-2 The Falls in World 4's mix: "the low road ends at rock; a vine up; the way on is back, left,
 * along the high path over the same gaps, now doors"): `window.__play('4-89')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look), at the toy's place (mini 9: the leaf).
 * A loop (DirectLayout.flagsMet: flags taken in the order he meets them):
 *   A 'the low road'   east along the low path, under the high path's shelves and its gaps, to the rock where it ends
 *   B 'the vine up'    a vine up the rock's face to the high path
 *   C 'the high path'  back west along the shelves; each gap a step down and too wide for any jump: the leaf crosses it. A miss is soft:
 *                      down onto the low road, and back round by the vine. The shrine at the west end of the high path
 * Read by backRow.test.ts (the level check with and without the leaf) and tools/inspect/fallsBots.ts (the bots: they glide the gaps and
 * turn back for the high path).
 */
import type { DirectLayout, Setting } from './lay.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const BACK_TOY = '4-89';
export const BACK_ROW = {
  width: 3400, spawn: 160, low: 900,
  /** the high path's shelves, east to west (x0, x1, top), each `thin` deep; Easy takes `easier` px off each gap (the east end of the
   *  shelf west of it moves east) */
  shelves: [{ x0: 2440, x1: 3020, y: 500 }, { x0: 1480, x1: 2080, y: 560 }, { x0: 0, x1: 1080, y: 620 }],
  thin: 40, easier: 20,
  /** the vine up (24 px off the shelf's east end) and the rock where the low road ends (its face, its top level with the first shelf) */
  vine: 3044, rock: 3068,
  exit: 300,
} as const;

export function backToyLayout(setting: Setting): DirectLayout {
  const T = BACK_ROW;
  const e = setting === 'easy' ? T.easier : 0;
  const S = T.shelves.map((s, i) => ({ ...s, x1: i > 0 ? s.x1 + e : s.x1 }));
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: S[2].y }, flagsMet: true,
    beats: [
      {
        name: 'A the low road', x0: 0, x1: T.rock,
        floors: [{ x0: 0, x1: T.rock, y: T.low, style: 'moss_stone' }],
        flags: [{ x: 1300, floor: T.low }],
        says: [{ x: T.spawn + 120, text: LEAF_TEACH, teach: true }],
      },
      {
        name: 'B the vine up', x0: T.rock, x1: T.width,
        floors: [{ x0: T.rock, x1: T.width, y: S[0].y, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: S[0].y, bottom: T.low }],
      },
      {
        name: 'C the high path', x0: 0, x1: T.rock,
        floors: S.map((s) => ({ x0: s.x0, x1: s.x1, y: s.y, style: 'moss_stone' as const, thin: T.thin })),
        flags: [{ x: S[0].x1 - 200, floor: S[0].y }, { x: S[1].x1 - 200, floor: S[1].y }, { x: S[2].x1 - 200, floor: S[2].y }],
      },
    ],
  };
}
