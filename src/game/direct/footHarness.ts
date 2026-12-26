/**
 * A STOREY 400 HIGH of the tower where you go one way and he goes the other (twoWays.ts, ENG-W6MUD; the shape is DIRECT-68's, 12-23), as a toy: `window.__play('7-43')` or
 * `?fixture=foot`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Rows only, no rule of its own.
 *
 *   the door      his friend sleeps standing beside his own low door. A knock, a breath, and he goes in by himself, and it shuts behind him
 *   his floor     takes him up as he is in, to where he will push from: his storeys lie between Pokey's, so that he is seen at the stone he pushes
 *   at the foot   the worn spot: he knocks, and is off up the small climb, two ledges, while his friend is still on his way to the wall
 *   the top       side by side: he looks down once, turns, and his friend is there; a breath, the moss, and the last door goes in
 *   at its end    the stone, out as he comes, if he did not linger to watch; without it nobody gets up, on Easy neither
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WaysRow } from '../twoWays.ts';

export const FOOT_TOY = '7-43';
const X0 = 440, G = 1400, x = (n: number) => X0 + n, y = (h: number) => G - h;
export const FOOT = { x0: X0, foot: G, x, y, width: 1500, height: 1700, low: [118, 200, 80], mid: [0, 98, 150], stone: [200, 300, 275], floor: [0, 150, 400], storey: 400, /** his friend, asleep; the low door; and where he pushes from */ friend: 236, door: 84, his: 240, /** the last door */ last: 588 } as const;
export const footRow = (_s: Setting): WaysRow => ({
  id: 'foot', x0: x(0), x1: x(640), foot: G, top: y(760),
  stands: [{ id: 'out0', x: x(FOOT.friend), floor: y(0), wall: x(300) }, { id: 'in0', x: x(510), floor: y(0), wall: x(340) }, { id: 'in1', x: x(510), floor: y(FOOT.his), wall: x(340) }, { id: 'in2', x: x(510), floor: y(FOOT.storey), wall: x(340) }],
  lifts: [{ id: 'inside', x0: x(460), x1: x(560), through: ['in0', 'in1', 'in2'] }],
  stones: [{ id: 'S', x0: x(FOOT.stone[0]), x1: x(FOOT.stone[1]), y: y(FOOT.stone[2]), from: 'right', spot: { x: x(272), floor: y(0), looks: 1 }, by: 'in1', climb: true }],
  treads: [{ id: 'up', x0: x(20), x1: x(80), floor: y(FOOT.storey), by: 'in1' }],
  changes: [{ from: 'out0', to: 'in0', past: x(352), side: 1, floor: y(0), foot: 'up', shut: { x0: x(300), x1: x(340), y: y(FOOT.door) } }], cracks: [], starts: 'out0', asleep: true, rests: [{ floor: y(FOOT.storey), at: 'in1' }], ends: { stand: 'in2', near: 90, door: { x: x(FOOT.last), edge: -1 } },
  dark: { x0: x(340), x1: x(640), y0: y(700), y1: y(0) },
});
export function footLayout(s: Setting): DirectLayout {
  const style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) }), ledge = (a: number, b: number, h: number) => box(a, b, y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  return {
    width: FOOT.width, height: FOOT.height, spawn: { x: x(-60), floor: G }, exit: { x: x(FOOT.last), floor: y(FOOT.storey) }, gray: true, endsSelf: true,
    beats: [{
      name: 'a storey 400 high', x0: 0, x1: FOOT.width,
      // (over the wall at the top a window: he hops in to his friend)
      floors: [box(-X0, FOOT.width - X0, G), wall(300, 340, FOOT.door, FOOT.storey), wall(300, 340, 540, 760), wall(640, 664, 0, 760), wall(-14, 0, 130, 1000), ledge(...FOOT.low), ledge(...FOOT.mid), ledge(...FOOT.floor), ledge(225, 300, FOOT.storey), ledge(340, 460, FOOT.his), ledge(560, 640, FOOT.his), ledge(340, 460, FOOT.storey), ledge(560, 640, FOOT.storey)],
      flags: [{ x: x(-90), floor: G }, { x: x(120), floor: y(FOOT.storey) }], twoWays: [footRow(s)],
    }],
  };
}
