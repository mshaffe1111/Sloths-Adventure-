/**
 * 6-4 "Low Tide" (World 6; the lead's plan, reference/design/v2/w6-plan.md "6-4 Low Tide", his rulings of 12-23): the whole level, hand-made.
 * One idea: "I let the sea in! And then I swam over the whole level I just walked!" ONE PLACE, TWICE: he walks and digs it dry one way, and swims
 * it home over the top. What he opened dry he swims through wet. Heights in this file are `up`: px over the deepest mud. The sea's mark is 740.
 *
 *   1 THE DOOR          straight over him, far too high; one slow look at it. The first puddle
 *   2 SCOOP             a wall he must dig (a petal), a mound (a spoon), a raft and two barrels lying about
 *   3 THE WRECK         dug at the bow (the cross crab), planks that creak over the bilge, dug again at the stern
 *   4 THE FLATS         puddles to leap, no two neighbours alike; the table with one chair, on a hill; the root wall he digs
 *   5 LOOK UP           a boat over his head, flags nobody could reach; the ribs of a great wreck, over a hill and down
 *   6 TWO WALLS         a high one or a low one, a long tunnel. Dig one, or both
 *   7 THE LAST WALL     two more puddles, the canoe, and the sea behind it: it comes because he let it in
 *   8 HOME              over the top, the other way: flag rocks to leap, his own holes, under a rib, over the hill, under a rib
 *   9 THE CRUX          the gray wakes behind him: down through the stern, over the keel (or through the cabins), down through the first hole he
 *                       ever dug, two barrels, the long leap to the nest
 *  10 THE DOOR
 *
 * Going home he goes LEFT, so the flags are in the order he meets them (flagsMet). From the water the door cannot be reached by a leap: only by the
 * nest (flown, DIRECT-64: 0 of 2592). Every tall wall stands over his highest leap: down through the hole he dug is the way.
 * Easy (never harder in any number): the same asks; every puddle narrower by EASY_64, a miss costs nothing there (the water's own rule); planks
 * hold longer; the gray wakes later and further off, and comes slower; a wider nest; a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { mudOpen } from '../softMud.ts';
import { tideMoves, tideRests } from '../tide.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_64 = {
  door: 'say.6-4.door', dig: 'say.6-4.dig', crab: 'say.6-4.crab', chair: 'say.6-4.chair', sea: 'say.6-4.sea', mud: 'say.6-4.mud', stay: 'say.6-4.stay', she: 'say.6-4.she',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-4: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_64 = Object.fromEntries(Object.entries(LINE_IDS_64).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_64, string>;

/** the world, its deepest mud, the sea's mark over it; the sea's two ends */
export const Y64 = { width: 16360, height: 1700, bed: 1560, mark: 740, x0: 360, x1: 16060 } as const;
/** the door, the nest and the start's floor (up): the door out of reach of any leap from the water, over the nest by a hop and a second one */
export const DOOR_64 = { x: 290, up: 1030, start: 550, spawn: 470 } as const;
/** the walls he dives under: their holes' floors and roofs (up) */
export const WALLS_64 = { first: { x0: 1390, x1: 1640, floor: 430 }, stern: { x0: 3470, x1: 3710, floor: 250 }, root: { x0: 8070, x1: 8320, floor: 305 } } as const;
/** the wreck's KEEL, solid down to its bed. Out, dry, he climbs over it by the planks inside the wreck; home, wet, nothing leads through it or
 *  round it: he leaps it. (The lead, 12-23: "A crux that can be gone round is not there") */
export const KEEL_64 = { x0: 2920, x1: 3160, top: 880 } as const;
/** the planks he climbs it by, over the bilge: from, to, up. Each gives under him */
export const PLANKS_64: ReadonlyArray<readonly [number, number, number]> = [[2790, 2920, 320], [2580, 2750, 430], [2830, 2920, 540], [2645, 2790, 648], [2830, 2920, 755]];
/** the ribs of the great wreck, hanging over two valleys with a hill between: going home he dives under the far one, over the hill, under the near one */
export const RIBS_64 = { near: [10445, 10695], far: [11665, 11915] } as const;
/** where the gray wakes, and where its front begins: out of his picture behind the crux's flag */
export const CRUX_64 = { flag: 3960, at: 5060 } as const;
/** the narrow roots standing in the two long puddles: from, to, over the water */
export const ROOTS_64: ReadonlyArray<readonly [number, number, number]> = [[6580, 6672, 14], [6822, 6914, 28], [7410, 7502, 14], [7652, 7744, 43]];
/** Easy: a puddle is this much narrower (px) */
export const EASY_64 = 25;
/** a hole he digs is this high */
const HOLE = 130, TOP = 1110;

export function build64(s: Setting): DirectLayout {
  const easy = s === 'easy', { bed } = Y64, y = (up: number) => bed - up;
  const land = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up), ...(x0 === KEEL_64.x0 ? { lit: true as const } : {}) });
  /** something over his head, from its underside to its top. 90 px deep or more it is painted wood, under 50 a thin shelf; between the two the ground's
   *  drawer takes it for earth and paints it down to the bottom of the picture: never that */
  const over = (x0: number, x1: number, lo: number, hi: number, o: Partial<Floor> = {}): Floor => {
    if (hi - lo >= 50 && hi - lo < 90) throw new Error(`6-4: the wood at x ${x0} is ${hi - lo} px deep: under 50, or 90 and more`);
    return { x0, x1, y: y(hi), thin: hi - lo, ...o };
  };
  /** old boards on two lianas, to stand on with the sea in: what hangs in the air says what it hangs from */
  const board = (x0: number, x1: number): Floor => ({ x0, x1, y: y(763), thin: 40, hung: 'board' });
  const wall = (w: { x0: number; x1: number; floor: number }) => over(w.x0, w.x1, w.floor + HOLE, TOP);
  const f = (x: number, up: number) => ({ x, floor: y(up) });
  // ── the ground, end to end: [to, up], and a puddle is [to, 'puddle']
  type Run = readonly [number, number | 'puddle'];
  const RUN: Run[] = [
    [360, DOOR_64.up], [860, 550], [965, 'puddle'], [1700, 430], [2090, 340], [2710, 250], [KEEL_64.x0, 'puddle'], [3690, 250], [4255, 220], [4405, 'puddle'], [4600, 297], [4745, 222], [4895, 'puddle'], [5040, 299],
    [5180, 370], [5640, 430], [5850, 320], [6000, 'puddle'], [6135, 200], [6285, 'puddle'], [6360, 277], [6430, 200], [7064, 'puddle'], [7185, 288], [7260, 200], [7894, 'puddle'], [8410, 305], [8660, 370], [8890, 400], [9040, 260], [9360, 250], [9710, 160], [9880, 240], [10260, 170], [10360, 250], [10780, 170], [10890, 260], [11000, 350], [11110, 440], [11250, 530], [11360, 440], [11470, 350], [11580, 260], [12000, 170], [12110, 260], [12260, 220], [12540, 250], [12660, 170], [12760, 260], [13860, 170], [13960, 260], [14150, 190], [14300, 'puddle'],
    [14520, 267], [14790, 170], [14940, 'puddle'], [15140, 247], [16060, 170], [Y64.width, 780],
  ];
  const floors: Floor[] = [], water: NonNullable<Beat['water']> = [];
  let from = 0;
  RUN.forEach(([to, up], i) => {
    if (up !== 'puddle') { floors.push(land(from, to, up)); from = to; return; }
    // (Easy: the far bank comes nearer. Its top lies 16 px under the lower bank; its bottom is a floor the sea stands on)
    const a = RUN[i - 1][1] as number, b = RUN[i + 1][1] as number, x1 = easy ? to - EASY_64 : to, top = Math.min(a, b) - 16;
    floors.push(land(from, x1, Math.max(0, top - 150)));
    const roots = ROOTS_64.filter((q) => q[0] > from && q[1] < x1).map(([a0, a1, up]) => ({ x0: easy ? a0 - 15 : a0, x1: easy ? a1 + 15 : a1, up }));
    water.push({ kind: 'gray', x0: from, x1, y: y(top), bed: y(Math.max(0, top - 150)), ...(roots.length ? { roots } : {}) });
    from = x1;
  });
  const hold = easy ? 1.7 : undefined, plank = (x0: number, x1: number, up: number): Floor => ({ x0: easy ? x0 - 10 : x0, x1: easy ? x1 + 10 : x1, y: y(up), thin: 22, crumble: true, planks: true, ...(hold ? { crumbleAfter: hold } : {}) });
  // (the one step out of the water between keel and stern, a gap from either: out, round, and leap. Easy: it reaches nearer the keel)
  const step = board(KEEL_64.x1 + (easy ? 100 : 130), KEEL_64.x1 + 230);
  // ── the way home, as petals lie along it: [x, up]
  const HOME: Array<[number, number]> = [
    [15610, 690], [15060, 650], [14810, 700], [14660, 840], [14510, 700], [13810, 640], [13560, 700], [13310, 850], [13060, 700], [12760, 680], [12260, 790], [12060, 640], [11960, 330], [11790, 250], [11625, 330], [11410, 640], [11180, 840], [10960, 640], [10740, 330], [10570, 270], [10405, 350], [10260, 700], [9690, 700], [9540, 840], [9390, 700], [8860, 720],
    [8460, 480], [8380, 360], [8195, 355], [8010, 380], [7890, 640], [7460, 740], [7285, 840], [7060, 700], [6080, 700], [5930, 840], [5780, 690], [5600, 620], [5400, 590], [5180, 620], [4660, 700], [4210, 740], [3960, 840],
    [3810, 600], [3750, 320], [3570, 310], [3340, 420], [3200, 690], [2980, 930], [2300, 700], [1900, 640], [1700, 500], [1515, 480], [1370, 560], [1205, 830], [1030, 850], [830, 920], [625, 1010], [450, 1090],
  ];
  // ── and the petals he walks by on the way out, on the dry floor: [x, up]
  const OUT: Array<[number, number]> = [[1270, 430], [1650, 430], [2340, 250], [2960, 250], [3200, 250], [3440, 250], [3730, 220], [4210, 220], [4450, 297], [4940, 299], [5220, 430], [5460, 430], [5700, 320], [6040, 200], [8340, 305], [8580, 370], [8820, 400], [9080, 250], [9320, 250], [9630, 160], [9920, 170], [10160, 170], [10400, 170], [10640, 170], [10930, 350], [11290, 440], [11770, 170], [12040, 260], [12300, 250], [12580, 170], [12820, 170], [13450, 170], [13690, 170], [14010, 190], [14980, 247], [15220, 170], [15500, 170]];
  const outFlags = [f(1740, 340), f(4120, 220), f(5550, 430), f(7130, 288), f(7990, 305), f(9800, 240), f(11055, 440), f(12460, 250), f(13920, 260)];
  const homeFlags = [f(14660, 763), f(13310, 780), f(11180, 763), f(9540, 770), f(7285, 763), f(5930, 763), f(CRUX_64.flag, 763)];
  const beats: Beat[] = [
    {
      name: '1 the whole level, out and home', x0: 0, x1: Y64.width, floors: [
        ...floors, over(360, 480, 940, DOOR_64.up), over(480, 670, 860, 950), over(360, 720, 675, 765),
        wall(WALLS_64.first),
        over(2150, 2260, 380, 470), over(2150, 2470, 440, 580), over(2150, 2200, 580, 700), over(2470, 2570, 440, 770), over(2375, 2470, 580, 680), over(KEEL_64.x0, KEEL_64.x1, 100, KEEL_64.top), step, ...(easy ? [over(PLANKS_64[0][0] - 10, KEEL_64.x0, 100, PLANKS_64[0][2])] : []), wall(WALLS_64.stern), ...PLANKS_64.slice(easy ? 1 : 0).map(([x0, x1, up]) => plank(x0, x1, up)),
        board(3890, 4030), board(5860, 6000), board(7210, 7360), wall(WALLS_64.root), over(9360, 10160, 440, 590), over(9460, 9620, 590, 770), over(RIBS_64.near[0], RIBS_64.near[1], 340, TOP), over(RIBS_64.far[0], RIBS_64.far[1], 300, TOP), board(11110, 11250),
        board(14590, 14730), over(12840, 12960, 262, 352), over(12960, 13560, 300, 430), over(13200, 13420, 560, 780), over(15880, 16060, 330, 780),
      ],
      flags: [...outFlags, ...homeFlags], water, petals: OUT.map(([x, up]) => ({ ...f(x, up), n: 1 })),
      hearts: easy ? [...outFlags.map((q) => ({ x: q.x - 60, floor: q.floor })), ...homeFlags.map((q) => ({ x: q.x + 40, floor: q.floor }))] : [f(6325, 277), f(10060, 170)],
      dot: [{ x0: 0, x1: Y64.width, sits: { x: DOOR_64.x + 95, floor: y(DOOR_64.up) }, sleeps: tideMoves('sea', 0), wakes: 400 }],
      lookAlong: [{ ...{ at: DOOR_64.spawn, floor: y(DOOR_64.start) }, path: [[400, y(1130)]], sideways: true }],
      // (a piranha in each of the last two puddles: rings, then up. He looks before he leaps: the lead, 12-23)
      rings: [{ at: 14220, up: 'piranha' }, { at: 14865, up: 'piranha', every: 3 }],
      // (his own way, out: seen again from over it, going home. Not on the wreck's wood)
      prints: [{ x0: 360, x1: 2150, y0: y(560), y1: y(150) }, { x0: 3700, x1: 16060, y0: y(560), y1: y(150) }],
      digs: [
        { id: 'first', kind: 'wall', x0: 1460, x1: 1560, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        { id: 'spoon', kind: 'mound', x0: 1790, x1: 1890, top: y(430), floor: y(340), holds: 'spoon', lies: { x: 5360, floor: y(430), top: 90 } },
        { id: 'crab', kind: 'wall', x0: 2160, x1: 2250, top: y(380), floor: y(250), holds: 'crab' },
        { id: 'stern', kind: 'wall', x0: 3510, x1: 3610, top: y(380), floor: y(250), light: 'right' },
        { id: 'root', kind: 'wall', x0: 8140, x1: 8250, top: y(435), floor: y(305), holds: 'petal', light: 'right' },
        { id: 'low', kind: 'wall', x0: 13020, x1: 13120, top: y(300), floor: y(170), light: 'right' },
        { id: 'high', kind: 'wall', x0: 13260, x1: 13360, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        { id: 'sea', kind: 'wall', x0: 15890, x1: 15990, top: y(330), floor: y(170) },
      ],
      tides: [{
        id: 'sea', x0: Y64.x0, x1: Y64.x1, bed, from: 'dry', fish: 12,
        moves: [{
          when: { open: 'sea', at: { x: 15965, floor: y(170) } }, to: y(Y64.mark), gush: { x: 15960, y: y(260), dir: -1 }, back: f(16210, 780),
          mud: { from: 'right', at: CRUX_64.at - (easy ? 300 : 0), start: CRUX_64.at + (easy ? 400 : 570), speed: easy ? 70 : 115 },
        }],
        floats: [{ kind: 'barrel', x: 985, w: 90, on: y(430) }, { kind: 'barrel', x: 1160, w: 90, on: y(430) }, { kind: 'raft', x: 1945, w: 110, on: y(340) }, { kind: 'raft', x: 4618, w: 110, on: y(222) }, { kind: 'canoe', x: 15310, w: 170, on: y(170) }],
        // (the mast he walks over first, foot by the door's bank: the sea stands it up, and its nest is the way to the door)
        masts: [{ x: 825, floor: y(550), long: 310, lies: 1, w: easy ? 140 : 110, wakes: y(440) }],
        petals: HOME.map(([x, up]) => [x, y(up)] as const),
      }],
      says: [
        { x: DOOR_64.spawn, text: LINES_64.door, story: 'Dot', beforeX: 840, passX: 970 },
        { x: 980, text: LINES_64.dig, teach: true, warn: true, unless: 'dug:first', beforeX: 1460, passX: 1600 },
        { x: 2100, text: LINES_64.crab, story: 'Pokey', on: mudOpen('crab') },
        { x: 5260, text: LINES_64.chair, story: 'Pokey', band: [y(480), y(350)], beforeX: 5640 },
        { x: 9560, text: LINES_64.sea, story: 'Pokey', on: tideMoves('sea', 0) },
        // (a band is read 48 px under his feet: this one is gone when he stands on the crux's flag rock)
        { x: 1600, text: LINES_64.mud, story: 'Pokey', on: tideRests('sea', 0), beforeX: CRUX_64.at, band: [y(710), y(0)] },
        { x: 0, text: LINES_64.stay, story: 'Dot', on: 'dot:wakes', beforeX: 700 },
        { x: 0, text: LINES_64.she, story: 'Pokey', on: 'dot:wakes', beforeX: DOOR_64.x + 130 },
      ],
    },
  ];
  return { width: Y64.width, height: Y64.height, spawn: { x: DOOR_64.spawn, floor: y(DOOR_64.start) }, exit: { x: DOOR_64.x, floor: y(DOOR_64.up) }, flagsMet: true, beats };
}
export const LEVEL_64: DirectLevel = { id: '6-4', layouts: [{ normal: build64('normal'), easy: build64('easy') }] };
