/**
 * THE LEAF OFF A RAISED STEP on one toy row (ENG-WIND job 2; 4-2's way back, the fence's door: a raised stone at a gap's lip):
 * `?fixture=step` or `window.__play('4-79')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its id. On 4-2's config (its look), at the toy's place in the game (mini 9: everyone there has the leaf, skills.ts skillGuaranteedAt).
 *
 *   A 'the lesson'     a long flat walk with Dot's leaf lesson, the game's own words (LEAF_TEACH: "Flick up, then keep your thumb on the
 *                      glass as you fall")
 *   B 'the step'       a raised stone at the gap's lip (STEP_ROW.stone: as tall as 4-2's fence), then a gap past any jump: only the leaf
 *                      crosses it; the far side a little lower. A miss lands soft on the moss deep under it, and a vine on the near wall
 *                      climbs him back up (never a life)
 *   C 'the far ledge'  a flag, the exit
 * Easy: the gap a little narrower (the mix: Easy softens, never removes).
 *
 * The leaf opens only on a hold that BEGAN with a flick (realPlay.ts jumpHold, the touch layer's rule on both drivers): walked off the stone,
 * a thumb that lands on the glass mid-fall opens nothing. Read by stepToy.test.ts (the bots' touches, both drivers) and by the page bot.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const STEP_TOY = '4-79';
/** where everything stands (x, and the floors' y): the tests and the page bot read them here */
export const STEP_ROW = {
  width: 3000, spawn: 160, exit: 2700, floor: 700, height: 1400,
  /** the raised stone at the lip: this wide, this tall over the floor (4-2's fence: 50) */
  stone: { w: 90, h: 50 },
  /** the gap's near edge and its width on Normal (past a double jump: the leaf toy's B), Easy `easier` px narrower; its far side `drop` lower */
  gap: { at: 1500, w: 360 }, easier: 20, drop: 60,
  /** the moss hollow this far under the far side, the vine on the near wall this far in */
  deep: 250, vineIn: 30,
} as const;

/** the gap as laid on a setting */
export function stepGap(setting: Setting): { x0: number; x1: number; near: number; far: number; hollow: number } {
  const T = STEP_ROW;
  const near = T.floor - T.stone.h, far = T.floor + T.drop;
  return { x0: T.gap.at, x1: T.gap.at + T.gap.w - (setting === 'easy' ? T.easier : 0), near, far, hollow: far + T.deep };
}

export function stepToyLayout(setting: Setting): DirectLayout {
  const T = STEP_ROW;
  const g = stepGap(setting);
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: g.far },
    beats: [
      {
        name: 'A the lesson', x0: 0, x1: g.x0 - T.stone.w,
        floors: [{ x0: 0, x1: g.x0 - T.stone.w, y: T.floor, style: 'moss_stone' }],
        says: [{ x: T.spawn + 120, text: LEAF_TEACH, teach: true }],
      },
      {
        name: 'B the step', x0: g.x0 - T.stone.w, x1: g.x1,
        floors: [
          { x0: g.x0 - T.stone.w, x1: g.x0, y: g.near, style: 'moss_stone' },
          // (the hollow: soft moss deep under the far side)
          { x0: g.x0, x1: g.x1, y: g.hollow, style: 'moss_stone' },
        ],
        climbs: [{ x: g.x0 + T.vineIn, top: g.near, bottom: g.hollow }],
      },
      {
        name: 'C the far ledge', x0: g.x1, x1: T.width,
        floors: [{ x0: g.x1, x1: T.width, y: g.far, style: 'moss_stone' }],
        flags: [{ x: g.x1 + 140, floor: g.far }],
      },
    ],
  };
}
