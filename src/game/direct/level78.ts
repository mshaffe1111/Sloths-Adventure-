/**
 * 7-8, "You go one way, he goes the other": the tower (DIRECT-56, on DIRECT-68's plan and SCOUT-W7's page; the lead's rulings of 12-23). IN GRAY, and only its first storey: it is flown and
 * shown before the rest is laid, so 7-8 is not in the registry yet. The piece is twoWays.ts (ENG-W6MUD); nothing here is a rule.
 *
 * A storey is 400 high. Pokey knocks at the FOOT of a small climb, and the stone he called is out at the END of it: nobody stands at a wall and waits.
 *
 *   h 0     the spot, by the wall
 *   h 80    a plain ledge, at the far side
 *   h 150   a plain ledge, half-way back. Up from here is only air: the next floor is 250 over it
 *   h 275   his friend's stone. His friend stands half a storey over the spot (h 150), so the stone comes out at the height of his own arms
 *   h 400   the floor with the face. Trodden on, it sends his friend up after him
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WaysRow } from '../twoWays.ts';

/** x and h as in the plan: outside 0 to 300, the thick wall 300 to 340, inside 340 to 640; h up from the foot */
export const TOWER78 = { x0: 440, foot: 1000, storey: 400, width: 1500 } as const;
const x = (n: number) => TOWER78.x0 + n, y = (h: number) => TOWER78.foot - h;

export const FIRST: WaysRow = {
  id: 'first', x0: x(0), x1: x(640), foot: y(0), top: y(400),
  stands: [{ id: 'in0', x: x(510), floor: y(150), wall: x(340) }, { id: 'in1', x: x(510), floor: y(400), wall: x(340) }],
  lifts: [{ id: 'inside', x0: x(460), x1: x(560), through: ['in0', 'in1'] }],
  stones: [{ id: 'A', x0: x(200), x1: x(300), y: y(275), from: 'right', spot: { x: x(272), floor: y(0), looks: 1 }, by: 'in0', ahead: true }],
  treads: [{ id: 'one', x0: x(15), x1: x(75), floor: y(400), by: 'in0' }],
  changes: [], cracks: [], starts: 'in0',
  // (the first storey alone: it is done when both are up, each on his own side of the wall)
  ends: { stand: 'in1', near: 520 },
};

export function firstStorey(_s: Setting): DirectLayout {
  const style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) });
  const ledge = (a: number, b: number, h: number) => box(a, b, y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  return {
    width: TOWER78.width, height: TOWER78.foot + 340, spawn: { x: x(-120), floor: y(0) }, exit: { x: x(110), floor: y(400) }, gray: true,
    beats: [{
      name: 'the first storey', x0: 0, x1: TOWER78.width,
      floors: [
        box(-TOWER78.x0, TOWER78.width - TOWER78.x0, y(0)),
        wall(300, 340, 0, 640), wall(640, 664, 0, 640),
        // (the outer side, from over his head on: nobody hops past a ledge and off the tower)
        wall(-14, 0, 200, 640),
        ledge(0, 100, 80), ledge(110, 205, 150), ledge(0, 150, 400),
        // inside, round his lift
        ledge(340, 460, 150), ledge(560, 640, 150), ledge(340, 460, 400), ledge(560, 640, 400),
      ],
      flags: [{ x: x(-60), floor: y(0) }],
      petals: ([[50, 80], [160, 150], [250, 275]] as const).map(([a, h]) => ({ x: x(a), floor: y(h) - 52, n: 1 })),
      twoWays: [FIRST],
    }],
  };
}
