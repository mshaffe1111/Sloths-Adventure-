/**
 * WHOEVER SPEAKS, EVERYBODY COMES: 8-9 as a gray toy (ENG-W6BASKET; the lead's picks for World 8, 12-24): `window.__play('8-98')` or `?fixture=wood`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. No heart to lose: what is lost is a little one, back to its leaf.
 *   A  HIS CALL: a tap, and the little one runs to where he called, and sits. It never follows
 *   B  UP ON SOMETHING: a moth asleep on their road, in a hollow log. Called on the ground it comes down on the little one. Called from the step before the log it sits up there, and the little one under it; he is over the
 *      log meanwhile, and calls again from the branch beyond: the road is empty, and the little one runs through. THE DANGER: off that branch it is 190 px. By the step it is quiet; straight down, and Dot says the next
 *      word, on the ground, among them
 *   C  THE FAR BRANCH: too far for one hop, and too far for his voice. He lands hard on it, and she calls them for him. THE TRICK
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WoodRow } from '../woodVoice.ts';

export const WOOD_TOY = '8-98';
const F = 900, UP = 190, STEP = 95;
export const WOOD_ONE = { floor: F, up: F - UP, logs: [1660, 2980], half: 80, before: 180, branch: [1830, 1960], step: [2015, 2100], far: [3300, 3450], down: [3510, 3595], width: 3860 } as const;
export const WOOD_ONE_ROW: WoodRow = {
  kids: [{ x: 460, floor: F }], leaves: [{ x: 460, floor: F }, { x: 1000, floor: F }, { x: 2330, floor: F }], moths: WOOD_ONE.logs.map((x) => ({ x, floor: F })), door: { x: 3560, floor: F },
};
export function woodToyLayout(_s: Setting): DirectLayout {
  const W = WOOD_ONE, style = 'moss_stone' as const, thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: F - up, style, thin: 20 }), log = (x: number): Floor[] => [{ x0: x - W.half, x1: x + W.half, y: F - UP, style, thin: 52 }, thin(x - W.before - 42, x - W.before + 42, STEP)];
  return {
    width: W.width, height: 1400, spawn: { x: 160, floor: F }, exit: { x: 3740, floor: F }, gray: true, dotAway: true,
    beats: [{
      name: 'whoever speaks', x0: 0, x1: W.width, woodVoice: WOOD_ONE_ROW, flags: [{ x: 1060, floor: F }, { x: 2390, floor: F }],
      floors: [{ x0: 0, x1: W.width, y: F, style }, ...W.logs.flatMap(log), thin(W.branch[0], W.branch[1], UP), thin(W.step[0], W.step[1], STEP), thin(W.far[0], W.far[1], UP), thin(W.down[0], W.down[1], STEP)],
    }],
  };
}
