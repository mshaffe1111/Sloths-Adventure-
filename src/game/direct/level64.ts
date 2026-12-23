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
 * hold longer; the gray wakes later and further off, and comes slower; a wider nest; a heart by every flag on the way out.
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
export const Y64 = { width: 15800, height: 1700, bed: 1560, mark: 740, x0: 360, x1: 15500 } as const;
/** the door, the nest and the start's floor (up): the door out of reach of any leap from the water, over the nest by a hop and a second one */
export const DOOR_64 = { x: 290, up: 1030, start: 550, spawn: 470 } as const;
/** the walls he dives under: their holes' floors and roofs (up) */
export const WALLS_64 = { first: { x0: 1390, x1: 1640, floor: 430 }, stern: { x0: 2890, x1: 3130, floor: 250 }, root: { x0: 7510, x1: 7760, floor: 305 } } as const;
/** the ribs of the great wreck, hanging over two valleys with a hill between: going home he dives under the far one, over the hill, under the near one */
export const RIBS_64 = { near: [9885, 10135], far: [11105, 11355] } as const;
/** where the gray wakes, and where its front begins: out of his picture behind the crux's flag */
export const CRUX_64 = { flag: 3400, at: 4500 } as const;
/** the narrow roots standing in the two long puddles: from, to, over the water */
export const ROOTS_64: ReadonlyArray<readonly [number, number, number]> = [[6020, 6112, 14], [6262, 6354, 28], [6850, 6942, 14], [7092, 7184, 43]];
/** Easy: a puddle is this much narrower (px) */
export const EASY_64 = 25;
/** a hole he digs is this high */
const HOLE = 130, TOP = 1110;

export function build64(s: Setting): DirectLayout {
  const easy = s === 'easy', { bed } = Y64, y = (up: number) => bed - up;
  const land = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: y(up) });
  /** something over his head, from its underside to its top. 90 px deep or more it is painted wood, under 50 a thin shelf; between the two the ground's
   *  drawer takes it for earth and paints it down to the bottom of the picture: never that */
  const over = (x0: number, x1: number, lo: number, hi: number, o: Partial<Floor> = {}): Floor => {
    if (hi - lo >= 50 && hi - lo < 90) throw new Error(`6-4: the wood at x ${x0} is ${hi - lo} px deep: under 50, or 90 and more`);
    return { x0, x1, y: y(hi), thin: hi - lo, ...o };
  };
  const wall = (w: { x0: number; x1: number; floor: number }) => over(w.x0, w.x1, w.floor + HOLE, TOP);
  const f = (x: number, up: number) => ({ x, floor: y(up) });
  // ── the ground, end to end: [to, up], and a puddle is [to, 'puddle']
  type Run = readonly [number, number | 'puddle'];
  const RUN: Run[] = [
    [360, DOOR_64.up], [860, 550], [965, 'puddle'], [1700, 430], [2090, 340], [2440, 250], [2840, 'puddle'], [3130, 250], [3695, 220], [3845, 'puddle'], [4040, 297], [4185, 222], [4335, 'puddle'], [4480, 299],
    [4620, 370], [5080, 430], [5290, 320], [5440, 'puddle'], [5575, 200], [5725, 'puddle'], [5800, 277], [5870, 200], [6504, 'puddle'], [6625, 288], [6700, 200], [7334, 'puddle'], [7850, 305], [8100, 370], [8330, 400], [8480, 260], [8800, 250], [9150, 160], [9320, 240], [9700, 170], [9800, 250], [10220, 170], [10330, 260], [10440, 350], [10550, 440], [10690, 530], [10800, 440], [10910, 350], [11020, 260], [11440, 170], [11550, 260], [11700, 220], [11980, 250], [12100, 170], [12200, 260], [13300, 170], [13400, 260], [13590, 190], [13740, 'puddle'],
    [13960, 267], [14230, 170], [14380, 'puddle'], [14580, 247], [15500, 170], [Y64.width, 780],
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
  const hold = easy ? 1.7 : undefined, plank = (x0: number, x1: number): Floor => ({ x0, x1, y: y(250), thin: 22, crumble: true, ...(hold ? { crumbleAfter: hold } : {}) });
  // ── the way home, as petals lie along it: [x, up]
  const HOME: Array<[number, number]> = [
    [15050, 690], [14500, 650], [14250, 700], [14100, 840], [13950, 700], [13250, 640], [13000, 700], [12750, 850], [12500, 700], [12200, 680], [11700, 790], [11500, 640], [11400, 330], [11230, 250], [11065, 330], [10850, 640], [10620, 840], [10400, 640], [10180, 330], [10010, 270], [9845, 350], [9700, 700], [9130, 700], [8980, 840], [8830, 700], [8300, 720],
    [7900, 480], [7820, 360], [7635, 355], [7450, 380], [7330, 640], [6900, 740], [6725, 840], [6500, 700], [5520, 700], [5370, 840], [5220, 690], [5040, 620], [4840, 590], [4620, 620], [4100, 700], [3650, 740], [3400, 840],
    [3250, 600], [3190, 320], [3010, 310], [2840, 420], [2700, 690], [2480, 930], [2300, 700], [1900, 640], [1700, 500], [1515, 480], [1370, 560], [1205, 830], [1030, 850], [830, 920], [625, 1010], [450, 1090],
  ];
  const outFlags = [f(1740, 340), f(3560, 220), f(4990, 430), f(6570, 288), f(7430, 305), f(9240, 240), f(10495, 440), f(11900, 250), f(13360, 260)];
  const homeFlags = [f(14100, 770), f(12750, 780), f(10620, 770), f(8980, 770), f(6725, 770), f(5370, 770), f(CRUX_64.flag, 770)];
  const beats: Beat[] = [
    {
      name: '1 the whole level, out and home', x0: 0, x1: Y64.width, floors: [
        ...floors, over(360, 480, 940, DOOR_64.up), over(480, 670, 860, 950), over(easy ? 755 : 770, easy ? 895 : 880, 834, 860), over(360, 720, 675, 765),
        wall(WALLS_64.first),
        over(2150, 2260, 380, 470), over(2150, 2780, 440, 580), over(2150, 2200, 580, 700), over(2420, 2540, 580, 870), over(2540, 2650, 580, 772), wall(WALLS_64.stern), ...(easy ? [plank(2520, 2620), plank(2700, 2800)] : [plank(2540, 2620), plank(2725, 2805)]),
        over(3330, 3470, 560, 770), over(5300, 5440, 520, 770), over(6650, 6800, 480, 770), wall(WALLS_64.root), over(8800, 9600, 440, 590), over(8900, 9060, 590, 770), over(RIBS_64.near[0], RIBS_64.near[1], 340, TOP), over(RIBS_64.far[0], RIBS_64.far[1], 300, TOP), over(10550, 10690, 670, 770),
        over(14030, 14170, 520, 770), over(12280, 12400, 262, 352), over(12400, 13000, 300, 430), over(12640, 12860, 560, 780), over(15320, 15500, 330, 780),
      ],
      flags: [...outFlags, ...homeFlags], water,
      hearts: easy ? outFlags.map((q) => ({ x: q.x - 60, floor: q.floor })) : [f(5765, 277), f(9500, 170)],
      dot: [{ x0: 0, x1: Y64.width, sits: { x: DOOR_64.x + 95, floor: y(DOOR_64.up) }, sleeps: tideMoves('sea', 0), wakes: 170 }],
      lookAlong: [{ ...{ at: DOOR_64.spawn, floor: y(DOOR_64.start) }, path: [[400, y(1130)]], sideways: true }],
      // (OWED: a fish in each of the last two puddles, the lead's yes of 12-23: rings: [{ at: 13660, up: 'fish' }, { at: 14305, up: 'fish', every: 3 }].
      //  ringsUp.ts refuses it inside a tide, every floor there being a bed, dry or not; told to ENG-W6TIDE and ENG-W6A. And he wants a darker fish)
      digs: [
        { id: 'first', kind: 'wall', x0: 1460, x1: 1560, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        { id: 'spoon', kind: 'mound', x0: 1790, x1: 1890, top: y(430), floor: y(340), holds: 'spoon' },
        { id: 'crab', kind: 'wall', x0: 2160, x1: 2250, top: y(380), floor: y(250), holds: 'crab' },
        { id: 'stern', kind: 'wall', x0: 2950, x1: 3050, top: y(380), floor: y(250), light: 'right' },
        { id: 'root', kind: 'wall', x0: 7580, x1: 7690, top: y(435), floor: y(305), holds: 'petal', light: 'right' },
        { id: 'low', kind: 'wall', x0: 12460, x1: 12560, top: y(300), floor: y(170), light: 'right' },
        { id: 'high', kind: 'wall', x0: 12700, x1: 12800, top: y(560), floor: y(430), holds: 'petal', light: 'right' },
        { id: 'sea', kind: 'wall', x0: 15330, x1: 15430, top: y(330), floor: y(170) },
      ],
      tides: [{
        id: 'sea', x0: Y64.x0, x1: Y64.x1, bed, from: 'dry', fish: 12,
        moves: [{
          when: { open: 'sea', at: { x: 15405, floor: y(170) } }, to: y(Y64.mark), gush: { x: 15400, y: y(260), dir: -1 }, back: f(15650, 780),
          mud: { from: 'right', at: CRUX_64.at - (easy ? 300 : 0), start: CRUX_64.at + (easy ? 400 : 570), speed: easy ? 70 : 115 },
        }],
        floats: [{ kind: 'barrel', x: 985, w: 90, on: y(430) }, { kind: 'barrel', x: 1160, w: 90, on: y(430) }, { kind: 'raft', x: 1945, w: 110, on: y(340) }, { kind: 'raft', x: 4058, w: 110, on: y(222) }, { kind: 'canoe', x: 14750, w: 170, on: y(170) }],
        petals: HOME.map(([x, up]) => [x, y(up)] as const),
      }],
      says: [
        { x: DOOR_64.spawn, text: LINES_64.door, story: 'Dot', beforeX: 840 },
        { x: 980, text: LINES_64.dig, teach: true, warn: true, unless: 'dug:first', beforeX: 1460, passX: 1600 },
        { x: 2100, text: LINES_64.crab, story: 'Pokey', on: mudOpen('crab') },
        { x: 4700, text: LINES_64.chair, story: 'Pokey', band: [y(560), y(400)], beforeX: 5080 },
        { x: 9000, text: LINES_64.sea, story: 'Pokey', on: tideMoves('sea', 0) },
        { x: 1600, text: LINES_64.mud, story: 'Pokey', on: tideRests('sea', 0), beforeX: CRUX_64.at },
        { x: 0, text: LINES_64.stay, story: 'Dot', on: 'dot:wakes', beforeX: 700 },
        { x: 0, text: LINES_64.she, story: 'Pokey', on: 'dot:wakes', beforeX: DOOR_64.x + 130 },
      ],
    },
  ];
  return { width: Y64.width, height: Y64.height, spawn: { x: DOOR_64.spawn, floor: y(DOOR_64.start) }, exit: { x: DOOR_64.x, floor: y(DOOR_64.up) }, flagsMet: true, beats };
}
export const LEVEL_64: DirectLevel = { id: '6-4', layouts: [{ normal: build64('normal'), easy: build64('easy') }] };
