/**
 * 5-7 "Just for a Minute" (World 5's seventh stage; the lead's page, reference/handoffs/briefs-1222/direct-57.txt, and his GO and changes of
 * 12-22): the whole level, hand-made. One idea: "a whole tree of hiding places, and everyone in it sat down for just a minute."
 *
 * The road goes UP one big tree. Each storey's road crosses the trunk to the ways up at its far end, so the road folds back and the pink bell
 * over the camp (in sight from the first screen) changes sides as he climbs. No two storeys have one shape, no two climbs offer one choice,
 * and the tree tapers: wide at its foot, narrow at its top. Heights below are px over the ground.
 *
 *   0 THE FOOT          net, vine and boughs on the first screen; only the net's view shows the hidden perch beside it
 *   1 THE FORK          a polite trolley, up a tree: under the high road or over it
 *   2 THE SAG           the bough hangs low in the middle, where the first sleeper sat; a bough runs straight over him
 *   3 BROKEN IN THREE   Dot's tug: the drawer is the step to the high road; the low road has the stump
 *   4 THE STAIR         up a stair, and along a net over the break at its top
 *   5 THE KNOT          over the knot in the trunk, or under it: a sleeper who hid to sit down, the second stump
 *   6 THE TURN, THE CAMP  storey 3's picture again (the chest, the ribbon, the ledge), and Dot will not: the quiet ways, the net behind the
 *                       sleepers and the vine over them, both come down by the empty chair
 *   7, 8 ON UP          short; no words
 *   9 THE TOP BOUGH     out over the valley
 */
import type { Beat, Climb, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { NetRow } from './netLay.ts';

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
/** the world: its ground, its size, and where the first ways stand (their outer edge) */
export const TREE57 = { left: 420, width: 3800, ground: 4500, height: 4750, trunk: 1900 } as const;
const PETAL = 34, DECK = 34, BOUGH = 30;
/** a road runs on this far past the ways at its end, so a step off their outer side lands on it, never at the tree's foot */
const OUT = 230;
/** the arch in the trunk at the camp: this high over its floor */
const ARCH = 190;

/** a floor as the level writes it: from, to (px along the storey from its start) and how high over the storey's own line */
type Seg = readonly [number, number, number];
/** THE WAYS UP: each measured inward from the ways' outer edge (under 0: outside it) and up from their foot */
interface WaysRow { rise: number; /** the storey's road starts here */ from: number; nets?: Array<readonly [number, number, number]>; vines?: Array<readonly [number, number, number]>; boughs?: Seg[] }
const NET_OVER = 70;
const WAYS: WaysRow[] = [
  // 1 all three, side by side: the net, the vine, the boughs
  { rise: 340, from: 96, nets: [[0, 96, 0]], vines: [[150, 0, 340]], boughs: [[215, 330, 85], [325, 430, 170], [215, 320, 255]] },
  // 2 the vine; and a net round the outside, off the ground, for who walks on past it
  { rise: 480, from: 0, nets: [[-100, 0, 80]], vines: [[80, 0, 480]] },
  // 3 boughs, and a net that starts a hop up
  { rise: 340, from: 96, nets: [[0, 96, 80]], boughs: [[165, 290, 85], [300, 410, 170], [170, 290, 255]] },
  // 4 two vines with a perch between, or a stair of boughs
  { rise: 400, from: 0, vines: [[230, 0, 200], [110, 200, 400]], boughs: [[60, 206, 200], [310, 420, 85], [440, 550, 165], [320, 430, 245], [440, 550, 325]] },
  // 5 the long climb: a long net, or the boughs round the knot
  { rise: 480, from: 128, nets: [[0, 128, 0]], boughs: [[200, 330, 85], [345, 460, 170], [200, 320, 255], [345, 460, 335], [200, 320, 412]] },
  // 6 the vine inside, the boughs up the outside
  { rise: 500, from: 0, vines: [[90, 0, 500]], boughs: [[-215, -115, 85], [-100, -10, 170], [-215, -115, 255], [-100, -10, 340], [-215, -115, 422]] },
  // 7 a wide net or the vine (this high: no jump off the camp's high boughs reaches its road)
  { rise: 560, from: 160, nets: [[0, 160, 0]], vines: [[225, 0, 560]] },
  // 8 narrow boughs, or a net a hop up
  { rise: 340, from: 96, nets: [[0, 96, 80]], boughs: [[170, 260, 85], [300, 385, 170], [180, 265, 255]] },
  // 9 all three once more, as at the foot
  { rise: 340, from: 96, nets: [[0, 96, 0]], vines: [[150, 0, 340]], boughs: [[215, 305, 85], [335, 420, 170], [220, 310, 255]] },
];

const span = (a: number, b: number) => (a < b ? { x0: a, x1: b } : { x0: b, x1: a });
const f = (x: number, floor: number) => ({ x, floor });

export interface Marks57 { storeys: Array<{ name: string; y: number; from: number; to: number; roads: Seg[]; high: Seg[] }>; bell: Pt; exit: Pt }

export function build57(s: Setting): { layout: DirectLayout; marks: Marks57 } {
  const easy = s === 'easy', T = TREE57, beats: Beat[] = [], marks: Marks57 = { storeys: [], bell: { x: 0, y: 0 }, exit: { x: 0, y: 0 } };
  let foot: number = T.ground, d: 1 | -1 = 1, o: number = T.left;
  /** what a storey's maker is handed: a place along it, a height over its line, and the rows made from them */
  interface At {
    x(u: number): number; y(h: number): number; on: 'left' | 'right'; back: 'left' | 'right';
    /** petals over the road at each u (over a gap: over the last floor before it), `up` px high; `hi`: over the high road */
    pet(us: number[], up?: number): Row[]; hi(us: number[], up?: number): Row[];
    /** a ring of petals round a stump's secret, over its top from foot to foot */
    ring(u: number, h: number): Row[];
    flag(...us: number[]): Array<{ x: number; floor: number }>;
  }
  /** a storey `len` long: the ways up to it, its `roads` (the way on) and its `high` roads (a second way), and what stands on them */
  const storey = (name: string, len: number, roads: Seg[], high: Seg[], make: (q: At) => Partial<Beat>) => {
    const w = WAYS[beats.length - 1], o0 = o, d0 = d, foot0 = foot, line = foot - w.rise;
    const x = (u: number) => o0 + d0 * u, y = (h: number) => line - h;
    const floors = (rows: readonly Seg[], base: number, thin: number): Floor[] => rows.map(([a, b, h]) => ({ ...span(x(a), x(b)), y: base - h, style: 'moss_stone', thin }));
    const over = (rows: readonly Seg[], u: number) => { const r = rows.filter((g) => g[0] <= u).sort((g, k) => k[0] - g[0])[0]; if (!r) throw new Error(`5-7 '${name}': nothing at ${u}`); return r[2]; };
    const petal = (u: number, h: number, up: number): Row => ({ x: x(u), floor: y(h) - (up - PETAL), n: 1 });
    const q: At = {
      x, y, on: d > 0 ? 'right' : 'left', back: d > 0 ? 'left' : 'right',
      pet: (us, up = PETAL) => us.map((u) => petal(u, over(roads, u), up)), hi: (us, up = PETAL) => us.map((u) => petal(u, over(high.filter((g) => g[0] >= 0), u), up)),
      ring: (u, h) => [petal(u - 92, h, 66), petal(u - 48, h, 138), petal(u + 48, h, 138), petal(u + 92, h, 66)],
      flag: (...us) => us.map((u) => f(x(u), y(over(roads, u)))),
    };
    const b = make(q);
    const nets: NetRow[] = (w.nets ?? []).map(([a, c, from]) => ({ ...span(x(a), x(c)), top: line - NET_OVER, bottom: foot0 - from }));
    const climbs: Climb[] = (w.vines ?? []).map(([dx, from, to]) => ({ x: x(dx), top: foot0 - to - (to === w.rise ? 30 : 0), bottom: foot0 - from - 6 }));
    beats.push({
      name, x0: 0, x1: T.width, ...b,
      floors: [...floors(w.boughs ?? [], foot0, BOUGH), ...floors(roads, line, DECK), ...floors(high, line, DECK), ...(b.floors ?? [])],
      nets: [...nets, ...(b.nets ?? [])], climbs: [...climbs, ...(b.climbs ?? [])],
      // (Easy: a heart by every flag, on the near side where no petal floats)
      hearts: easy ? (b.flags ?? []).map((g) => f(g.x + ([60, -60, 100, -100].find((k) => !(b.petals ?? []).some((r) => Math.abs(r.x - g.x - k) < 56)) ?? 60), g.floor)) : (b.hearts ?? []),
    });
    marks.storeys.push({ name, y: T.ground - line, from: o0, to: x(len), roads, high });
    foot = line; o = x(len); d = d > 0 ? -1 : 1;
  };

  beats.push({ name: '0 the foot of the tree', x0: 0, x1: T.width, floors: [{ x0: 0, x1: T.width, y: T.ground, style: 'moss_stone' }] });

  // 1 THE FORK: the road lifts, then forks: the trolley's bough under, three boughs over it
  storey('1 the fork', 2900,
    [[96, 330, 0], [330, 600, 30], [600, 880, 60], [880, 1180, 5], [1180, 2080, -20], [2080, 2300, 25], [2300, 2540, 55], [2540, 2900 + OUT, 0]],
    [[930, 1050, 80], [1130, 1250, 145], [1350, 1640, 195], [1740, 2010, 185], [-190, -80, -130]],
    (q) => ({
      trolleys: [{ ...span(q.x(1365), q.x(1895)), floor: q.y(-20), id: 'tree' }],
      tagPots: [{ x: q.x(-135), floor: q.y(-130), tag: 'Not tea' }],
      petals: [{ x: q.x(-172), floor: q.y(-130) - 40, n: 1 }, { x: q.x(-98), floor: q.y(-130) - 40, n: 1 }, ...q.pet([400, 700, 820]), ...q.hi([990, 1190]), ...q.hi([1395, 1595]), ...q.hi([1495], 70), ...q.hi([1690], 100), ...q.hi([1800, 1950]), ...q.pet([2200, 2420, 2650])],
      flags: q.flag(480, 2140),
    }));

  // 2 THE SAG: down three steps to where the first sleeper sat, and up; or straight over him
  storey('2 the sag', 2650,
    [[0, 430, 0], [430, 720, -45], [720, 980, -90], [980, 1640, -135], [1640, 1860, -75], [1860, 2060, -30], [2060, 2260, 25], [2260, 2650 + OUT, 0]],
    [[800, 1060, 5], [1150, 1500, 25], [1590, 1780, 10]],
    (q) => ({
      sleepers: [{ x: q.x(1320), floor: q.y(-135), face: q.back }],
      petals: [...q.pet([200, 520, 650, 850]), ...q.hi([900, 1000]), ...q.hi([1105], 90), ...q.hi([1220, 1420]), ...q.hi([1545], 90), ...q.hi([1690]), ...q.pet([1950, 2160, 2330])],
      flags: q.flag(300, 1760),
    }));

  // 3 BROKEN IN THREE: Dot's tug
  storey('3 broken in three', 2450,
    [[96, 360, -25], [360, 760, 0], [870, 1480, 0], [1600, 1820, -30], [1820, 2030, 20], [2030, 2450 + OUT, 0]],
    [[757, 1050, 210], [1130, 1400, 215], [1490, 1720, 160]],
    (q) => ({
      tugs: [{ kind: 'drawer', x: q.x(560), floor: q.y(0), side: q.on, id: 'chest' }],
      stumps: [{ x: q.x(1200), floor: q.y(0), id: 'low' }],
      petals: [...q.pet([290, 420]), ...q.pet([815], 90), ...q.pet([980]), ...q.ring(1200, 0), ...q.pet([1540], 110), ...q.hi([810, 910, 1010]), ...q.hi([1090], 100), ...q.hi([1180, 1350]), ...q.hi([1600]), ...q.pet([1920, 2120])],
      flags: q.flag(200, 1710),
    }));

  // 4 THE STAIR: up it, and along the net over the break at its top (a miss lands on the storey below)
  storey('4 the stair', 2250,
    [[0, 420, 0], [420, 640, 55], [640, 860, 110], [860, 1020, 165], [1340, 1540, 150], [1540, 1670, 95], [1670, 1810, 45], [1810, 2250 + OUT, 0]],
    [],
    (q) => ({
      nets: [{ ...span(q.x(1020), q.x(1340)), top: q.y(165 + 100), bottom: q.y(165 - 156) }],
      petals: [...q.pet([200, 530, 750, 940]), ...q.pet([1090, 1270], 40), ...q.pet([1180], 10), ...q.pet([1450, 1600, 1740, 1870])],
      flags: q.flag(330, 1390),
    }));

  // 5 THE KNOT: over the knot in the trunk, or under it, where somebody hid to sit down
  storey('5 the knot', 2150,
    [[128, 480, 0], [480, 800, -45], [860, 1000, 10], [1000, 1280, 65], [1360, 1500, 20], [1570, 1770, 30], [1770, 2150 + OUT, 0]],
    [[790, 1480, -150], [1480, 1590, -70]],
    (q) => ({
      sleepers: [{ x: q.x(940), floor: q.y(-150), face: q.back }], stumps: [{ x: q.x(1160), floor: q.y(-150), id: 'hid' }],
      petals: [...q.pet([300, 560, 700]), ...q.pet([830], 90), ...q.ring(1160, -150), ...q.hi([1410, 1535]), ...q.pet([1060, 1200]), ...q.pet([1320], 90), ...q.pet([1535], 90), ...q.pet([1840])],
      flags: q.flag(400, 1670),
    }));

  // 6 THE TURN AND THE CAMP: storey 3's picture; the ledge would have taken him over the camp. The net down behind the sleepers, or the vine
  //   up and over them, and down to the empty chair in the bowl of the bough. No petals here
  storey('6 the camp', 2400,
    [[0, 360, -25], [360, 760, 0], [760, 980, -205], [980, 1480, -230], [1480, 1720, -205], [1720, 1830, -135], [1830, 1940, -65], [1940, 2400 + OUT, 0]],
    [[757, 1000, 210], [254, 640, 300], [720, 1010, 310], [1040, 1140, 160], [1050, 1140, 0]],
    (q) => {
      marks.bell = { x: q.x(1230), y: q.y(-230) - 150 };
      return {
        tugs: [{ kind: 'drawer', x: q.x(560), floor: q.y(0), side: q.on, refuse: true, id: 'no' }],
        nets: [{ ...span(q.x(760), q.x(1080)), top: q.y(70), bottom: q.y(-205) }],
        climbs: [{ x: q.x(230), top: q.y(300), bottom: q.y(-25) }],
        // the trunk itself, hollow at its foot: everyone goes on through the arch where the empty chair stands
        floors: [{ ...span(q.x(1145), q.x(1315)), y: q.y(525), style: 'moss_stone', thin: 525 + 230 - ARCH }],
        sleepers: [...([[880, -205], [1055, -230], [1405, -230], [1580, -205]] as const).map(([u, h]) => ({ x: q.x(u), floor: q.y(h), face: u < 1230 ? q.on : q.back })), { x: q.x(1230), floor: q.y(-230), face: q.back, note: 'w5_note' }],
        petals: [...q.pet([120, 1885, 2060])],
        flags: q.flag(420, 1990),
      };
    });

  // 7, 8 ON UP: short, broken, quick
  storey('7 on up', 1350, [[160, 460, 0], [540, 760, 50], [840, 990, 25], [990, 1350 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([370]), ...q.pet([500], 110), ...q.pet([650]), ...q.pet([800], 90), ...q.pet([920])], flags: q.flag(300) }));
  storey('8 on up again', 950, [[96, 330, 0], [420, 560, -45], [640, 950 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([375], 90), ...q.pet([490]), ...q.pet([600], 130)], flags: q.flag(220) }));
  // 9 THE TOP BOUGH: it dips, and lifts out over the valley
  storey('9 the top bough', 1500, [[96, 480, 0], [480, 820, -45], [820, 1150, 5], [1150, 1720, 50]], [],
    (q) => { marks.exit = { x: q.x(1560), y: q.y(50) }; return { petals: [...q.pet([400, 600, 740, 930, 1060, 1280])], flags: q.flag(280) }; });

  return { marks, layout: { width: T.width, height: T.height, spawn: f(T.left + 30, T.ground), exit: f(marks.exit.x, marks.exit.y), flagsMet: true, beats } };
}
const N = build57('normal'), E = build57('easy');
export const MARKS_57: Record<Setting, Marks57> = { normal: N.marks, easy: E.marks };
export const LEVEL_57: DirectLevel = { id: '5-7', layouts: [{ normal: N.layout, easy: E.layout }] };
