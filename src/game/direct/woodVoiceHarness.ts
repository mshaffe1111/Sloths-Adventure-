/**
 * "COME... WAIT!", 8-9 as a gray toy (ENG-W6BASKET; the lead's picks for World 8, 12-24): `window.__play('8-98')` or `?fixture=wood`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts
 * exempts *Harness.ts): it names its id. No heart to lose: what is lost is a little one, back to its leaf.
 *   A  one little one: a tap, it comes
 *   B  THE DANGER: a road that ends 180 px over the next, with one narrow step. Who runs off the edge lands hard, Dot talks, and the moth in the tree comes down on whoever is behind him
 *   C  THE TRICK: a moth asleep on their road, in a hollow log. It hears a hard landing: say it out here, and go through in there
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { WoodRow } from '../woodVoice.ts';

export const WOOD_TOY = '8-98';
const F = 900, G = F + 180;
export const WOOD_ONE = { up: F, low: G, edge: 1240, step: [1240, 1282], log: [2380, 2660], roof: G - 135, width: 3500 } as const;
export const WOOD_ONE_ROW: WoodRow = {
  kids: [{ x: 460, floor: F }], leaves: [{ x: 460, floor: F }, { x: 1040, floor: F }, { x: 1950, floor: G }, { x: 2860, floor: G }],
  moths: [{ x: 1700, floor: G - 330 }, { x: 2520, floor: G, road: true }], door: { x: 3260, floor: G },
};
export function woodToyLayout(_s: Setting): DirectLayout {
  const W = WOOD_ONE, style = 'moss_stone' as const;
  return {
    width: W.width, height: 1500, spawn: { x: 160, floor: F }, exit: { x: 3400, floor: G }, gray: true, dotAway: true,
    beats: [{
      name: 'one little one', x0: 0, x1: W.width, woodVoice: WOOD_ONE_ROW, flags: [{ x: 1000, floor: F }, { x: 1900, floor: G }],
      floors: [{ x0: 0, x1: W.edge, y: F, style }, { x0: W.step[0], x1: W.step[1], y: F + 90, style }, { x0: W.step[1], x1: W.width, y: G, style }, { x0: 1640, x1: 1760, y: G - 330, style, thin: 20 }, { x0: W.log[0], x1: W.log[1], y: W.roof - 260, style, thin: 260 }],
    }],
  };
}
