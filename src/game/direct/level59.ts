/**
 * 5-9 "Table for One" (World 5's last stage before the Queen; the lead's page, direct-59.txt of 12-22; the drawn plan:
 * reference/qa-reports/DIRECT-59/PLAN.md): tiny rooms up the parlour stairs, one rule each. A miss puts him back at the room's door at once.
 *
 * BEING BUILT: the whole stairwell is laid (WELL), rooms 7, 8 and 9 with their own pieces (9's chair a stand-in); every other room is plain steps
 * until the World 5 join brings its piece. Not in the registry yet: nothing in the game reads this file.
 *
 * Each room is a function of its left side and its door's floor; `up` px over that floor is the way every height below is written.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { ROOM } from '../w5Rooms.ts';

type Pt = { x: number; y: number };
/** a place in a room: `dx` px from its left side, `up` px over its door's floor */
export type At = { x: (dx: number) => number; y: (up: number) => number };
export interface Made { name: string; /** how far its door out is over its door in */ rise: number; /** the box over and under the door's floor */ top: number; low: number; door?: number; sit?: 'wiggle'; /** he leaves by the top: up from its last floor through the thin floor over it (both sides stay shut) */ up?: true; /** he comes in at the right and goes out at the left */ left?: true; /** its way-out ledge goes this far on into the next room, as that room's near floor */ over?: number; beat: Partial<Beat> }
/** `near`: it lays its own near floor (false: the room before has laid it) */
export type MakeRoom = (a: At, s: Setting, near: boolean) => Made;

/** a room's way out stands this far inside its far side (px; the door is drawn on the line between two rooms) */
const OUT = 40;

/**
 * THE VIEW: three petals up to a door VIEW.door over the floor, more than his jump, his second jump and the lip's hoist together, and no bark
 * between to rest on or cheat from: with the light away nothing in the room gets him up there. `phase`: each petal's flower, by its breath
 */
const VIEW = { door: 226, floor: 102, up: [56, 112, 168], x: [148, 238, 328], w: 76 } as const;
const view = (name: string, flowers: ReadonlyArray<{ x: number; up: number; phase?: number; petals: readonly number[]; pool: [number, number] }>) => (a: At, _s?: Setting, near = true): Made => ({
  name, rise: VIEW.door, top: VIEW.door + 105, low: 60,
  beat: {
    floors: [...(near ? [slab(a, 0, VIEW.floor, 0)] : []), slab(a, 372, ROOM.w, VIEW.door)],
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

export const ground = (a: At, x0: number, x1: number, up: number): Floor => ({ x0: a.x(x0), x1: a.x(x1), y: a.y(up), style: 'moss_stone' });
/** a floor of a room with other rooms under it: this deep, never down to the world's bed */
export const slab = (a: At, x0: number, x1: number, up: number, thin = 150): Floor => ({ ...ground(a, x0, x1, up), thin });
export const shelf = (a: At, x0: number, x1: number, up: number): Floor => ({ ...ground(a, x0, x1, up), thin: 24 });

/** `only`: just these rooms (a room played on its own while the level is being built) */
/** STAND-IN until the join (a left room stands over another room's way out: its floor is thin, or it would hang down into that door): plain steps up to the door where the room's own piece will be (`steps`: [x, up]), its door `door` px up */
const standIn = (name: string, door: number, steps: ReadonlyArray<[number, number]>, o: { left?: true; floor?: number; from?: number } = {}) => (a: At): Made => ({
  name: `${name} (plain steps stand in)`, rise: door, top: Math.max(200, door + 105), low: 10, ...(o.left ? { left: true as const, door: ROOM.w - 30 } : {}),
  beat: {
    floors: o.left
      ? [shelf(a, o.from ?? 330, ROOM.w, 0), ...steps.map(([x, up]) => shelf(a, x, x + 90, up)), ...(door ? [slab(a, 0, 76, door)] : [])]
      : [slab(a, 0, o.floor ?? 110, 0), ...steps.map(([x, up]) => shelf(a, x, x + 90, up)), ...(door ? [slab(a, 364, ROOM.w, door)] : [])],
  },
});

/** the level's lines, the lead's words, each held here only (they move to dotLinesData.ts, `say.5-9.*`, with the level's place in the registry) */
export const LINES_59 = {
  /** the long leap, where it is learned (the lead, 12-22 11:31 AM): a must, once, on both settings */
  leap: 'Jump, jump, then hold the leaf.',
} as const;

/** THE STAIRWELL (PLAN.md, plan/stairwell.jpg): where each stretch stands, its left side and its height over the foot. He climbs right to the first
 *  landing, back left over his own head, up the vine, out through a ceiling, and on up to the last table */
export const WELL = {
  /** what each such room's door meets (its height over the foot, as the stretch after it is written) */
  next: { seating: 325, same: 2381, last: 2863 } as Partial<Record<string, number>>,
  /** the golden orchid post before the last three rooms: its x, and its height over the foot */
  post: [4080, 2161],
  foot: 3300, height: 3600, width: 6530, spawn: 160, exit: 6350,
  seating: [1000, 105], cakes: [1440, 325], tune: [2200, 640], answer: [2200, 960], cloth: [1760, 1160], thirsty: [1760, 1500], view1: [2200, 1835], empty: [3290, 2121], same: [4210, 2161], view2: [4650, 2381], last: [5090, 2607],
} as const;
type RoomId = Exclude<keyof typeof WELL, 'next' | 'post' | 'foot' | 'height' | 'width' | 'spawn' | 'exit'>;

/** `pieces`: the rooms on their own pieces (level59Rooms.ts), once the join holds them */
export function build59(s: Setting, only?: readonly string[], pieces: Record<string, MakeRoom> = {}): { layout: DirectLayout; rooms: Array<{ name: string; x0: number; x1: number }> } {
  const beats: Beat[] = [], rooms: Array<{ name: string; x0: number; x1: number }> = [];
  const W = WELL;
  /** the room before has laid this one's near floor */
  let near = true;
  const put = (id: string, x0: number, floorY: number) => {
    const make = pieces[id] ?? ROOMS_59[id];
    const a: At = { x: (dx) => x0 + dx, y: (up) => floorY - up }, r = make(a, s, near), x1 = x0 + ROOM.w;
    near = !r.over;
    beats.push({
      name: r.name, x0, x1, ...r.beat,
      rooms: [{ id, x0, x1, top: a.y(r.top), bottom: a.y(-r.low), door: { x: a.x(r.door ?? 30), floor: floorY }, out: { x: r.left ? x0 + OUT : x1 - OUT, floor: a.y(r.rise), ...(r.up ? { up: true as const } : {}) }, ...(r.sit ? { sit: r.sit } : {}) }],
    });
    rooms.push({ name: r.name, x0, x1 });
    return { x: x1, y: a.y(r.rise) };
  };
  // (rooms on their own, between a plain foot and a plain top: how they are played while they are built)
  if (only) {
    let c: Pt = { x: 700, y: 1400 };
    beats.push({ name: 'the foot', x0: 0, x1: c.x, floors: [{ x0: 0, x1: c.x, y: c.y, style: 'moss_stone' }], flags: [{ x: 500, floor: c.y }] });
    for (const id of only) c = put(id, c.x, c.y);
    beats.push({ name: 'the top', x0: c.x, x1: c.x + 900, floors: [{ x0: near ? c.x : c.x + 100, x1: c.x + 900, y: c.y, style: 'moss_stone' }], flags: [{ x: c.x + 200, floor: c.y }] });
    return { layout: { width: c.x + 900, height: 1700, spawn: { x: 160, floor: 1400 }, exit: { x: c.x + 650, floor: c.y }, beats }, rooms };
  }
  /** a chair's ledge is lower on Easy, and room 10's and 11's doors stand at their own heights: everything after such a door moves with it */
  let less = 0;
  const y = (up: number) => W.foot - up + less;
  const g = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up), style: 'moss_stone' });
  /** a floor with a way under it: `thin` px deep */
  const t = (x0: number, x1: number, up: number, thin = 24): Floor => ({ ...g(x0, x1, up), thin });
  const flag = (x: number, up: number) => ({ x, floor: y(up) });
  const at = (id: RoomId) => {
    const out = put(id, W[id][0], y(W[id][1])).y;
    if (W.next[id]) less += out - y(W.next[id]!);
  };

  // (the stairs are broken twice: 125 px, then 145 px and higher, and a hollow under both. A fall is the climb back out, by a step at each gap's near side)
  beats.push({
    name: 'the broken stairs', x0: 0, x1: 1000,
    floors: [g(0, 390, 0), g(390, 515, -80), g(515, 660, 45), g(660, 730, -30), g(730, 805, -80), g(805, 1000, 105)], flags: [flag(900, 105)],
  });
  at('seating');
  at('cakes');
  beats.push({ name: 'the first landing', x0: 1880, x1: 2200, floors: [g(1880, 2040, 565), g(2040, 2200, 640)], flags: [flag(1960, 565)] });
  at('tune');
  // (up two steps at its far end, and back left along the bough over the way he came)
  beats.push({ name: 'the turn', x0: 2640, x1: 3120, floors: [g(2640, 2800, 840), g(2800, 2900, 900), g(2900, 3060, 960), g(3060, 3120, 1300), t(2640, 2830, 960)], flags: [flag(2980, 960)] });
  at('answer');
  at('cloth');
  beats.push({ name: 'the vine, and he turns again', x0: 1360, x1: 1760, floors: [t(1400, 1760, 1160, 120), t(1360, 1400, 1800, 760), t(1530, 1760, 1500)], climbs: [{ x: 1500, top: y(1500), bottom: y(1160) }], flags: [flag(1640, 1160)] });
  at('thirsty');
  // (over the whole of room 6, with a wall at its left end: turned the wrong way he meets it, never the drop back down)
  beats.push({ name: 'the floor above', x0: 1720, x1: 2200, floors: [t(1760, 2200, 1835), t(1720, 1760, 2060, 249)] });
  at('view1');
  // THE LEAP, LEARNED (the lead, 12-22: room 11's last leap must have been done once before, lower and without cost): 330 px across and 60 up, more
  // than two jumps carry him (about 290), well inside two jumps and the leaf; petals along its line. Under it a hollow: a miss is the climb back
  // by its near step. Its far wall is 220 up, over any jump, so the leap is the way on
  beats.push({
    name: 'the leap, learned', x0: 2640, x1: 3290,
    floors: [t(2640, 2800, 2061, 160), t(2800, 2880, 1981, 230), t(2880, 3130, 1901, 150), g(3130, 3290, 2121)], flags: [flag(2720, 2061)],
    petals: [[2850, 2190], [2930, 2235], [3010, 2240], [3090, 2205]].map(([x, up]) => ({ x, floor: y(up), n: 1 })),
    // (only at this height: the first turn passes under this same x, 1,100 px below)
    says: [{ x: 2665, text: LINES_59.leap, warn: true, band: [y(2061) - 40, y(2061) + 10] }],
  });
  at('empty');
  beats.push({ name: 'the golden post', x0: 3730, x1: 4210, floors: [g(3730, 3970, 2121), g(3970, 4210, 2161)], flags: [flag(3800, 2121)] }); // (the post at WELL.post, 280 px on: two rests stand 260 apart at least)
  at('same');
  // (the hard one, late: two flowers, right before the last room)
  at('view2');
  at('last');
  beats.push({ name: 'the last table', x0: 5530, x1: W.width, floors: [g(5530, 5670, 2863), g(5670, 5800, 2897), g(5800, 5930, 2931), g(5930, W.width, 2963)], flags: [flag(5600, 2863)] });
  return { layout: { width: W.width, height: W.height, spawn: { x: W.spawn, floor: y(0) }, exit: { x: W.exit, floor: y(2963) }, beats }, rooms };
}

/** every room by its id */
export const ROOMS_59: Record<string, MakeRoom> = {
  seating: standIn('1 seating', 220, [[140, 70], [250, 145]]),
  cakes: standIn('2 cakes', 240, [[140, 75], [250, 155]]),
  tune: standIn('3 a tune', 200, [[140, 65], [250, 130]]),
  answer: standIn('4 and its answer', 200, [[210, 65], [100, 130]], { left: true }),
  cloth: standIn('5 under the cloth', 0, [], { left: true, from: 0 }),
  thirsty: (a) => ({ name: '6 thirsty (plain steps stand in)', rise: 230, top: 334, low: 10, up: true, beat: { floors: [shelf(a, 0, 160, 0), slab(a, 160, 260, 75, 99), slab(a, 260, 360, 150, 174), slab(a, 360, ROOM.w, 230, 254)] } }),
  view1: oneFlower, view2: twoFlowers, empty,
  same: standIn('10 the same room', 220, [[140, 70], [250, 145]]),
  last: standIn('11 the last room', 256, [[140, 80], [250, 165]]),
};
