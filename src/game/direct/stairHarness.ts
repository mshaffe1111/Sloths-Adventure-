/**
 * THE WINDOW HE IS TAKEN UP BEHIND, AND THE LAST STAIR SIDE BY SIDE (twoWays.ts ChangeRow.up, WaysRow.ends.abreast; DIRECT-56's two wishes for 7-8, ENG-W78), as a toy: `window.__play('7-44')`
 * or `?fixture=stair`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Rows only, no rule of its own.
 *
 *   the window    they change sides at the foot; his friend is out, and his floor takes him up by itself: no face there
 *   the climb     the knock, two ledges, the stone he pushes, the floor with the face
 *   the stair     nothing to ask: his friend's floor comes up beside him, never higher than he has stood
 *   the top       a hop over the wall to his friend, and the last door
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { WaysRow } from '../twoWays.ts';

export const STAIR_TOY = '7-44';
const X0 = 440, G = 1700, x = (n: number) => X0 + n, y = (h: number) => G - h;
/** all as [from, to, height]: the climb, its stone, the floor with the face, the stair over it */
export const STAIR = { x0: X0, foot: G, x, y, width: 1500, height: 2000, low: [440, 522, 80], mid: [542, 640, 150], stone: [340, 440, 275], floor: [490, 640, 400], steps: [[385, 465, 480], [495, 580, 560], [390, 470, 640], [505, 590, 720]], top: 800, spot: 368, face: [565, 625], his: 240, friend: 258, last: 52 } as const;
export const stairRow = (_s: Setting): WaysRow => ({
  id: 'stair', x0: x(0), x1: x(640), foot: G, top: y(STAIR.top),
  stands: [{ id: 'in0', x: x(510), floor: y(0), wall: x(340) }, { id: 'out0', x: x(STAIR.friend), floor: y(0), wall: x(300) }, { id: 'out1', x: x(STAIR.friend), floor: y(STAIR.his), wall: x(300) }, { id: 'out2', x: x(STAIR.friend), floor: y(STAIR.top), wall: x(300) }],
  lifts: [{ id: 'outside', x0: x(225), x1: x(300), through: ['out0', 'out1', 'out2'] }],
  stones: [{ id: 'S', x0: x(STAIR.stone[0]), x1: x(STAIR.stone[1]), y: y(STAIR.stone[2]), from: 'left', spot: { x: x(STAIR.spot), floor: y(0), looks: -1 }, by: 'out1', climb: true }],
  treads: [{ id: 'up', x0: x(STAIR.face[0]), x1: x(STAIR.face[1]), floor: y(STAIR.floor[2]), by: 'out1' }],
  changes: [{ from: 'in0', to: 'out0', past: x(352), side: 1, floor: y(0), up: true, shut: { x0: x(300), x1: x(340), y: y(150) } }], cracks: [], starts: 'in0', rests: [{ floor: y(STAIR.floor[2]), at: 'out1' }],
  ends: { stand: 'out2', near: 90, door: { x: x(STAIR.last), edge: 1 }, abreast: true },
});
export function stairLayout(s: Setting): DirectLayout {
  const style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) }), ledge = (a: number, b: number, h: number) => box(a, b, y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  return {
    width: STAIR.width, height: STAIR.height, spawn: { x: x(-60), floor: G }, exit: { x: x(STAIR.last), floor: y(STAIR.top) }, gray: true, endsSelf: true,
    beats: [{
      name: 'the last stair', x0: 0, x1: STAIR.width,
      floors: [box(-X0, STAIR.width - X0, G), wall(300, 340, 150, STAIR.top), wall(640, 664, 0, 1100), wall(-14, 0, 200, 1100), ledge(...STAIR.low), ledge(...STAIR.mid), ledge(...STAIR.floor), ...STAIR.steps.map(([a, b, h]) => ledge(a, b, h)), ledge(340, 490, STAIR.top), ledge(0, 225, STAIR.his), ledge(0, 225, STAIR.top)],
      flags: [{ x: x(-90), floor: G }, { x: x(530), floor: y(STAIR.floor[2]) }], twoWays: [stairRow(s)],
    }],
  };
}
