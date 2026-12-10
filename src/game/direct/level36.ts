/**
 * 3-6 "Grandma's Things" (the map's "all ferns look alike"): the whole level, hand-made (the board's recommendation, reference/design/v2/3-6.md
 * section 6: Pitch 1's fern doors as the spine, Pitch 3's two layers and numbers, Pitch 2's Dot; the lead's change, Matt 12-04: the right fern
 * GLINTS IN DOT'S LIGHT; the lead's plan rulings, DIRECT-36 1:53 PM). One idea: "the one where Dot carries the light, and the fern that
 * glints is a door to a hidden room with Grandma's things".
 *
 * This file IS the level: every floor, vine, fern, hollow, shelf, flag, heart and line stands where it is written here, the same on every
 * play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (Dot's light: dotLamp.ts,
 * pieces/lampPiece.ts, lampCheck.ts; the search ferns, fern doors and hollows: fernPiece.ts). Its geometry is the toys', flown: the cliff
 * and its vine and the crumbling shelves (direct/lampHarness.ts), the door hollow and the curtain hollow (direct/fernHarness.ts), the root
 * over soft water (level34.ts's numbers).
 *
 * The words are Matt's: each is ONE row in dotLinesData.ts (by id, LINE_IDS_36), read here; directLevel36.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the floors (y of a top): the ground, a cliff up (300 px, a vine), a cliff up again; the secret nook's shelf, one vine more */
export const Y = { low: 1400, mid: 1100, high: 800, nook: 500, height: 1600 } as const;
/** a ditch's width and depth (px): he drops in and hops out (40 px: a single press's step, flight.ts), never a fall */
export const DITCH = { w: 80, deep: 40 } as const;
/** a root's height over its floor on each setting (3-4's: a held jump catches it on Normal, a tap on Easy) */
const ROOT_UP = { normal: 190, easy: 170 } as const;
/** how far under the ground a crumbling run's dip lies (px): the lamp toy's 90 on Normal; Easy 50, a single hop back up */
const DIP = { normal: 90, easy: 50 } as const;

/** the level's lines by their dotLinesData id (Matt's words, PROPOSED 10:42 AM 12-10: a change from him is a text edit in that one row) */
export const LINE_IDS_36 = {
  lamp: 'say.3-6.lamp', lamp2: 'say.3-6.lamp2', wrong: 'say.3-6.wrong', rude: 'say.3-6.rude', dew: 'say.3-6.dew',
  doorPokey: 'say.3-6.door.pokey', doorDot: 'say.3-6.door.dot', steady: 'say.3-6.steady', exit: 'say.3-6.exit',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`3-6: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_36 = Object.fromEntries(Object.entries(LINE_IDS_36).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_36, string>;

/** Grandma's things in 3-6 (fernPiece.ts THINGS; names from its THINGS, the brief: the yarn and the hairpin are kept for later levels) */
export const THINGS_36 = { thimble: 'thimble', spectacles: 'spectacles', buttontin: 'buttontin', brooch: 'brooch', locket: 'locket' } as const;

/** where each piece stands (x), beat by beat: the tests and the stills read them here. A line that follows another (the second of a pair,
 *  Pokey's after the dew line) is laid where Dot's queue first shows it, never sooner: her queue keeps 3-7 s between cards (the lines
 *  trace, DIRECT-36 3:05 PM: laid 60 px after its first, the second card showed 650-960 px on) */
export const X = {
  width: 37500, spawn: 160, exit: 37100,
  /** beat 1: the boot-dark doorway: the dark starts; the glowworm that climbs onto Dot; her light from lampFrom to the end; her line once she
   *  has it (the lead's ruling 2, 1:53 PM) */
  dark: 2000, glowworm: 2250, lampFrom: 2350, sayLamp: 2500, sayLamp2: 2750,
  /** beat 2: the wrong fern on the way (her line at the crouch), then the clearing's five, the thimble the one that glints */
  wrong1: 4300, clearing: [5300, 5550, 5800, 6050, 6300] as const, thimble: 5800,
  /** beat 3: the first fern door (the spectacles) and its hollow, the way on: a dead end until it is found */
  door1: 6836, hollow1: { x0: 6900, x1: 7500 }, sayDoorPokey: 7000, sayDoorDot: 7850,
  /** beat 4: the two cliffs up (each a vine 24 px before it), the nook's vine and shelf, its lonely fern (the brooch), the trail to it; then the
   *  high walk, a step up and a fern in it, each ledge coming into her light as he gets there */
  cliff1: 8600, cliff2: 9500, nookVine: 10000, nook: { x0: 10024, x1: 10400 }, brooch: 10250, trail: [9800, 9880, 9960] as const,
  highStep: [10900, 12400] as const, highFern: 11250,
  /** beat 5: down to the pool; the dew decoy: a wrong fern under a sleeping glowworm; her dew line past it */
  drop1: 13000, pool: 13400, heart: 13800, dew: 14200, sayDew: 14400,
  /** beat 6: the ferns run: ledges every 700 px (up 50, down 50), Pokey's line, wrong and rude ferns (the first rude one says hers), then the
   *  curtain hollow (the fern toy's, flown: a stair onto its roof, its mouth facing back behind the curtain; the locket) */
  sayPokey: 15700, ledges: [15500, 16200, 16900, 17600, 18300, 19000, 19700, 20400, 21100, 21800, 22500, 23300, 24100] as const,
  run: [
    { x: 15600, holds: 'wrong' }, { x: 16000, holds: 'wrong' }, { x: 16800, holds: 'rude' }, { x: 17100, holds: 'wrong' }, { x: 17400, holds: 'rude' },
    { x: 17900, holds: 'wrong' }, { x: 18600, holds: 'wrong' }, { x: 19200, holds: 'rude' }, { x: 19500, holds: 'wrong' }, { x: 20000, holds: 'wrong' },
    { x: 20800, holds: 'rude' }, { x: 21000, holds: 'wrong' }, { x: 21450, holds: 'wrong' }, { x: 22150, holds: 'rude' }, { x: 22800, holds: 'wrong' }, { x: 23600, holds: 'wrong' },
  ] as const,
  rude1: 16800, stair: [{ x0: 24580, x1: 24690, up: 55 }, { x0: 24690, x1: 24800, up: 105 }] as const,
  hollow2: { x0: 24800, x1: 25400 }, curtain: 25462, locket: 25060,
  /** beat 7: the root bridge over soft water (its ends ROPE_OVERLAP, 44, over each lip: levelCheck's join), a glowworm awake over the gap */
  gap: [26200, 26700] as const, root: [26200 - 44, 26700 + 44] as const,
  /** beat 8: the crumble taught over solid floor; then the crumbling climb: three runs of three shelves level with the ground (the lamp
   *  toy's, flown: 140 wide, 60 apart; four in a run drowned the child and middle tiers, DIRECT-36 2:10 PM), a solid pillar between runs
   *  (a flag on the first), a ledge, and a vine up the cliff to the high landing. Under each run a dip, 90 px down (the toy's: a fall is
   *  time, never a life; over water, three runs drowned every tier but the adult, castBots seeds 1-8, DIRECT-36 2:12 PM); on the high
   *  landing the toy's pit, 110 px, its rims glowing (lampHarness D), soft moss under it (Easy: a floor) */
  teach: [27300, 27440] as const, pit: [27700, 30220] as const,
  runs: [[27700, 28360], [28700, 29360], [29560, 30220]] as const, pillars: [[28360, 28700], [29360, 29560]] as const,
  shelves: [[27760, 27900], [27960, 28100], [28160, 28300], [28760, 28900], [28960, 29100], [29160, 29300], [29620, 29760], [29820, 29960], [30020, 30160]] as const,
  cliff3: 30400, highPit: [30800, 30910] as const,
  /** beat 9: down twice to the ground; the last fern door (the button tin) and the biggest hollow, the glowworm grotto: the way on */
  drop2: 31500, drop3: 32700, door2: 33736, hollow3: { x0: 33800, x1: 35500 },
  /** beat 10: out; her last line, the shrine */
  sayExit: 35900,
  /** DITCHES (DITCH: 80 px wide, 40 deep, a drop in and a hop out; nothing hurts): the small ups that keep a walk from going quiet (the
   *  inspector's deadTime, STAGE-RULES.md:160: no quiet stretch over about 4 s), each clear of every fern, flag, petal and heart; in the
   *  ferns run one at the foot of every step down (the down step's 40 px hop back up) */
  ditches: [940, 1390, 2740, 3360, 4160, 4900, 7600, 8860, 10640, 11840, 12240, 13630, 14340, 14860, 16240, 17640, 19040, 20440, 21840, 23060, 23340, 23760, 25840, 27100, 27580, 32010, 33020, 34330, 34860, 35960, 36400] as const,
  /** flags every 1,500-1,900 px, no exception (the lead, 2:21 PM); one just before the climax */
  flags: [1700, 3500, 5050, 6550, 8050, 9600, 11500, 13200, 15000, 16550, 18250, 19850, 21650, 23150, 25000, 26800, 28550, 30440, 32300, 34000, 35700] as const,
} as const;

/** the floor under x on the main path (y): what the flags, ferns and petals stand on */
export function pathY(x: number): number {
  if (x < X.cliff1) return Y.low;
  if (x < X.cliff2) return Y.mid;
  if (x < X.drop1) return x >= X.highStep[0] && x < X.highStep[1] ? Y.high - 50 : Y.high;
  if (x >= X.hollow2.x0 && x < X.hollow2.x1) return Y.mid - 160;
  for (const q of X.stair) if (x >= q.x0 && x < q.x1) return Y.mid - q.up;
  const k = X.ledges.findIndex((l, i) => x >= l && x < (X.ledges[i + 1] ?? l));
  if (k >= 0) return k % 2 ? Y.mid : Y.mid - 50;
  if (x < X.cliff3) return Y.mid;
  if (x >= X.highPit[0] && x < X.highPit[1]) return Y.high + 50;
  if (x < X.drop2) return Y.high;
  if (x < X.drop3) return Y.mid;
  return Y.low;
}

/** petal rows (x, how many; 200 px apart), at most 1,600 px apart along the path, none on a fern, a door or an Easy heart */
const PETALS: ReadonlyArray<readonly [number, number]> = [
  [600, 2], [2100, 2], [3800, 2], [4600, 2], [6420, 1], [7100, 2], [8100, 2], [9000, 2], [10500, 1], [11700, 1], [12550, 2],
  [13450, 1], [14550, 1], [16330, 1], [17760, 1], [18750, 1], [20150, 1], [21220, 1], [22450, 1], [23900, 1], [24200, 1], [25700, 1],
  [27190, 1], [29460, 1], [31050, 2], [31600, 2], [33300, 1], [34600, 1], [35300, 2], [36700, 1],
];

function layout(s: Setting): DirectLayout {
  const fl = (x0: number, x1: number, y: number, more: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'moss_stone', ...more });
  const at = (x: number) => ({ x, floor: pathY(x) });
  const beats: Beat[] = [
    {
      name: '1 the boot-dark doorway', x0: 0, x1: 2800,
      // (one ground from the start to the first cliff: the door rooms stand on it, their reach measured on the one floor)
      floors: [fl(0, X.cliff1, Y.low)],
      lamp: { x0: X.lampFrom },
      dark: [
        // (the glade before the doorway is lit; from the doorway the dark, each band its own row by the floors it covers)
        { x0: X.dark, x1: 8000, floor: Y.low, glows: [{ x: X.glowworm, y: Y.low - 60, awake: true }, { x: 4300, y: Y.low - 150 }, { x: 5800, y: Y.low - 170 }, { x: 7200, y: Y.low - 120, awake: true }] },
        { x0: 8000, x1: X.cliff2, floor: Y.mid + 150, glows: [{ x: 9000, y: Y.mid - 150 }] },
        // (the trail: glowing mushrooms on the high floor, leading off the path to the nook's vine (ENG-36G); the nook its own band)
        { x0: X.cliff2, x1: X.drop1, floor: Y.high, glows: [{ x: X.nookVine, y: Y.high - 100, awake: true }, { x: X.nookVine, y: Y.nook + 80, awake: true }], mushrooms: [...X.trail] },
        { x0: X.nook.x0 - 60, x1: X.nook.x1 + 60, floor: Y.nook, glows: [{ x: X.brooch, y: Y.nook - 80, awake: true }] },
        { x0: X.drop1, x1: 27000, floor: Y.mid, glows: [{ x: 13200, y: Y.mid - 150, awake: true }, { x: 13550, y: Y.mid - 170, awake: true }, { x: X.dew, y: Y.mid - 130 }, { x: 17700, y: Y.mid - 200 }, { x: X.locket, y: Y.mid - 152, awake: true }, { x: 26450, y: Y.mid - 260, awake: true }], shine: [{ x: X.pool, y: Y.mid - 10, r: 120 }] },
        // (a glowworm awake high over each crumbling run: the gap is lit (levelCheck), and the cracks glow on their own)
        { x0: 27000, x1: X.drop2, floor: Y.mid - 100, glows: [...X.runs.map(([a, b]) => ({ x: (a + b) / 2, y: Y.mid - 260, awake: true })), { x: (X.highPit[0] + X.highPit[1]) / 2, y: Y.high - 220, awake: true }] },
        // (the grotto behind the last door: its glowworms awake)
        { x0: X.drop2, x1: X.width, floor: Y.low - 150, glows: [{ x: 34200, y: Y.low - 230, awake: true }, { x: 34650, y: Y.low - 250, awake: true }, { x: 35100, y: Y.low - 230, awake: true }, { x: 36200, y: Y.low - 150 }] },
      ],
      // (Matt's line 1 as two cards, his words unchanged: one card is 12 words at most (dotLines.test); the lead's ruling A, 2:32 PM)
      says: [{ x: X.sayLamp, text: LINES_36.lamp, story: 'Dot' }, { x: X.sayLamp2, text: LINES_36.lamp2, story: 'Dot' }],
    },
    {
      name: '2 the confession clearing', x0: 2800, x1: 6700,
      searchFerns: [
        { x: X.wrong1, floor: Y.low, holds: 'wrong', say: LINES_36.wrong },
        ...X.clearing.map((x) => (x === X.thimble ? { x, floor: Y.low, holds: 'thing' as const, thing: THINGS_36.thimble, name: THINGS_36.thimble } : { x, floor: Y.low, holds: 'wrong' as const })),
      ],
    },
    {
      name: '3 the first fern door', x0: 6700, x1: 8000,
      searchFerns: [{ x: X.door1, floor: Y.low, holds: 'thing', thing: THINGS_36.spectacles, name: THINGS_36.spectacles, door: true }],
      hollows: [{ x0: X.hollow1.x0, x1: X.hollow1.x1, floor: Y.low, top: Y.low - 190, roof: Y.low - 440, way: 'fern' }],
      says: [{ x: X.sayDoorPokey, text: LINES_36.doorPokey, story: 'Pokey' }, { x: X.sayDoorDot, text: LINES_36.doorDot, story: 'Dot' }],
    },
    {
      name: '4 vines up into the dark', x0: 8000, x1: X.drop1,
      floors: [
        fl(X.cliff1, X.cliff2, Y.mid), fl(X.cliff2, X.highStep[0], Y.high), fl(X.highStep[0], X.highStep[1], Y.high - 50), fl(X.highStep[1], X.drop1, Y.high),
        fl(X.nook.x0, X.nook.x1, Y.nook, { thin: 30 }),
      ],
      climbs: [{ x: X.cliff1 - 24, top: Y.mid, bottom: Y.low }, { x: X.cliff2 - 24, top: Y.high, bottom: Y.mid }, { x: X.nookVine, top: Y.nook, bottom: Y.high }],
      searchFerns: [{ x: X.brooch, floor: Y.nook, holds: 'thing', thing: THINGS_36.brooch, name: THINGS_36.brooch }, { x: X.highFern, floor: Y.high - 50, holds: 'wrong' }],
    },
    {
      name: '5 the glowworm pool', x0: X.drop1, x1: 14800,
      floors: [fl(X.drop1, X.ledges[0], Y.mid)],
      hearts: [{ x: X.heart, floor: Y.mid }],
      searchFerns: [{ x: X.dew, floor: Y.mid, holds: 'wrong' }],
      says: [{ x: X.sayDew, text: LINES_36.dew, story: 'Dot' }],
    },
    {
      name: '6 all ferns look alike', x0: 14800, x1: 26000,
      // (the ledges: one every 700 px, up 50 and down 50 by turns, each a single press's step; then the ground to the gap, the stair on it)
      floors: [...X.ledges.slice(0, -1).map((x0, k) => fl(x0, X.ledges[k + 1], pathY(x0))), fl(X.ledges.at(-1)!, X.gap[0], Y.mid), ...X.stair.map((q) => fl(q.x0, q.x1, Y.mid - q.up))],
      searchFerns: [
        ...X.run.map((f) => ({ x: f.x, floor: pathY(f.x), holds: f.holds, ...(f.x === X.rude1 ? { say: LINES_36.rude } : {}) })),
        { x: X.locket, floor: Y.mid, holds: 'thing', thing: THINGS_36.locket, name: THINGS_36.locket },
      ],
      hollows: [{ x0: X.hollow2.x0, x1: X.hollow2.x1, floor: Y.mid, top: Y.mid - 142, roof: Y.mid - 160, way: 'curtain', shut: true, mouth: 'right' }],
      curtains: [{ x: X.curtain, floor: Y.mid }],
      says: [{ x: X.sayPokey, text: LINES_36.steady, story: 'Pokey' }],
    },
    {
      name: '7 the root bridge', x0: 26000, x1: 27000,
      floors: [fl(X.gap[1], X.pit[0], Y.mid)],
      roots: [{ x0: X.root[0], x1: X.root[1], floor: Y.mid, up: ROOT_UP[s], required: true, petals: 3 }],
      softWater: [{ x0: X.gap[0], x1: X.gap[1], back: { x: X.gap[0] - 100, floor: Y.mid } }],
    },
    {
      name: '8 the crumbling climb', x0: 27000, x1: X.drop2,
      floors: [
        fl(X.teach[0], X.teach[1], Y.mid - 50, { thin: 30, crumble: true }),
        ...X.shelves.map(([x0, x1]) => fl(x0, x1, Y.mid, { thin: 30, crumble: true })),
        ...X.pillars.map(([x0, x1]) => fl(x0, x1, Y.mid)), fl(X.pit[1], X.cliff3, Y.mid), fl(X.cliff3, X.highPit[0], Y.high), fl(X.highPit[1], X.drop2, Y.high),
        // (each run's dip: solid ground at both its ends, a hop up (Easy 50 px, Normal the toy's 90); Easy's pit on the landing has a floor too)
        ...X.runs.map(([x0, x1]) => fl(x0, x1, Y.mid + DIP[s])),
        ...(s === 'easy' ? [fl(X.highPit[0], X.highPit[1], Y.high + 50)] : []),
      ],
      // (Normal: the landing's pit is soft moss over the water, a splash and back on its near lip: a gap in the dark over water keeps soft
      //  moss below (STAGE-RULES.md:362); 110 px is no third of a jump, and the first-timers fell short at it, DIRECT-36 2:30 PM)
      ...(s === 'normal' ? { softWater: [{ x0: X.highPit[0], x1: X.highPit[1], back: { x: X.highPit[0] - 90, floor: Y.high } }] } : {}),
      climbs: [{ x: X.cliff3 - 24, top: Y.high, bottom: Y.mid }],
    },
    {
      name: '9 the last fern door', x0: X.drop2, x1: X.hollow3.x1,
      floors: [fl(X.drop2, X.drop3, Y.mid), fl(X.drop3, X.width, Y.low)],
      searchFerns: [{ x: X.door2, floor: Y.low, holds: 'thing', thing: THINGS_36.buttontin, name: THINGS_36.buttontin, door: true }],
      hollows: [{ x0: X.hollow3.x0, x1: X.hollow3.x1, floor: Y.low, top: Y.low - 300, roof: Y.low - 550, way: 'fern', back: 'grotto' }],
    },
    {
      name: '10 out', x0: X.hollow3.x1, x1: X.width,
      says: [{ x: X.sayExit, text: LINES_36.exit, story: 'Dot' }],
    },
  ];
  // (the ditches: each floor it falls on is cut there, and the ditch's own floor laid DITCH.deep under it, in the same beat)
  for (const c of X.ditches) {
    const [a, z] = [c - DITCH.w / 2, c + DITCH.w / 2];
    const b = beats.find((q) => (q.floors ?? []).some((f) => !f.thin && f.x0 < z && f.x1 > a))!;
    const f = b.floors!.find((q) => !q.thin && q.x0 < z && q.x1 > a)!;
    b.floors = b.floors!.flatMap((q) => (q !== f ? [q] : [...(f.x0 < a ? [{ ...f, x1: a }] : []), fl(Math.max(f.x0, a), Math.min(f.x1, z), f.y + DITCH.deep), ...(f.x1 > z ? [{ ...f, x0: z }] : [])]));
  }
  const beatAt = (x: number) => beats.find((b) => x >= b.x0 && x < b.x1)!;
  for (const x of X.flags) (beatAt(x).flags ??= []).push(at(x));
  for (const [x, n] of PETALS) (beatAt(x).petals ??= []).push({ ...at(x), n, apart: 200 });
  // (Easy: a heart by every flag, 120 px past it (easyMode.test))
  if (s === 'easy') for (const x of X.flags) (beatAt(x + 120).hearts ??= []).push(at(x + 120));
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: Y.low }, waterY: Y.low + 56,
    count: { one: "Grandma's thing", many: "Grandma's things" }, beats,
  };
}

export const LEVEL_36: DirectLevel = { id: '3-6', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
