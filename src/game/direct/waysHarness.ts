/**
 * YOU GO ONE WAY, HE GOES THE OTHER, as a toy (ENG-W6MUD; twoWays.ts, pieces/waysPiece.ts, direct/lay.ts Beat.twoWays): `window.__play('7-96')` or `?fixture=ways`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Gray, on World 7's config. SCOUT-W7's plan (reference/design/v2/w7-toys.md, part 1); nothing of
 * 7-8 is laid by it. Its x and its heights h are the plan's: 640 wide, outside 0 to 300, the wall 300 to 340, inside 340 to 640; h up from the foot
 *
 *   1        he inside, Pokey outside: the stone, the ledge, the face, his lift
 *   2        the spot is over a cracked tile: knock, and be off; at the top of it the wind blows him off the face, and he has to stay on it for one breath
 *   window   they change sides, and it shuts: the next worn spot is on its shutter
 *   3        Pokey inside, he outside, two floors high: a knock while he is still on his way up is kept
 *   the top  he comes up beside the wall's end; Pokey hops over to him
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WaysRow } from '../twoWays.ts';

export const WAYS_TOY = '7-96';
const X0 = 440, G = 1560, x = (n: number) => X0 + n, y = (h: number) => G - h;
export const TOWER = { x0: X0, foot: G, x, y, width: 1500, height: 1900, spawn: 50, exit: 172 } as const;

export const WAYS_ROW: WaysRow = {
  id: 'tower', x0: x(0), x1: x(640), foot: G, top: y(960),
  stands: [
    { id: 'in0', x: x(510), floor: y(0), wall: x(340) }, { id: 'in1', x: x(510), floor: y(240), wall: x(340) }, { id: 'in2', x: x(510), floor: y(480), wall: x(340) },
    { id: 'out2', x: x(258), floor: y(480), wall: x(300) }, { id: 'out3', x: x(258), floor: y(720), wall: x(300) }, { id: 'out4', x: x(246), floor: y(960), wall: x(300) },
  ],
  lifts: [{ id: 'inside', x0: x(460), x1: x(560), through: ['in0', 'in1', 'in2'] }, { id: 'sill', x0: x(225), x1: x(300), through: ['out2', 'out3', 'out4'] }],
  stones: [
    { id: 'A', x0: x(200), x1: x(300), y: y(125), from: 'right', spot: { x: x(272), floor: y(0), looks: 1 }, by: 'in0' },
    { id: 'B', x0: x(200), x1: x(300), y: y(365), from: 'right', spot: { x: x(272), floor: y(240), looks: 1 }, by: 'in1' },
    { id: 'C', x0: x(340), x1: x(440), y: y(605), from: 'left', spot: { x: x(368), floor: y(480), looks: -1 }, by: 'out2' },
    { id: 'D', x0: x(340), x1: x(440), y: y(845), from: 'left', spot: { x: x(368), floor: y(720), looks: -1 }, by: 'out3' },
  ],
  treads: [
    { id: 'one', x0: x(15), x1: x(75), floor: y(240), by: 'in0' }, { id: 'two', x0: x(60), x1: x(120), floor: y(480), by: 'in1', hold: true },
    { id: 'three', x0: x(560), x1: x(630), floor: y(720), by: 'out2' }, { id: 'four', x0: x(560), x1: x(630), floor: y(960), by: 'out3' },
  ],
  changes: [{ from: 'in2', to: 'out2', past: x(352), side: 1, floor: y(480), shut: { x0: x(300), x1: x(340), y: y(610) } }],
  cracks: [{ x0: x(212), x1: x(300), y: y(240) }],
  starts: 'in0', ends: { stand: 'out4', near: 90 },
  // (only on the ledge with the face, and past its end: a strip without wind there was a place to stand off the face for ever)
  winds: [{ x0: x(0), x1: x(185), floor: y(480), high: 120, dir: -1, speed: 45 }],
  dark: { x0: x(340), x1: x(640), y0: y(1300), y1: y(480) },
};

/** the row a setting plays (the lead, 12-23). Easy: the sill at the second spot is plain stone, so that whoever lands there and thinks first may; Normal: it is the cracked tile, and the wind blows a third stronger */
export const waysRow = (s: Setting): WaysRow => (s === 'easy' ? { ...WAYS_ROW, cracks: [] } : { ...WAYS_ROW, winds: WAYS_ROW.winds!.map((w) => ({ ...w, speed: 60 })) });

export function waysToyLayout(s: Setting): DirectLayout {
  const style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) });
  /** a ledge he comes up through; the wall between two heights */
  const ledge = (a: number, b: number, h: number) => box(a, b, y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  return {
    width: TOWER.width, height: TOWER.height, spawn: { x: x(TOWER.spawn), floor: G }, exit: { x: x(TOWER.exit), floor: y(960) }, gray: true,
    beats: [{
      name: 'you go one way, he goes the other', x0: 0, x1: TOWER.width,
      floors: [
        box(-X0, TOWER.width - X0, G),
        // the thick wall, a window in it at h 480; the wall on the right
        wall(300, 340, 0, 480), wall(300, 340, 610, 960), wall(640, 664, 0, 1300),
        // (a pole up the outer side, and one at the end of the top ledge: two hops with the thumb held carried him clean over a ledge and off it)
        wall(-14, 0, 216, 720), wall(86, 100, 936, 1200),
        // outside: the first ledge (over the gap from it the tile with the second spot), the second ledge, the last one
        ledge(0, 150, 240), ledge(0, 150, 480), ledge(100, 225, 960), ...(s === 'easy' ? [ledge(212, 300, 240)] : []),
        // inside, round his lift: floors at 240 and 480; then Pokey's landings and the sill with the last spot
        ledge(340, 460, 240), ledge(560, 640, 240), ledge(340, 460, 480), ledge(560, 640, 480), ledge(500, 640, 720), ledge(340, 390, 720), ledge(480, 640, 960),
      ],
      flags: [{ x: x(110), floor: G }],
      // (a petal for each breath he has to wait: at the ledge's far end, a hop up, while the second stone is on its way; and after each face over the way to the next thing)
      petals: ([[24, 240], [192, 240], [188, 480], [445, 720], [410, 960]] as const).map(([a, h], k) => ({ x: x(a), floor: y(h) - (k ? 52 : 74), n: 1 })),
      twoWays: [waysRow(s)],
    }],
  };
}
