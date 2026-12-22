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
import type { Beat, Climb, DirectLayout, DirectLevel, Floor, Say, Setting } from './lay.ts';
import type { NetRow } from './netLay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-22: a change is a text edit in that one row). Dot's "Not here. They'd
 *  wake." is the ribbon's own line (w5Rude.ts RUDE_LINES.refuse), never laid here */
export const LINE_IDS_57 = {
  foot: 'say.5-7.foot', sleep: 'say.5-7.sleep', sleep2: 'say.5-7.sleep2', bell: 'say.5-7.bell', note: 'say.5-7.note', note2: 'say.5-7.note2', top: 'say.5-7.top',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`5-7: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_57 = Object.fromEntries(Object.entries(LINE_IDS_57).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_57, string>;
/** the tag on the pot hidden on the perch beside the first net */
export const TAG_57 = 'Not tea';

type Pt = { x: number; y: number };
type Row = { x: number; floor: number; n: number; apart?: number };
/** the world: its ground, its size, and where the first ways stand (their outer edge) */
export const TREE57 = { left: 420, width: 3800, ground: 4500, height: 4750, trunk: 1900 } as const;
const PETAL = 34, DECK = 34, BOUGH = 30;
/** a road runs on this far past the ways at its end, so a step off their outer side lands on it, never at the tree's foot */
const OUT = 230;
/** the arch in the trunk at the camp: this high over its floor */
const ARCH = 190;
/** a line's height band: this far either side of its floor (px; his feet's line is 48 under his place, engine.ts) */
const SAY_BAND = 110;

/** a floor as the level writes it: from, to (px along the storey from its start) and how high over the storey's own line */
export type Seg = readonly [number, number, number];
/** THE WAYS UP: each measured inward from the ways' outer edge (under 0: outside it) and up from their foot */
export interface WaysRow { rise: number; /** the storey's road starts here */ from: number; nets?: Array<readonly [number, number, number]>; vines?: Array<readonly [number, number, number]>; boughs?: Seg[] }
const NET_OVER = 70;
export const WAYS: readonly WaysRow[] = [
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

/** A BOUGH THAT BENDS: from `a` to `b` (along the storey), its height through the points given, laid as short floors each at most BEND over the
 *  last. A floor under 50 px deep has no side: he walks up onto one 14 px higher at most, and at any more he walks in under it and drops a
 *  storey (engine.ts WALL_H; tried at every height, 12-22). So the road's height changes by bends like this or across a break he can see */
const BEND = 12;
const bend = (...pts: Array<readonly [number, number]>): Seg[] => pts.slice(1).flatMap(([b, h1], i) => {
  const [a, h0] = pts[i], n = Math.max(1, Math.ceil(Math.abs(h1 - h0) / BEND));
  return Array.from({ length: n }, (_, k) => [Math.round(a + ((b - a) * k) / n), Math.round(a + ((b - a) * (k + 1)) / n), Math.round(h0 + ((h1 - h0) * (k + 1)) / n)] as const);
});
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
    /** a line said once he has walked to u, his feet near the height h: on this storey and no other (the road folds back over the same x) */
    say(u: number, h: number, who: 'Dot' | 'Pokey', key: keyof typeof LINE_IDS_57, on?: string): Say;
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
      say: (u, h, who, key, on) => ({ ...(d0 > 0 ? { x: x(u) } : { x: 0, beforeX: x(u) }), text: LINES_57[key], story: who, band: [y(h) - SAY_BAND, y(h) + SAY_BAND], ...(on ? { on } : {}) }),
    };
    const b = make(q);
    const nets: NetRow[] = (w.nets ?? []).map(([a, c, from]) => ({ ...span(x(a), x(c)), top: line - NET_OVER, bottom: foot0 - from }));
    const climbs: Climb[] = (w.vines ?? []).map(([dx, from, to]) => ({ x: x(dx), top: foot0 - to - (to === w.rise ? 30 : 0), bottom: foot0 - from - 6 }));
    beats.push({
      name, x0: 0, x1: T.width, ...b,
      floors: [...floors(w.boughs ?? [], foot0, BOUGH), ...floors(roads, line, DECK), ...floors(high, line, DECK), ...(b.floors ?? [])],
      nets: [...nets, ...(b.nets ?? [])], climbs: [...climbs, ...(b.climbs ?? [])],
      // (Easy: a heart by every flag, on the near side where no petal floats)
      hearts: easy ? (b.flags ?? []).map((g) => f(g.x + ([60, -60, 100, -100, 140].find((k) => !(b.petals ?? []).some((r) => Math.abs(r.x - g.x - k) < 60 && Math.abs(r.floor - g.floor) < 120)) ?? 140), g.floor)) : (b.hearts ?? []),
    });
    marks.storeys.push({ name, y: T.ground - line, from: o0, to: x(len), roads, high });
    foot = line; o = x(len); d = d > 0 ? -1 : 1;
  };

  beats.push({ name: '0 the foot of the tree', x0: 0, x1: T.width, floors: [{ x0: 0, x1: T.width, y: T.ground, style: 'moss_stone' }], says: [{ x: 0, text: LINES_57.foot, story: 'Dot', band: [T.ground - SAY_BAND, T.ground + SAY_BAND] }] });

  // 1 THE FORK: the road lifts, then forks: the trolley's bough under, three boughs over it
  storey('1 the fork', 2900,
    [[96, 420, 0], ...bend([420, 0], [780, 60]), [780, 900, 60], ...bend([900, 60], [1180, -20]), [1180, 2080, -20], ...bend([2080, -20], [2380, 50]), [2470, 2900 + OUT, 0]],
    [[1000, 1110, 100], [1190, 1290, 150], [1350, 1640, 195], [1740, 2010, 185], [-190, -80, -130]],
    (q) => ({
      trolleys: [{ ...span(q.x(1365), q.x(1895)), floor: q.y(-20), id: 'tree' }],
      tagPots: [{ x: q.x(-135), floor: q.y(-130), tag: TAG_57 }],
      petals: [{ x: q.x(-172), floor: q.y(-130) - 40, n: 1 }, { x: q.x(-98), floor: q.y(-130) - 40, n: 1 }, ...q.pet([400, 700, 820]), ...q.hi([1055, 1240]), ...q.hi([1395, 1595]), ...q.hi([1495], 70), ...q.hi([1690], 100), ...q.hi([1800, 1950]), ...q.pet([2200]), ...q.pet([2425], 90), ...q.pet([2620])],
      flags: q.flag(330, 2030),
    }));

  // 2 THE SAG: down three steps to where the first sleeper sat, and up; or straight over him
  storey('2 the sag', 2650,
    [[0, 380, 0], ...bend([380, 0], [1100, -132]), [1100, 1560, -132], ...bend([1560, -132], [2160, 0]), [2160, 2650 + OUT, 0]],
    [[800, 1060, 5], [1150, 1500, 25], [1590, 1780, 10]],
    (q) => ({
      sleepers: [{ x: q.x(1320), floor: q.y(-132), face: q.back }],
      says: [q.say(1010, -65, 'Dot', 'sleep'), q.say(1420, -65, 'Pokey', 'sleep2'), q.say(2130, 0, 'Pokey', 'bell')],
      petals: [...q.pet([200, 520, 650, 750]), ...q.hi([900, 1000]), ...q.hi([1105], 90), ...q.hi([1220, 1420]), ...q.hi([1545], 90), ...q.hi([1690]), ...q.pet([1950, 2160, 2330])],
      flags: q.flag(300, 1760),
    }));

  // 3 BROKEN IN THREE: Dot's tug
  storey('3 broken in three', 2450,
    [[96, 240, -24], ...bend([240, -24], [360, 0]), [360, 760, 0], ...bend([870, 0], [1040, 24]), [1040, 1360, 24], ...bend([1360, 24], [1480, 0]), [1590, 1780, -36], ...bend([1780, -36], [1990, 0]), [1990, 2450 + OUT, 0]],
    [[757, 1050, 210], [1130, 1400, 215], [1490, 1720, 160]],
    (q) => ({
      tugs: [{ kind: 'drawer', x: q.x(560), floor: q.y(0), side: q.on, id: 'chest' }],
      stumps: [{ x: q.x(1200), floor: q.y(24), id: 'low' }],
      petals: [...q.pet([290, 420]), ...q.pet([815], 90), ...q.pet([970]), ...q.ring(1200, 24), ...q.pet([1535], 90), ...q.hi([810, 910, 1010]), ...q.hi([1090], 100), ...q.hi([1180, 1350]), ...q.hi([1600]), ...q.pet([1920, 2120])],
      flags: q.flag(200, 1710),
    }));

  // 4 THE STAIR: up it, and along the net over the break at its top (a miss lands on the storey below)
  storey('4 the stair', 2250,
    [[0, 300, 0], ...bend([300, 0], [860, 144]), [860, 1020, 144], [1340, 1530, 150], [1610, 1740, 75], [1820, 2250 + OUT, 0]],
    [],
    (q) => ({
      nets: [{ ...span(q.x(1020), q.x(1340)), top: q.y(150 + NET_OVER), bottom: q.y(150 - 130) }],
      petals: [...q.pet([180, 480, 700, 940]), ...q.pet([1090, 1270], 30), ...q.pet([1180], 0), ...q.pet([1470, 1675, 1900])],
      flags: q.flag(250, 1400),
    }));

  // 5 THE KNOT: over the knot in the trunk, or under it, where somebody hid to sit down
  storey('5 the knot', 2150,
    [[128, 440, 0], ...bend([440, 0], [790, -48]), [880, 1000, 10], [1070, 1300, 65], [1380, 1500, 20], ...bend([1580, 36], [1800, 0]), [1800, 2150 + OUT, 0]],
    [[770, 1450, -130], [1510, 1600, -50]],
    (q) => ({
      sleepers: [{ x: q.x(940), floor: q.y(-130), face: q.back }], stumps: [{ x: q.x(1170), floor: q.y(-130), id: 'hid' }],
      petals: [...q.pet([300, 560, 700]), ...q.pet([835], 90), ...q.ring(1170, -130), ...q.hi([1380, 1555]), ...q.pet([1120, 1250]), ...q.pet([1340], 90), ...q.pet([1700, 1880])],
      flags: q.flag(400, 1810),
    }));

  // 6 THE TURN AND THE CAMP: storey 3's picture; the ledge would have taken him over the camp. The net down behind the sleepers, or the vine
  //   up and over them, and down to the empty chair in the bowl of the bough. No petals here
  storey('6 the camp', 2450,
    [[0, 240, -24], ...bend([240, -24], [360, 0]), [360, 760, 0], [760, 890, -206], ...bend([890, -206], [960, -230]), [960, 1540, -230], ...bend([1540, -230], [1610, -206]), [1610, 1760, -206], [1830, 1940, -140], [2000, 2090, -66], ...bend([2090, -66], [2220, 0]), [2220, 2450 + OUT, 0]],
    [[757, 1000, 210], [254, 640, 300], [720, 1010, 310], [1045, 1135, 90]],
    (q) => {
      marks.bell = { x: q.x(1230), y: q.y(-230) - 150 };
      return {
        tugs: [{ kind: 'drawer', x: q.x(560), floor: q.y(0), side: q.on, refuse: true, id: 'no' }],
        nets: [{ ...span(q.x(760), q.x(1080)), top: q.y(70), bottom: q.y(-206) }],
        climbs: [{ x: q.x(230), top: q.y(300), bottom: q.y(-24) }],
        // the trunk itself, hollow at its foot: everyone goes on through the arch where the empty chair stands
        floors: [{ ...span(q.x(1145), q.x(1315)), y: q.y(525), style: 'moss_stone', thin: 525 + 230 - ARCH }],
        sleepers: [...([[828, -206], [1004, -230], [1490, -230], [1660, -206]] as const).map(([u, h]) => ({ x: q.x(u), floor: q.y(h), face: u < 1230 ? q.on : q.back })), { x: q.x(1230), floor: q.y(-230), face: q.back, note: 'w5_note' }],
        petals: [...q.pet([120, 1885, 2045, 2300])],
        // (the note's page first; then he asks; she answers as he goes on)
        says: [q.say(1100, -230, 'Pokey', 'note', 'rude:note'), q.say(1380, -230, 'Dot', 'note2', 'rude:note')],
        flags: q.flag(420, 2240),
      };
    });

  // 7, 8 ON UP: short, broken, quick
  storey('7 on up', 1350, [[160, 420, 0], [500, 740, 48], [820, 960, 36], ...bend([960, 36], [1060, 0]), [1060, 1350 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([370]), ...q.pet([460], 110), ...q.pet([620]), ...q.pet([780], 90), ...q.pet([900])], flags: q.flag(300) }));
  storey('8 on up again', 950, [[96, 330, 0], [420, 560, -45], [640, 950 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([375], 90), ...q.pet([490]), ...q.pet([600], 130)], flags: q.flag(220) }));
  // 9 THE TOP BOUGH: it dips, and lifts out over the valley
  storey('9 the top bough', 1500, [[96, 400, 0], ...bend([400, 0], [640, -48]), [640, 800, -48], ...bend([800, -48], [1250, 50]), [1250, 1720, 50]], [],
    (q) => { marks.exit = { x: q.x(1560), y: q.y(50) }; return { petals: [...q.pet([360, 560, 720, 900, 1080, 1300])], says: [q.say(1000, 5, 'Dot', 'top')], flags: q.flag(280) }; });

  return { marks, layout: { width: T.width, height: T.height, spawn: f(T.left + 30, T.ground), exit: f(marks.exit.x, marks.exit.y), flagsMet: true, beats } };
}
const N = build57('normal'), E = build57('easy');
export const MARKS_57: Record<Setting, Marks57> = { normal: N.marks, easy: E.marks };
export const LEVEL_57: DirectLevel = { id: '5-7', layouts: [{ normal: N.layout, easy: E.layout }] };
