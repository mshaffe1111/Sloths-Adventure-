/**
 * 5-9 "Table for One" (World 5's last stage before the Queen; the lead's page, direct-59.txt of 12-22; the drawn plan:
 * reference/qa-reports/DIRECT-59/PLAN.md): tiny rooms up the parlour stairs, one rule each. A miss puts him back at the room's door at once.
 *
 * BEING BUILT: only the rooms whose pieces this branch holds are laid (the two moonflower rooms and the empty one, between the foot and the top). The rest
 * come with the World 5 join. Not in the registry yet: nothing in the game reads this file.
 *
 * Each room is a function of its left side and its door's floor; `up` px over that floor is the way every height below is written.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { ROOM } from '../w5Rooms.ts';

type Pt = { x: number; y: number };
/** a place in a room: `dx` px from its left side, `up` px over its door's floor */
type At = { x: (dx: number) => number; y: (up: number) => number };
interface Made { name: string; /** how far its door out is over its door in */ rise: number; /** the box over and under the door's floor */ top: number; low: number; door?: number; sit?: 'wiggle'; beat: Partial<Beat> }

/** a room's way out stands this far inside its far side (px; the door is drawn on the line between two rooms) */
const OUT = 40;

/**
 * THE VIEW: three petals up to a door VIEW.door over the floor, more than his jump, his second jump and the lip's hoist together, and no bark
 * between to rest on or cheat from: with the light away nothing in the room gets him up there. `phase`: each petal's flower, by its breath
 */
const VIEW = { door: 226, floor: 102, up: [56, 112, 168], x: [148, 238, 328], w: 76 } as const;
const view = (name: string, flowers: ReadonlyArray<{ x: number; up: number; phase?: number; petals: readonly number[]; pool: [number, number] }>) => (a: At): Made => ({
  name, rise: VIEW.door, top: VIEW.door + 105, low: 60,
  beat: {
    floors: [ground(a, 0, VIEW.floor, 0), ground(a, 372, ROOM.w, VIEW.door)],
    moons: flowers.map((f) => ({
      x: a.x(f.x), floor: a.y(f.up), ...(f.phase ? { phase: f.phase } : {}), pool: { x0: a.x(f.pool[0]), x1: a.x(f.pool[1]) },
      steps: f.petals.map((k) => ({ x: a.x(VIEW.x[k]), y: a.y(VIEW.up[k]), w: VIEW.w, only: 'light' as const })),
    })),
  },
});
/** 7 one flower: up all three on one breath */
const oneFlower = view('7 the view, one flower', [{ x: 76, up: 0, petals: [0, 1, 2], pool: [90, ROOM.w] }]);
/** 8 two flowers, the second later than the first: he sets off as the first is already closing on him */
const twoFlowers = view('8 the view, two flowers', [{ x: 76, up: 0, petals: [0, 1], pool: [90, 290] }, { x: 428, up: VIEW.door, phase: 0.5, petals: [2], pool: [280, ROOM.w] }]);
/** 9 THE EMPTY ROOM: one soft chair in the middle, and nothing else at all. A sit holds him till he wiggles, and only then is he back at the
 *  door. STAND-IN until the join: the armchair's shape (two low arms and a seat, w5Chairs.ts DINING) in plain ground */
const empty = (a: At): Made => ({
  name: '9 the empty room', rise: 0, top: 320, low: 40, sit: 'wiggle',
  beat: { floors: [ground(a, 0, 158, 0), ground(a, 158, 188, 56), { ...ground(a, 188, 252, 34), soft: true }, ground(a, 252, 282, 56), ground(a, 282, ROOM.w, 0)] },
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
      rooms: [{ id, x0: c.x, x1, top: a.y(r.top), bottom: a.y(-r.low), door: { x: a.x(r.door ?? 30), floor: c.y }, out: { x: x1 - OUT, floor: a.y(r.rise) }, ...(r.sit ? { sit: r.sit } : {}) }],
    });
    rooms.push({ name: r.name, x0: c.x, x1 });
    c = { x: x1, y: a.y(r.rise) };
  };
  road('the foot of the stairs', 700, 500);
  room('view1', oneFlower);
  room('view2', twoFlowers);
  room('empty', empty);
  road('the top', 900, 200);
  return { layout: { width: c.x, height: HEIGHT, spawn: { x: 160, floor: FOOT }, exit: { x: c.x - 250, floor: c.y }, beats }, rooms };
}
