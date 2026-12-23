/**
 * HE LEANS, AND THE ROW GOES (ENG-W6HERD for the lead, 12-23; roller.ts, pieces/rollerPiece.ts, direct/lay.ts Beat.rollers): 7-7's one question on one gray
 * toy: does a breath a row feel like leaning, or like waiting? `window.__play('7-85')` or `?fixture=lean`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 7's own config, drawn flat gray. No words, no fall that costs him, no clock.
 *
 *   row 1  the little one, along the level and off a small ledge, on to its bed. It does not wake
 *   row 2  the room (a gap in the floor, all in view): he hops over it to the big one, and leans that into the gap: a roller can be a floor
 *   row 3  the little one, over the big one's back, to its hollow (a fourth row, if he lets go on the way). The wall goes down
 *   The rows are long (4 to 5 s) so that he rolls a stone about twice as long as he leans on it asleep: a breath a row is only worth a long row.
 *   and the first mistake: the little one leaned on first bumps into the big one, or falls in the gap. It wakes, laughs, and trundles back to its bed
 */
import type { DirectLayout, Setting } from './lay.ts';

export const LEAN_TOY = '7-85';
const F = 1000;
export const LEAN_ROW = {
  width: 2560, height: 1400, spawn: 160, floor: F,
  /** the level he starts on: how high over the room, and where it ends */
  ledge: 60, edge: 1130,
  /** its bed is 135 px off the ledge: running off it he lands BEHIND it (at 62 he went out over its head, and hardly ever got behind it) */
  little: { x: 340, size: 52, bed: 1265 }, big: { x: 1385, size: 80 },
  gap: { x0: 1526, x1: 1610 }, hollow: 2110, gate: { x: 2200, w: 26, h: 290 }, exit: 2390,
} as const;

export function leanToyLayout(_s: Setting): DirectLayout {
  const T = LEAN_ROW, up = F - T.ledge;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: up }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [{
      name: 'he leans', x0: 0, x1: T.width,
      floors: [
        { x0: 0, x1: T.edge, y: up, style: 'moss_stone' },
        { x0: T.edge, x1: T.gap.x0, y: F, style: 'moss_stone' },
        { x0: T.gap.x0, x1: T.gap.x1, y: F + T.big.size, style: 'moss_stone' },
        { x0: T.gap.x1, x1: T.width, y: F, style: 'moss_stone' },
      ],
      rollers: [{
        way: 1,
        stones: [
          { id: 'little', x: T.little.x, floor: up, size: T.little.size, little: true, bed: { x: T.little.bed, floor: F } },
          { id: 'big', x: T.big.x, floor: F, size: T.big.size },
        ],
        holes: [{ x0: T.gap.x0, x1: T.gap.x1, top: F, foot: F + T.big.size, of: 'big' }],
        hollow: { x: T.hollow, of: 'little' },
        gate: { x: T.gate.x, w: T.gate.w, h: T.gate.h, floor: F },
      }],
    }],
  };
}
