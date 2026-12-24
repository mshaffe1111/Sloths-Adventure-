/**
 * 8-3's MONKEYS in gray (ENG-W5E, the lead's brief of 12-24; reference/design/v2/w8-picks.md): "The monkeys are playing catch, and I'm the ball!" `window.__play('8-96')` or `?fixture=troop`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No words but one line.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const TROOP_TOY = '8-96';
const F = 1700;
const block = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style: 'moss_stone', thin });

/** THE LETTING GO ALONE: three monkeys up a tree, one side and the other, over one floor; off the third on to a bough and out */
export function troopAloneLayout(_s: Setting): DirectLayout {
  const x = 620, d = 236, y0 = F - 330;
  return {
    width: 1500, height: F + 300, spawn: { x: 180, floor: F }, exit: { x: 1280, floor: y0 - 340 }, gray: 'night', fall: 'heart',
    beats: [{
      name: 'three monkeys', x0: 0, x1: 1500,
      floors: [block(0, 1500, F, 300), block(890, 1500, y0 - 340, 40)],
      flags: [{ x: 330, floor: F }],
      troop: { monkeys: [{ x, y: y0, first: true }, { x: x + d, y: y0 - 200 }, { x, y: y0 - 400 }, { x: 995, y: y0 - 340, sits: 95 }] },
    }],
  };
}
