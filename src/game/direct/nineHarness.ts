/**
 * 7-8's STOREY 9 ALONE, in gray (DIRECT-68; reference/qa-reports/DIRECT-78/PLAN.md): the place he judges a breath ahead. `?fixture=nine`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. The rule is ENG-W6MUD's (twoWays.ts); x is the tower's, outside 0 to 300, the wall 300 to 340, inside 340 to 640; h up from the foot.
 *
 *   the ledge   he looks: a worn spot on the wall by the first cracked tile, two more tiles, a gap in the steps where a stone belongs, and his friend behind the wall
 *   the knock   from the first tile, and the stone comes a breath later, two tiles further up. Who runs is there before it, and his tile goes; who stands is on a tile too long
 *   the ledge   up there a face, plain and calm: nothing is asked for a breath (the lead, 12-23)
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WaysRow } from '../twoWays.ts';

export const NINE_TOY = '7-158';
const X0 = 440, G = 1400, x = (n: number) => X0 + n, y = (h: number) => G - h;
export const NINE = { x0: X0, foot: G, x, y, width: 1500, height: 1700, /** the three tiles, from x to x, at h */ tiles: [[212, 300, 110], [65, 150, 180], [160, 250, 240]] as const, stone: [200, 300, 365] as const, ledge: [0, 150, 480] as const, /** a fall from higher than this costs a heart on Normal (px) */ pays: 120 } as const;

export const nineRow = (s: Setting): WaysRow => ({
  id: 'nine', x0: x(0), x1: x(640), foot: G, top: y(720),
  stands: [{ id: 'in1', x: x(510), floor: y(240), wall: x(340) }, { id: 'in2', x: x(510), floor: y(480), wall: x(340) }],
  lifts: [{ id: 'inside', x0: x(460), x1: x(560), through: ['in1', 'in2'] }],
  stones: [{ id: 'S', x0: x(NINE.stone[0]), x1: x(NINE.stone[1]), y: y(NINE.stone[2]), from: 'right', spot: { x: x(272), floor: y(NINE.tiles[0][2]), looks: 1 }, by: 'in1', ahead: true }],
  treads: [{ id: 'up', x0: x(30), x1: x(90), floor: y(480), by: 'in1' }],
  changes: [],
  // (Normal: the first and the third, both cracked, and nothing between them. From his knock the stone takes 2.2 s, and both tiles and the hop hold about 2.7: half a second to judge it in.
  //  Easy: a step of plain stone between them, the first one plain as well; only the last is cracked)
  cracks: NINE.tiles.filter((_, i) => i === 2 || (s === 'normal' && i === 0)).map(([a, b, h]) => ({ x0: x(a), x1: x(b), y: y(h) })),
  starts: 'in1', ends: { stand: 'in2', near: 90 },
  dark: { x0: x(340), x1: x(640), y0: y(720), y1: y(0) },
});

export function nineLayout(s: Setting): DirectLayout {
  const style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) });
  const ledge = (a: number, b: number, h: number) => box(a, b, y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0), [t1, t2] = NINE.tiles;
  return {
    width: NINE.width, height: NINE.height, spawn: { x: x(60), floor: G }, exit: { x: x(610), floor: y(480) }, gray: true,
    beats: [{
      name: 'storey 9: a breath ahead', x0: 0, x1: NINE.width,
      floors: [
        box(-X0, NINE.width - X0, G), wall(300, 340, 0, 480), wall(300, 340, 610, 720), wall(640, 664, 0, 720), wall(-14, 0, 0, 900),
        ledge(...NINE.ledge), ledge(225, 300, 480), ...(s === 'easy' ? [ledge(...t1), ledge(...t2)] : []),
        ledge(340, 460, 240), ledge(560, 640, 240), ledge(340, 460, 480), ledge(560, 640, 480),
      ],
      flags: [{ x: x(110), floor: G }],
      // (one heart under it; it comes again after each second fall that cost him one: the lead, 12-23)
      hearts: [{ x: x(30), floor: G }],
      missFloors: [{ x0: x(0), x1: x(300), y: G, from: NINE.pays, heart: { x: x(30), every: 2 } }],
      twoWays: [nineRow(s)],
    }],
  };
}
