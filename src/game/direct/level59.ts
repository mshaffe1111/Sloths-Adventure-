/**
 * 5-9 "Table for One" (World 5's last stage before the Queen; the lead's page, direct-59.txt of 12-22; the drawn plan:
 * reference/qa-reports/DIRECT-59/PLAN.md): tiny rooms up the parlour stairs, one rule each. A miss puts him back at the room's door at once.
 *
 * BEING BUILT: only the rooms whose pieces this branch holds are laid (the two moonflower rooms, between the foot and the top). The rest
 * come with the World 5 join. Not in the registry yet: nothing in the game reads this file.
 *
 * Each room is a function of its left side and its door's floor; `up` px over that floor is the way every height below is written.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { ROOM } from '../w5Rooms.ts';

type Pt = { x: number; y: number };
/** a place in a room: `dx` px from its left side, `up` px over its door's floor */
type At = { x: (dx: number) => number; y: (up: number) => number };
interface Made { name: string; /** how far its door out is over its door in */ rise: number; /** the box over and under the door's floor */ top: number; low: number; door?: number; beat: Partial<Beat> }

/** a room's way out stands this far inside its far side (px; the door is drawn on the line between two rooms) */
const OUT = 40;

/** 7 THE VIEW, one flower: a petal in its light, bark to rest on, a step only its shade has */
const oneFlower = (a: At): Made => ({
  name: '7 the view, one flower', rise: 190, top: 300, low: 60,
  beat: {
    floors: [ground(a, 0, 102, 0), shelf(a, 196, 284, 95), ground(a, 368, ROOM.w, 190)],
    moons: [{ x: a.x(76), floor: a.y(0), pool: { x0: a.x(90), x1: a.x(ROOM.w) }, steps: [{ x: a.x(148), y: a.y(45), w: 76, only: 'light' }, { x: a.x(325), y: a.y(143), w: 74, only: 'shade' }] }],
  },
});
/** 8 THE VIEW, two flowers, half a breath apart: one breathes in as the other breathes out; the bark between is where he changes */
const twoFlowers = (a: At): Made => ({
  name: '8 the view, two flowers', rise: 190, top: 300, low: 60,
  beat: {
    floors: [ground(a, 0, 102, 0), shelf(a, 196, 284, 95), ground(a, 368, ROOM.w, 190)],
    moons: [
      { x: a.x(76), floor: a.y(0), pool: { x0: a.x(90), x1: a.x(200) }, steps: [{ x: a.x(148), y: a.y(45), w: 76, only: 'light' }] },
      { x: a.x(428), floor: a.y(190), phase: 0.5, pool: { x0: a.x(280), x1: a.x(ROOM.w) }, steps: [{ x: a.x(325), y: a.y(143), w: 74, only: 'light' }] },
    ],
  },
});

const ground = (a: At, x0: number, x1: number, up: number): Floor => ({ x0: a.x(x0), x1: a.x(x1), y: a.y(up), style: 'moss_stone' });
const shelf = (a: At, x0: number, x1: number, up: number): Floor => ({ ...ground(a, x0, x1, up), thin: 24 });

/** `only`: just these rooms (a room played on its own while the level is being built) */
export function build59(_s: Setting, only?: readonly string[]): { layout: DirectLayout; rooms: Array<{ name: string; x0: number; x1: number }> } {
  const beats: Beat[] = [], rooms: Array<{ name: string; x0: number; x1: number }> = [];
  const FOOT = 1400, HEIGHT = FOOT + 300;
  let c: Pt = { x: 0, y: FOOT };
  const at = (): At => { const o = c; return { x: (dx) => o.x + dx, y: (up) => o.y - up }; };
  const road = (name: string, len: number, flag?: number) => {
    const a = at();
    beats.push({ name, x0: c.x, x1: c.x + len, floors: [ground(a, 0, len, 0)], flags: flag === undefined ? [] : [{ x: a.x(flag), floor: c.y }] });
    c = { x: c.x + len, y: c.y };
  };
  const room = (id: string, make: (a: At) => Made) => {
    if (only && !only.includes(id)) return;
    const a = at(), r = make(a), x1 = c.x + ROOM.w;
    beats.push({
      name: r.name, x0: c.x, x1, ...r.beat,
      rooms: [{ id, x0: c.x, x1, top: a.y(r.top), bottom: a.y(-r.low), door: { x: a.x(r.door ?? 30), floor: c.y }, out: { x: x1 - OUT, floor: a.y(r.rise) } }],
    });
    rooms.push({ name: r.name, x0: c.x, x1 });
    c = { x: x1, y: a.y(r.rise) };
  };
  road('the foot of the stairs', 700, 500);
  room('view1', oneFlower);
  room('view2', twoFlowers);
  road('the top', 900, 200);
  return { layout: { width: c.x, height: HEIGHT, spawn: { x: 160, floor: FOOT }, exit: { x: c.x - 250, floor: c.y }, beats }, rooms };
}
