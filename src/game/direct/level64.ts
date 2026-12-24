/**
 * 6-4 "Low Tide" (World 6; the lead's plan, reference/design/v2/w6-plan.md "6-4 Low Tide", his rulings of 12-23): the whole level, hand-made.
 * One idea: "I let the sea in! And then I swam over the whole level I just walked!" ONE PLACE, TWICE: he walks and digs it dry one way, and swims
 * it home over the top. What he opened dry he swims through wet. Heights in this file are `up`: px over the deepest mud. The sea's mark is 740.
 *
 *   1 THE DOOR          straight over him, far too high; one slow look at it. The first puddle
 *   2 SCOOP             a wall he must dig (a petal), a mound (a spoon), a raft and two barrels lying about
 *   3 THE WRECK         dug at the bow (the cross crab), up five planks that give and over the keel, dug again at the stern
 *   4 THE FLATS         puddles to leap, and between them dry leaps on a deck and a lump of hull; the hill where the one chair will stand; the root wall he digs
 *   5 LOOK UP           a boat over his head, flags nobody could reach; the ribs of a great wreck, over a hill and down; the second long puddle
 *   6 TWO WALLS         a high one or a low one, a long tunnel. Dig one, or both
 *   7 THE LAST WALL     two more puddles, the canoe, and the sea behind it: it comes because he let it in
 *   8 HOME              over the top, the other way: flag rocks to leap, his own holes, under a rib, over the hill, under a rib
 *   9 THE CRUX          the gray wakes behind him: down through the stern, over the keel, a flag, down through the first hole he ever dug,
 *                       two barrels, the leap to the nest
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
  door: 'say.6-4.door', dig: 'say.6-4.dig', crab: 'say.6-4.crab', sea: 'say.6-4.sea', mud: 'say.6-4.mud', stay: 'say.6-4.stay', she: 'say.6-4.she',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-4: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_64 = Object.fromEntries(Object.entries(LINE_IDS_64).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_64, string>;

/** the world, its deepest mud, the sea's mark over it; the sea's two ends */
export const Y64 = { width: 15600, height: 1700, bed: 1560, mark: 740, x0: 600, x1: 15406 } as const;
/** the door, the nest and the start's floor (up): the door out of reach of any leap from the water, over the nest by a hop and a second one */
// (he starts at 680, in a hollow that begins at 600: from the door, upright, all under the ledge is earth, never a corner of water (the lead, 12-23))
export const DOOR_64 = { x: 290, up: 1030, start: 550, spawn: 680 } as const;
/** the walls he dives under: their holes' floors and roofs (up) */
export const WALLS_64 = { first: { x0: 1390, x1: 1640, floor: 430 }, stern: { x0: 3470, x1: 3710, floor: 250 }, root: { x0: 7436, x1: 7686, floor: 305 } } as const;
/** the wreck's KEEL, solid down to its bed. Out, dry, he climbs over it by the planks inside the wreck; home, wet, nothing leads through it or
 *  round it: he leaps it. (The lead, 12-23: "A crux that can be gone round is not there") */
export const KEEL_64 = { x0: 2920, x1: 3160, top: 880 } as const;
/** the planks he climbs it by, over the bilge: from, to, up. Each gives under him */
export const PLANKS_64: ReadonlyArray<readonly [number, number, number]> = [[2790, 2920, 320], [2580, 2750, 430], [2830, 2920, 540], [2645, 2790, 648], [2830, 2920, 755]];
/** the ribs of the great wreck, hanging over two valleys with a hill between: going home he dives under the far one, over the hill, under the near one */
export const RIBS_64 = { near: [9811, 10061], far: [11031, 11281] } as const;
/** a piece of the boat's own keel, hung under it: [x0, x1, up of its foot]. Without it he swims home under the ribs and the boat for 5.5 s with a still thumb (wayPace.ts) */
export const FIN_64 = [9300, 9400, 320] as const;
/** the wreck's other half, over the way home: he dives under the one piece and climbs through the door the other makes with the hill (from, to, up of its foot) */
export const HALF_64 = { dive: [6080, 6420, 415], door: [5420, 5650, 670] } as const;
/** where the gray wakes, and where its front begins: out of his picture behind the crux's flag */
export const CRUX_64 = { flag: 3960, at: 5700, /** he says so once he is out of the door */ says: 5400, /** one more past the keel, before the last dive (the lead, 12-23); too far from the wreck to be reached dry */ last: 1790 } as const;
/** the narrow roots standing in the two long puddles: from, to, over the water */
export const ROOTS_64: ReadonlyArray<readonly [number, number, number]> = [[6580, 6672, 14], [6822, 6914, 28], [11626, 11718, 14], [11868, 11960, 43]];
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
  /** a deck to stand on with the sea in: boards on two posts of the wreck, down to the ground, dry and wet (never on a liana: leaves are what he climbs) */
  const deck = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up), thin: 40 }), board = (x0: number, x1: number) => deck(x0, x1, 763);
  const wall = (w: { x0: number; x1: number; floor: number }) => over(w.x0, w.x1, w.floor + HOLE, TOP);
  const f = (x: number, up: number) => ({ x, floor: y(up) });
  // ── the ground, end to end: [to, up], and a puddle is [to, 'puddle']
  type Run = readonly [number, number | 'puddle'];
  const RUN: Run[] = [
    [360, DOOR_64.up], [600, 765], [860, 550], [965, 'puddle'], [1700, 430], [2090, 340], [2710, 250], [KEEL_64.x0, 'puddle'], [3690, 250], [4255, 220], [4405, 'puddle'], [4600, 297], [4745, 222], [4960, 175], [5040, 299],
    [5180, 400], [5640, 510], [5850, 320], [6000, 'puddle'], [6135, 200], [6300, 150], [6360, 277], [6430, 200], [7064, 'puddle'], [7185, 288], [7260, 200], [7776, 305], [8026, 370], [8256, 400], [8406, 260], [8726, 250], [9076, 160], [9246, 240], [9626, 170], [9726, 250], [10146, 170], [10256, 260], [10366, 350], [10476, 440], [10616, 530], [10726, 440], [10836, 350], [10946, 260], [11366, 170], [11476, 200], [12110, 'puddle'], [12160, 305], [12215, 215], [13226, 170], [13326, 260], [13516, 190], [13666, 'puddle'],
    [13886, 267], [14156, 170], [14306, 'puddle'], [14506, 247], [15406, 170], [15530, 780], [Y64.width, TOP],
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
  const hold = easy ? 1.7 : undefined, plank = (x0: number, x1: number, up: number): Floor => ({ x0: easy ? x0 - 10 : x0, x1: easy ? x1 + 10 : x1, y: y(up), thin: 22, crumble: true, planks: true, ropes: true, ...(hold ? { crumbleAfter: hold } : {}) });
  // (the one step out of the water between keel and stern, a gap from either: out, round, and leap. Easy: it reaches nearer the keel)
  const step = board(KEEL_64.x1 + (easy ? 100 : 130), KEEL_64.x1 + 230);
  // ── the way home, as petals lie along it: [x, up]. At most six on a screen, his way out counted in, and none under a leap (petals.test.ts)
  const HOME: Array<[number, number]> = [
    [15090, 690], [14930, 690], [14426, 650], [14176, 700], [14026, 840], [13876, 700], [13176, 640], [12926, 700], [12676, 850], [12426, 700], [12126, 680], [11626, 790], [11426, 640], [11326, 330], [11156, 250], [10991, 330], [10776, 640], [10546, 840], [10326, 640], [10106, 330], [9936, 270], [9771, 350], [9626, 700], [9056, 700], [8906, 840], [8756, 700], [8226, 720],
    [7826, 480], [7640, 360], [7260, 640], [7285, 840], [7060, 700], [6660, 690], [6530, 540], [6420, 370], [6250, 385], [5930, 840], [5855, 480], [5655, 590], [5540, 625], [5320, 600], [5130, 650], [4660, 700], [4210, 740], [3960, 840],
    [3810, 600], [3750, 320], [3340, 420], [3200, 690], [3095, 950], [2300, 700], [1900, 640], [1700, 600], [1565, 480], [1370, 560], [1205, 830], [1030, 850], [625, 1010], [450, 1090],
    // (down from the keel to the floor; under the door: the way is right, up by the nest)
    [3215, 420], [560, 815],
  ];
  // ── and the petals he walks by on the way out, on the dry floor: [x, up]
  const OUT: Array<[number, number]> = [[2340, 250], [4210, 220], [5000, 299], [8190, 400], [8440, 250], [8680, 250], [9000, 160], [9280, 170], [9520, 170], [10650, 440], [12210, 170], [12820, 170], [13060, 170], [13380, 190], [14590, 170], [14870, 170]];
  const outFlags = [f(1740, 340), f(KEEL_64.x0 + 120, KEEL_64.top), f(4120, 220), f(5550, 510), f(7130, 288), f(7356, 305), f(9166, 240), f(10421, 440), f(11421, 200), f(13286, 260)];
  const homeFlags = [{ ...f(14026, 763), swim: true as const }, { ...f(12676, 780), swim: true as const }, { ...f(10546, 763), swim: true as const }, { ...f(8906, 770), swim: true as const }, { ...f(7285, 763), swim: true as const }, { ...f(5930, 763), swim: true as const }, { ...f(CRUX_64.flag, 763), swim: true as const }, { ...f(CRUX_64.last, 763), swim: true as const }];
  const beats: Beat[] = [
    {
      name: '1 the whole level, out and home', x0: 0, x1: Y64.width, floors: [
        ...floors, over(360, 480, 940, DOOR_64.up), over(480, 670, 860, 950), over(600, 720, 675, 765),
        wall(WALLS_64.first),
        over(2150, 2260, 380, 470, { hull: true }), over(2150, 2470, 440, 580, { hull: true }), over(2150, 2200, 580, 700, { hull: true }), over(2470, 2570, 440, 770, { hull: true }), over(2375, 2470, 580, 680, { hull: true }), over(KEEL_64.x0 - 2, KEEL_64.x1, 250, KEEL_64.top, { hull: true }), step, ...(easy ? [over(PLANKS_64[0][0] - 10, KEEL_64.x0, 100, PLANKS_64[0][2])] : []), { ...wall(WALLS_64.stern), hull: true as const }, ...PLANKS_64.slice(easy ? 1 : 0).map(([x0, x1, up]) => plank(x0, x1, up)),
        board(1730, 1850), deck(2560, 2930, 1020), board(3890, 4030), deck(4815, 4890, 295), over(6172, 6264, 150, 262, { hull: true }), board(5860, 6000), over(HALF_64.dive[0], HALF_64.dive[1], HALF_64.dive[2], TOP, { hull: true }), over(HALF_64.door[0], HALF_64.door[1], HALF_64.door[2], 763, { hull: true }), board(7210, 7360), wall(WALLS_64.root), over(8726, 9526, 440, 590, { hull: true }), over(8826, 8986, 590, 770, { hull: true }), over(FIN_64[0], FIN_64[1], FIN_64[2], 440, { hull: true }), over(RIBS_64.near[0], RIBS_64.near[1], 340, TOP, { hull: true }), over(RIBS_64.far[0], RIBS_64.far[1], 300, TOP, { hull: true }), board(10476, 10616),
        board(13956, 14096), over(12206, 12326, 262, 352), over(12326, 12926, 300, 430), over(12566, 12786, 560, 780),
      ],
      flags: [...outFlags, ...homeFlags], water, petals: OUT.map(([x, up]) => ({ ...f(x, up), n: 1 })),
      hearts: easy ? [...outFlags.map((q) => ({ x: q.x === 1740 ? 1722 : q.x - 60, floor: q.floor })), ...homeFlags.map((q) => ({ x: q.x + 40, floor: q.floor }))] : [f(6325, 277), f(9426, 170)],
      dot: [{ x0: 0, x1: Y64.width, sits: { x: DOOR_64.x + 95, floor: y(DOOR_64.up) }, sleeps: tideMoves('sea', 0), wakes: 400 }],
      lookAlong: [{ ...{ at: DOOR_64.spawn, floor: y(DOOR_64.start) }, path: [[400, y(1130)]], sideways: true },
        // (and from the keel down to the sand: it is a drop, not a hole)
        { at: KEEL_64.x0 + 120, floor: y(KEEL_64.top), path: [[3260, y(300)]], sideways: true }],
      // (a piranha in each of the last two puddles: rings, then up. He looks before he leaps: the lead, 12-23)
      rings: [{ at: 13586, up: 'piranha' }, { at: 14231, up: 'piranha', every: 3 }],
      // (his own way, out: seen again from over it, going home. Not on the wreck's wood, nor on the roots of the two long puddles: the sea takes those, and the
      //  prints hung in open water. READ-2, 12-23)
      prints: [[600, 2150], [3700, 6430], [7064, 11476], [12110, 15406]].map(([x0, x1]) => ({ x0, x1, y0: y(560), y1: y(150) })),
      digs: [
        { id: 'first', kind: 'wall', x0: 1460, x1: 1560, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        { id: 'spoon', kind: 'mound', x0: 1790, x1: 1890, top: y(430), floor: y(340), holds: 'spoon' },
        { id: 'crab', kind: 'wall', x0: 2160, x1: 2250, top: y(380), floor: y(250), holds: 'crab' },
        { id: 'stern', kind: 'wall', x0: 3510, x1: 3610, top: y(380), floor: y(250), light: 'right' },
        { id: 'root', kind: 'wall', x0: 7506, x1: 7616, top: y(435), floor: y(305), holds: 'petal', light: 'right' },
        { id: 'low', kind: 'wall', x0: 12386, x1: 12486, top: y(300), floor: y(170), light: 'right' },
        { id: 'high', kind: 'wall', x0: 12626, x1: 12726, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        // (the last one stands in the open, no roof over it and a solid cliff behind: a child who does not turn is lifted to the top by the sea, never held
        //  under a roof, and the first petals home are in the picture there, upright too. READ-2, 12-23)
        { id: 'sea', kind: 'wall', x0: 15256, x1: 15356, top: y(400), floor: y(170) },
      ],
      tides: [{
        id: 'sea', x0: Y64.x0, x1: Y64.x1, bed, from: 'dry', fish: 12,
        moves: [{
          when: { open: 'sea', at: { x: 15331, floor: y(170) } }, to: y(Y64.mark), gush: { x: 15400, y: y(310), dir: -1, carries: 260 }, back: f(15450, 780),
          mud: { from: 'right', at: CRUX_64.at - (easy ? 300 : 0), start: CRUX_64.at + (easy ? 400 : 570), speed: easy ? 70 : 115 },
        }],
        floats: [{ kind: 'barrel', x: 985, w: 90, on: y(430) }, { kind: 'barrel', x: 1160, w: 90, on: y(430) }, { kind: 'raft', x: 1945, w: 110, on: y(340) }, { kind: 'raft', x: 4618, w: 110, on: y(222) }, { kind: 'canoe', x: 14676, w: 170, on: y(170) }],
        // (the mast he walks over first, foot by the door's bank: the sea stands it up, and its nest is the way to the door)
        masts: [{ x: 825, floor: y(550), long: 310, lies: 1, w: easy ? 140 : 110, wakes: y(440) }],
        petals: HOME.map(([x, up]) => [x, y(up)] as const),
      }],
      says: [
        { x: 0, text: LINES_64.door, story: 'Dot', teach: true, on: 'dug:first' },
        { x: 980, text: LINES_64.dig, teach: true, warn: true, unless: 'dug:first', beforeX: 1460, passX: 1600 },
        { x: 2480, text: LINES_64.crab, story: 'Pokey', teach: true, beforeX: 3400 },
        // (OWED with ART-W6's painted chair and table, x 5360 on the hill; until they stand there nobody speaks of them (the lead, 12-23). Then: chair: 'say.6-4.chair'
        //  in LINE_IDS_64, { x: 5260, text: LINES_64.chair, story: 'Pokey', band: [y(560), y(430)], beforeX: 5640 } here, and on the spoon's dig
        //  lies: { x: 5360, floor: y(510), top: 90 })
        { x: 8926, text: LINES_64.sea, story: 'Pokey', on: tideMoves('sea', 0) },
        // (a band is read 48 px under his feet: this one is gone when he stands on the crux's flag rock)
        { x: 1600, text: LINES_64.mud, story: 'Pokey', on: tideRests('sea', 0), beforeX: CRUX_64.says, band: [y(710), y(0)] },
        { x: 0, text: LINES_64.stay, story: 'Dot', on: 'dot:wakes', beforeX: 700 },
        { x: 0, text: LINES_64.she, story: 'Pokey', on: 'dot:wakes', beforeX: DOOR_64.x + 130 },
      ],
    },
  ];
  // (their posts: pictures, hung on the first puddle's row, which draws them wherever they stand)
  const every = beats[0].floors!, posts = every.filter((q) => q.thin === 40).flatMap((q) => [0.2, 0.8].map((k, i) => {
    const x = Math.round(q.x0 + (q.x1 - q.x0) * k), under = Math.min(...every.filter((g) => g !== q && g.y > q.y + 40 && x > g.x0 && x < g.x1 && !g.crumble).map((g) => g.y));
    return { n: 'stilt' as const, x, b: q.y + 14, w: 18, foot: under + 6, v: (i % 2) as 0 | 1 };
  }));
  // (and the timbers the wreck lies on: the boat over his head, the deck's far end; he walks between them)
  const props = ([[8760], [9010], [9260], [9492], [2494], [2546], [HALF_64.dive[0] + 26, HALF_64.dive[2]], [HALF_64.dive[1] - 26, HALF_64.dive[2]], [HALF_64.door[0] + 24, HALF_64.door[2]], [HALF_64.door[1] - 32, HALF_64.door[2]],
    // (and what the mud held up: dug away, the wreck stands on these; and the ribs over the two valleys. READ-1)
    [WALLS_64.stern.x0 + 24, 380], [WALLS_64.stern.x1 - 24, 380], [RIBS_64.near[0] + 26, 340], [RIBS_64.near[1] - 26, 340], [RIBS_64.far[0] + 26, 300], [RIBS_64.far[1] - 26, 300]] as Array<[number, number?]>).map(([x, up = 440], i) => {
    const under = Math.max(...every.filter((g) => g.thin === undefined && x > g.x0 && x < g.x1).map((g) => Y64.bed - g.y));
    return { n: 'stilt' as const, x, b: y(up), w: 24, foot: y(under) + 6, v: (i % 2) as 0 | 1 };
  });
  water[0] = { ...water[0], dress: [...posts, ...props] };
  return { width: Y64.width, height: Y64.height, spawn: { x: DOOR_64.spawn, floor: y(DOOR_64.start) }, exit: { x: DOOR_64.x, floor: y(DOOR_64.up) }, flagsMet: true,
    // (she sits on the door: past the first wall she is out of earshot, and says nothing of her own (the lead, 12-23))
    dotFar: [{ x0: 1650, x1: Y64.width }], beats };
}
export const LEVEL_64: DirectLevel = { id: '6-4', layouts: [{ normal: build64('normal'), easy: build64('easy') }] };
