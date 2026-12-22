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
 *   5 THE TEA THEY HAD  where they all sat and drank it; a high road over it
 *   6 THE WATCH         the lookout on his perch, asleep at his post
 *   7 THE KNOT          over the knot in the trunk, or under it: a sleeper who hid to sit down, the second stump
 *   8 THE TURN, THE CAMP  storey 3's picture again (the chest, the ribbon, the ledge), and Dot will not: the quiet ways, the net behind the
 *                       sleepers and the vine over them, both come down by the empty chair
 *   9, 10 ON UP         short; no words
 *   11 THE TOP BOUGH    out over the valley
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
export const TREE57 = { left: 420, width: 3800, ground: 5400, height: 5650, trunk: 1900 } as const;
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
  // 2 a tall stair of boughs; and a net round the outside, off the ground, for who walks on past it
  { rise: 480, from: 0, nets: [[-100, 0, 80]], boughs: [[90, 200, 85], [215, 320, 170], [90, 200, 255], [215, 320, 340], [90, 200, 420]] },
  // 3 boughs, and a net that starts a hop up
  { rise: 340, from: 96, nets: [[0, 96, 80]], boughs: [[165, 290, 85], [300, 410, 170], [170, 290, 255]] },
  // 4 two vines with a perch between, or a stair of boughs
  { rise: 400, from: 0, vines: [[230, 0, 200], [110, 200, 400]], boughs: [[60, 206, 200], [310, 420, 85], [440, 550, 165], [320, 430, 245], [440, 550, 325]] },
  // 5 a hop to a perch and the vine from it, or a net round the outside from the ground
  { rise: 430, from: 0, nets: [[-110, 0, 0]], vines: [[150, 90, 430]], boughs: [[20, 126, 90]] },
  // 6 a tall stair of boughs, or the vine past it
  { rise: 460, from: 0, vines: [[320, 0, 460]], boughs: [[50, 160, 85], [175, 275, 170], [50, 160, 255], [175, 275, 340], [50, 160, 410]] },
  // 7 the long climb: a long net, or the boughs round the knot
  { rise: 480, from: 128, nets: [[0, 128, 0]], boughs: [[200, 330, 85], [345, 460, 170], [200, 320, 255], [345, 460, 335], [200, 320, 412]] },
  // 8 the vine inside, the boughs up the outside
  { rise: 500, from: 0, vines: [[90, 0, 500]], boughs: [[-215, -115, 85], [-100, -10, 170], [-215, -115, 255], [-100, -10, 340], [-215, -115, 422]] },
  // 9 a wide net, or the tallest stair (this high: no jump off the camp's high boughs reaches its road)
  { rise: 560, from: 160, nets: [[0, 160, 0]], boughs: [[230, 340, 85], [350, 450, 170], [230, 340, 255], [350, 450, 340], [230, 340, 420], [350, 450, 490]] },
  // 10 narrow boughs, or a net a hop up
  { rise: 340, from: 96, nets: [[0, 96, 80]], boughs: [[170, 260, 85], [300, 385, 170], [180, 265, 255]] },
  // 11 all three once more, as at the foot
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
  storey('3 broken in three', 2600,
    [[96, 240, -24], ...bend([240, -24], [510, 0]), [510, 910, 0], ...bend([1020, 0], [1190, 24]), [1190, 1540, 24], ...bend([1540, 24], [1660, 0]), [1760, 1930, -36], ...bend([1930, -36], [2140, 0]), [2140, 2600 + OUT, 0]],
    [[907, 1200, 210], [1280, 1500, 215], [1580, 1870, 180]],
    (q) => ({
      tugs: [{ kind: 'drawer', x: q.x(710), floor: q.y(0), side: q.on, id: 'chest' }],
      stumps: [{ x: q.x(1350), floor: q.y(24), id: 'low' }],
      petals: [...q.pet([290, 570]), ...q.pet([965], 90), ...q.pet([1120]), ...q.ring(1350, 24), ...q.pet([1710], 90), ...q.hi([1110, 1210, 1160]), ...q.hi([1240], 100), ...q.hi([1330, 1460]), ...q.hi([1750]), ...q.pet([2070, 2270])],
      flags: q.flag(200, 1860),
    }));

  // 4 THE STAIR: up it, and along the net over the break at its top (a miss lands on the storey below)
  storey('4 the stair', 2400,
    [[0, 300, 0], ...bend([300, 0], [860, 144]), [860, 1020, 144], [1490, 1680, 150], [1760, 1890, 75], [1970, 2400 + OUT, 0]],
    [],
    (q) => ({
      nets: [{ ...span(q.x(990), q.x(1490)), top: q.y(150 + NET_OVER), bottom: q.y(150 - 130) }],
      petals: [...q.pet([180, 480, 700, 940]), ...q.pet([1240, 1420], 30), ...q.pet([1330], 0), ...q.pet([1770, 1975, 2050])],
      flags: q.flag(250, 1550),
    }));

  // 5 THE TEA THEY HAD: the bough bends down to where they all sat and drank it; a high road of boughs over it
  storey('5 the tea they had', 2350,
    [[0, 340, 0], ...bend([340, 0], [600, 48]), [600, 900, 48], [1000, 1260, 24], ...bend([1260, 24], [1520, -36]), [1520, 1760, -36], [1850, 1930, -10], [2010, 2350 + OUT, 0]],
    [[740, 850, 130], [930, 1190, 205], [1290, 1560, 185]],
    (q) => ({
      sleepers: [{ x: q.x(1640), floor: q.y(-36), face: q.back }],
      petals: [...q.pet([230, 460, 660]), ...q.hi([795]), ...q.hi([970, 1150]), ...q.hi([1060], 80), ...q.hi([1240], 100), ...q.hi([1340, 1510]), ...q.pet([950], 90), ...q.pet([1180, 1400]), ...q.pet([1810], 100), ...q.pet([2110])],
      flags: q.flag(330, 1100),
    }));

  // 6 THE WATCH: a stair of boughs to the lookout's perch, and the lookout on it, asleep at his post
  storey('6 the watch', 2350,
    [[0, 360, 0], ...bend([360, 0], [600, -48]), [600, 780, -48], [870, 950, -30], [1030, 1390, -20], [1480, 1750, -50], ...bend([1750, -50], [1950, 0]), [1950, 2350 + OUT, 0]],
    [[690, 790, 35], [840, 1080, 110], [1130, 1410, 180], [1490, 1620, 95]],
    (q) => ({
      sleepers: [{ x: q.x(1270), floor: q.y(180), face: q.on }],
      petals: [...q.pet([420, 560]), ...q.hi([740, 1035]), ...q.hi([1160, 1380], 60), ...q.hi([1200, 1340], 120), ...q.hi([1555]), ...q.pet([830], 90), ...q.pet([1110, 1310]), ...q.pet([1435], 90), ...q.pet([1650, 1850]), ...q.pet([2050])],
      flags: q.flag(250, 1700),
    }));

  // 7 THE KNOT: over the knot in the trunk, or under it, where somebody hid to sit down
  storey('7 the knot', 2300,
    [[128, 440, 0], ...bend([440, 0], [790, -48]), [1030, 1150, 10], [1220, 1450, 65], [1530, 1650, 20], ...bend([1730, 36], [1950, 0]), [1950, 2300 + OUT, 0]],
    [[770, 1600, -130], [1660, 1750, -50]],
    (q) => ({
      sleepers: [{ x: q.x(1090), floor: q.y(-130), face: q.back }], stumps: [{ x: q.x(1320), floor: q.y(-130), id: 'hid' }],
      petals: [...q.pet([300, 560, 700]), ...q.pet([835], 90), ...q.ring(1320, -130), ...q.hi([1530, 1705]), ...q.pet([1270, 1400]), ...q.pet([1490], 90), ...q.pet([1850, 2030])],
      flags: q.flag(400, 1960),
    }));

  // 8 THE TURN AND THE CAMP: storey 3's picture; the ledge would have taken him over the camp. The net down behind the sleepers, or the vine
  //   up and over them, and down to the empty chair in the bowl of the bough. No petals here
  storey('8 the camp', 2600,
    [[0, 240, -24], ...bend([240, -24], [510, 0]), [510, 910, 0], [910, 1040, -206], ...bend([1040, -206], [1110, -230]), [1110, 1690, -230], ...bend([1690, -230], [1760, -206]), [1760, 1910, -206], [1980, 2090, -140], [2150, 2240, -66], ...bend([2240, -66], [2370, 0]), [2370, 2600 + OUT, 0]],
    [[907, 1150, 210], [254, 790, 300], [870, 1150, 310], [1115, 1210, 90]],
    (q) => {
      marks.bell = { x: q.x(1380), y: q.y(-230) - 150 };
      return {
        tugs: [{ kind: 'drawer', x: q.x(710), floor: q.y(0), side: q.on, refuse: true, id: 'no' }],
        nets: [{ ...span(q.x(910), q.x(1102)), top: q.y(70), bottom: q.y(-206) }],
        climbs: [{ x: q.x(230), top: q.y(300), bottom: q.y(-24) }],
        // the trunk itself, hollow at its foot: everyone goes on through the arch where the empty chair stands
        floors: [{ ...span(q.x(1295), q.x(1465)), y: q.y(525), style: 'moss_stone', thin: 525 + 230 - ARCH }],
        sleepers: [...([[978, -206], [1154, -230], [1640, -230], [1810, -206]] as const).map(([u, h]) => ({ x: q.x(u), floor: q.y(h), face: u < 1380 ? q.on : q.back })), { x: q.x(1380), floor: q.y(-230), face: q.back, note: 'w5_note' }],
        petals: [...q.pet([120, 2035, 2195, 2450])],
        // (the note's page first; then he asks; she answers as he goes on)
        says: [q.say(1250, -230, 'Pokey', 'note', 'rude:note'), q.say(1530, -230, 'Dot', 'note2', 'rude:note')],
        flags: q.flag(570, 2390),
      };
    });

  // 9, 10 ON UP: short, broken, quick
  storey('9 on up', 1450, [[160, 560, 0], [640, 860, 48], [940, 1060, 36], ...bend([1060, 36], [1160, 0]), [1160, 1450 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([470]), ...q.pet([600], 110), ...q.pet([750]), ...q.pet([900], 90), ...q.pet([1010])], flags: q.flag(300) }));
  storey('10 on up again', 1050, [[96, 430, 0], [515, 660, -45], [740, 1050 + OUT, 0]], [],
    (q) => ({ petals: [...q.pet([345]), ...q.pet([472], 90), ...q.pet([588]), ...q.pet([700], 130)], flags: q.flag(220) }));
  // 11 THE TOP BOUGH: it dips, and lifts out over the valley
  storey('11 the top bough', 2100, [[96, 440, 0], ...bend([440, 0], [700, -48]), [700, 900, -48], [990, 1130, 0], [1220, 1380, 45], ...bend([1380, 45], [1700, 108]), [1700, 2330, 108]], [],
    (q) => { marks.exit = { x: q.x(2140), y: q.y(108) }; return { petals: [...q.pet([360, 570, 760]), ...q.pet([945], 100), ...q.pet([1060]), ...q.pet([1175], 120), ...q.pet([1300, 1480, 1640, 1800])], says: [q.say(1720, 108, 'Dot', 'top')], flags: q.flag(280) }; });

  return { marks, layout: { width: T.width, height: T.height, spawn: f(T.left + 30, T.ground), exit: f(marks.exit.x, marks.exit.y), flagsMet: true, beats } };
}
const N = build57('normal'), E = build57('easy');
export const MARKS_57: Record<Setting, Marks57> = { normal: N.marks, easy: E.marks };
export const LEVEL_57: DirectLevel = { id: '5-7', layouts: [{ normal: N.layout, easy: E.layout }] };
