/**
 * 5-7 "Just for a Minute" (World 5's seventh stage; the lead's page, reference/handoffs/briefs-1222/direct-57.txt): the whole level, hand-made.
 * One idea: "a whole tree of hiding places, and everyone in it sat down for just a minute." The road goes UP one big tree: three ways up at
 * each storey (a net, a vine, boughs), each storey's bough crosses the trunk to the next three ways on the tree's other side.
 */
import type { Beat, Climb, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { NetRow } from './netLay.ts';

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
/** the tree: its two sides (the outer edge of each side's net), the ground, the world's height */
export const TREE57 = { left: 430, right: 3630, width: 4060, ground: 3900, height: 4150 } as const;
const PETAL = 34, DECK = 34, BOUGH = 30;
const span = (a: number, b: number) => (a < b ? { x0: a, x1: b } : { x0: b, x1: a });
const petal = (x: number, floor: number, up: number = PETAL): Row => ({ x, floor: floor - (up - PETAL), n: 1 });

/** the three ways up, measured inward (dx) from the net's outer edge: they stand within one upright screen. The net ends at the small deck's
 *  outer side, the vine and the boughs come up through it (a thin floor is hopped up through) */
export const WAYS = {
  net: 96, over: 70, vine: 150, long: 96,
  boughs: [[215, 330, 85], [325, 430, 170], [215, 320, 255]],
} as const;
interface Ways { floors: Floor[]; nets: NetRow[]; climbs: Climb[]; at: (dx: number) => number; y: number }
/** the ways from `foot` up `rise`, their net's outer edge at `o`, the storey going away on side `d` */
function ways(o: number, d: 1 | -1, foot: number, rise: number): Ways {
  const at = (dx: number) => o + d * dx, y = foot - rise, W = WAYS;
  return {
    at, y,
    floors: [...W.boughs.map(([a, b, up]) => ({ ...span(at(a), at(b)), y: foot - up, style: 'moss_stone' as const, thin: BOUGH }))],
    nets: [{ ...span(at(0), at(W.net)), top: y - W.over, bottom: foot }],
    climbs: [{ x: at(W.vine), top: y - 30, bottom: foot - 6 }],
  };
}

export function build57(s: Setting): { layout: DirectLayout } {
  const easy = s === 'easy', T = TREE57, beats: Beat[] = [];
  /** the last storey's height, and which side its road ends on */
  let foot: number = T.ground, d: 1 | -1 = 1;
  const G = (a: number, b: number, y: number): Floor => ({ ...span(a, b), y, style: 'moss_stone', thin: DECK });
  /** one storey: three ways up to it from the last, then its road across the tree (u from the ways' outer edge); `far`: where it ends */
  const storey = (name: string, rise: number, make: (at: (u: number) => number, y: number, far: number) => Partial<Beat>, o = d > 0 ? T.left : T.right, far = T.right - T.left) => {
    const w = ways(o, d, foot, rise), b = make(w.at, w.y, far);
    beats.push({ name, x0: 0, x1: T.width, ...b, floors: [...w.floors, ...(b.floors ?? [G(w.at(WAYS.long), w.at(far + 230), w.y)])], nets: [...w.nets, ...(b.nets ?? [])], climbs: [...w.climbs, ...(b.climbs ?? [])] });
    foot = w.y; d = d > 0 ? -1 : 1;
  };
  const f = (x: number, floor: number) => ({ x, floor });

  beats.push({ name: '0 the foot of the tree', x0: 0, x1: T.width, floors: [{ x0: 0, x1: T.width, y: T.ground, style: 'moss_stone' }] });
  const IN = WAYS.long, OUT = 230;
  /** the side a thing opens to: on (the way he walks) */
  const on = () => (d > 0 ? 'right' as const : 'left' as const);
  const row = (at: (u: number) => number, us: number[], y: number, up?: number) => us.map((u) => petal(at(u), y, up));

  // STOREY 1: the polite trolley, up a tree (the laugh); three boughs to a high road over it. Out past the foot's net, a hidden perch
  storey('1 a trolley, up a tree', 340, (at, y, far) => ({
    floors: [G(at(IN), at(far + OUT), y), G(at(950), at(1090), y - 85), G(at(1150), at(1290), y - 170), G(at(1350), at(2150), y - 255), G(at(-190), at(-80), y + 130)],
    trolleys: [{ ...span(at(1450), at(2050)), floor: y, id: 'tree' }],
    petals: [...row(at, [-135], y + 130), ...row(at, [600, 780], y), ...row(at, [1020], y - 85), ...row(at, [1220], y - 170), ...row(at, [1400, 1570, 1740, 1910, 2080], y - 255), ...row(at, [2350, 2520], y)],
    flags: [f(at(620), y), f(at(2550), y)],
  }));
  // STOREY 2: the first sleeper, down in a dip of the bough; a bough over him looks down on his cup
  storey('2 the first sleeper', 340, (at, y, far) => ({
    floors: [G(at(IN), at(1150), y), G(at(1150), at(2050), y + 55), G(at(2050), at(far + OUT), y), G(at(1300), at(1900), y - 130)],
    sleepers: [{ x: at(1600), floor: y + 55 }],
    petals: [...row(at, [640, 820, 1000], y), ...row(at, [1350, 1850], y - 130), ...row(at, [2150, 2320], y)],
    flags: [f(at(560), y), f(at(2500), y)],
  }));
  // STOREY 3: Dot's tug: the drawer is the step to the high road; the low road has the stump
  storey("3 Dot's tug", 340, (at, y, far) => ({
    floors: [G(at(IN), at(far + OUT), y), G(at(1157), at(2050), y - 210)],
    tugs: [{ kind: 'drawer', x: at(960), floor: y, side: on(), id: 'chest' }],
    stumps: [{ x: at(1650), floor: y, id: 'low' }],
    petals: [...row(at, [600, 780], y), ...row(at, [1220, 1390, 1560, 1730, 1900], y - 210), ...row(at, [2300, 2480], y)],
    flags: [f(at(560), y), f(at(2550), y)],
  }));
  // STOREY 4: a net goes along as well as up: the bough is broken, a net hangs over the break (a miss is the storey below)
  storey('4 along the net', 340, (at, y, far) => ({
    floors: [G(at(IN), at(1100), y), G(at(1420), at(2000), y - 45), G(at(2000), at(far + OUT), y)],
    nets: [{ ...span(at(1100), at(1420)), top: y - 130, bottom: y + 126 }],
    petals: [...row(at, [600, 780, 960], y), ...row(at, [1180], y, 40), ...row(at, [1340], y, 70), ...row(at, [1560, 1730], y - 45), ...row(at, [2200, 2380], y)], flags: [f(at(620), y), f(at(1880), y - 45)],
  }));
  // STOREY 5: the hiding place: a second bough slung under the road, a sleeper who hid to sit down, a stump beside him
  storey('5 the hiding place', 340, (at, y, far) => ({
    floors: [G(at(IN), at(1050), y), G(at(1210), at(1900), y - 40), G(at(2060), at(far + OUT), y), G(at(1000), at(2110), y + 165)],
    sleepers: [{ x: at(1700), floor: y + 165 }], stumps: [{ x: at(1420), floor: y + 165, id: 'hid' }],
    petals: [...row(at, [600, 780], y), ...row(at, [1130, 1980], y, 80), ...row(at, [1300, 1540, 1860], y + 165), ...row(at, [1400, 1700], y - 40), ...row(at, [2250, 2420], y)],
    flags: [f(at(620), y), f(at(2550), y)],
  }));
  // STOREY 6: THE TURN and THE CAMP: the same chest, the same ledge; she will not. The net and the vine both come down by the empty chair
  storey('6 the turn and the camp', 420, (at, y, far) => {
    const low = y + 230;
    return {
      floors: [G(at(IN), at(1180), y), G(at(1157), at(1500), y - 210), G(at(1180), at(2400), low), G(at(2400), at(2530), low - 77), G(at(2530), at(2660), low - 154), G(at(2660), at(far + OUT), y),
        G(at(780), at(1000), y - 330), G(at(1100), at(1300), y - 330), G(at(1560), at(1640), y - 60)],
      nets: [{ ...span(at(1180), at(1500)), top: y - 60, bottom: low }],
      climbs: [{ x: at(756), top: y - 330, bottom: y }],
      tugs: [{ kind: 'drawer', x: at(960), floor: y, side: on(), refuse: true, id: 'no' }],
      sleepers: [...[1350, 1530, 1910, 2090].map((u) => ({ x: at(u), floor: low, face: ((u < 1720) === (d > 0) ? 'right' : 'left') as 'left' | 'right' })), { x: at(1720), floor: low, face: 'left' as const, note: 'w5_note' }],
      petals: [...row(at, [600], y), ...row(at, [2800, 2960], y)],
      flags: [f(at(560), y), f(at(2760), y)],
    };
  });
  // STOREYS 7 and 8: on up, short; then the top bough
  storey('7 on up', 340, (at, y, fr) => ({ floors: [G(at(IN), at(700), y), G(at(840), at(fr + OUT), y - 40)], petals: [...row(at, [500, 640], y), ...row(at, [770], y, 80), ...row(at, [950], y - 40)], flags: [f(at(560), y)] }), T.left, 1500);
  storey('8 on up again', 340, (at, y, fr) => ({ floors: [G(at(IN), at(650), y), G(at(780), at(960), y + 40), G(at(1090), at(fr + OUT), y)], petals: [...row(at, [500], y), ...row(at, [870], y + 40)], flags: [f(at(520), y)] }), T.left + 1500, 1300);
  storey('9 the top bough', 340, (at, y, fr) => ({ floors: [G(at(IN), at(900), y), G(at(900), at(1500), y + 45), G(at(1500), at(fr + OUT), y)], petals: [...row(at, [500, 680], y), ...row(at, [1000, 1170, 1340], y + 45), ...row(at, [1700, 1880], y)], flags: [f(at(620), y)] }), T.left + 200, 2900);
  const x1 = beats[beats.length - 1].floors!.at(-1)!;
  return {
    layout: { width: T.width, height: T.height, spawn: f(T.left + 30, T.ground), exit: f(x1.x1 - 250, foot), flagsMet: true, beats },
  };
}
export const LEVEL_57: DirectLevel = { id: '5-7', layouts: [{ normal: build57('normal').layout, easy: build57('easy').layout }] };
