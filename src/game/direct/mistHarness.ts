/**
 * THE MIST'S FOOT from above, on one toy row (ENG-W4 job 1b; gorgeArt.ts 'mist', pieces/gorgePiece.ts): `window.__play('4-88')`, DEV
 * only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's).
 * A TALL world (4-1's kind: thousands of px), so the camera stands him high over the white and looks down at the band, its dense foot
 * and the fill under it, as 4-1 does at the hang, the creep catch and the hop catches (4-82's world is 1100 tall: its fill was off screen).
 *
 *   A 'the near ledge'  the floor he starts on, the white mist's band from just over it (its soft top over his ledge)
 *   B 'the far ledge'   past a hop gap, the same height: the exit
 *
 * Read by tools/inspect/mistFoot.mjs (the drawn check: what the real game drew under the band, upright and sideways).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const MIST_TOY = '4-88';
/** where everything stands (x, and the floors' y): the check and the stills read them here */
export const MIST_ROW = {
  width: 2400, height: 4400, floor: 3600, spawn: 200, gap: [1100, 1260] as const, exit: 2200,
  /** the mist band's top: 60 px over the ledges, so its soft top veils them and its dense body and foot lie under his feet */
  mistTop: 3540,
} as const;

export function mistToyLayout(_setting: Setting): DirectLayout {
  const T = MIST_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A the near ledge', x0: 0, x1: T.gap[1],
        floors: [{ x0: 0, x1: T.gap[0], y: T.floor, style: 'moss_stone' }],
        face: { x0: 0, x1: T.width, top: 0 },
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B the far ledge', x0: T.gap[1], x1: T.width,
        floors: [{ x0: T.gap[1], x1: T.width, y: T.floor, style: 'moss_stone' }],
      },
    ],
  };
}
