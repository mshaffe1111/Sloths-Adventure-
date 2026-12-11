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
/** a ledge's step (px): up 40, down 40, a single press's hop, and a step down she shows from its rim (40 under at most: lampLightsRim) */
export const STEP = 40;
/** a root's height over its floor on each setting (3-4's: a held jump catches it on Normal, a tap on Easy) */
const ROOT_UP = { normal: 190, easy: 170 } as const;
/** how far under the ground a crumbling run's dip lies (px): the lamp toy's 90 on Normal; Easy 40, a single hop back up, and in Dot's light
 *  from the rim (dark.ts lampLightsRim: a landing at most 40 px under the rim's floor is seen) */
const DIP = { normal: 90, easy: 40 } as const;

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
  width: 34950, spawn: 160, exit: 34550,
  /** beat 1: the boot-dark doorway: the dark starts; the glowworm that climbs onto Dot; her light from lampFrom to the end; her line once she
   *  has it (the lead's ruling 2, 1:53 PM) */
  dark: 1200, glowworm: 1450, lampFrom: 1550, sayLamp: 1700, sayLamp2: 2100,
  /** beat 2: the wrong fern on the way (her line at the crouch), then the clearing's five, the thimble the one that glints */
  wrong1: 3200, clearing: [4200, 4450, 4700, 4950, 5200] as const, thimble: 4700,
  /** beat 3: the first fern door (the spectacles) and its hollow, the way on: a dead end until it is found */
  door1: 5736, hollow1: { x0: 5800, x1: 6400 }, sayDoorPokey: 5900, sayDoorDot: 6950,
  /** beat 4: the two cliffs up (each a vine 24 px before it), the nook's vine and shelf, its lonely fern (the brooch), the trail to it; then the
   *  high walk, a step up and a fern in it, each ledge coming into her light as he gets there */
  cliff1: 7500, cliff2: 8400, nookVine: 8900, nook: { x0: 8924, x1: 9300 }, brooch: 9150, trail: [8700, 8780, 8860] as const,
  highStep: [9800, 10900] as const, highFern: 10150,
  /** beat 5: down to the pool; the dew decoy: a wrong fern under a sleeping glowworm; her dew line past it */
  drop1: 11500, pool: 11900, heart: 12300, dew: 12700, sayDew: 12900,
  /** beat 6: the ferns run: ledges every 700 px (up 50, down 50), Pokey's line, wrong and rude ferns (the first rude one says hers), then the
   *  curtain hollow (the fern toy's, flown: a stair onto its roof (three steps of 40: each step down one she shows from its rim), its mouth
   *  facing back behind the curtain; the locket) */
  sayPokey: 14300, ledges: [13700, 14400, 15100, 15800, 16500, 17200, 17900, 18600, 19300, 20000, 20700, 21500, 22300] as const,
  run: [
    { x: 13800, holds: 'wrong' }, { x: 14200, holds: 'wrong' }, { x: 15000, holds: 'wrong' }, { x: 15300, holds: 'wrong' }, { x: 15600, holds: 'wrong' },
    { x: 16100, holds: 'wrong' }, { x: 16800, holds: 'wrong' }, { x: 17400, holds: 'rude' }, { x: 17700, holds: 'wrong' }, { x: 18200, holds: 'wrong' },
    { x: 19000, holds: 'rude' }, { x: 19200, holds: 'wrong' }, { x: 19650, holds: 'wrong' }, { x: 20350, holds: 'rude' }, { x: 21000, holds: 'wrong' }, { x: 21800, holds: 'wrong' },
  ] as const,
  /** the first rude fern, the one that says Matt's line: 3,100 px past Pokey's line (14300), so his card has ended 8 s and more before he
   *  crouches here (a fern's crouch line, a story line no says row lays, waits GUIDE.storyGapMs after the last card: dotGuide.ts:739);
   *  the lead's (A), DIRECT-36 */
  rude1: 17400, stair: [{ x0: 22670, x1: 22780, up: 40 }, { x0: 22780, x1: 22890, up: 80 }, { x0: 22890, x1: 23000, up: 120 }] as const,
  hollow2: { x0: 23000, x1: 23600 }, curtain: 23662, locket: 23260,
  /** beat 7: the root bridge over soft water, 900 px (its ends ROPE_OVERLAP, 44, over each lip: levelCheck's join), a glowworm awake over it */
  gap: [24000, 24900] as const, root: [24000 - 44, 24900 + 44] as const,
  /** beat 8: the crumble taught over solid floor; then the crumbling climb: three runs of three shelves level with the ground (the lamp
   *  toy's, flown: 140 wide, 60 apart; four in a run drowned the child and middle tiers, DIRECT-36 2:10 PM), a solid pillar between runs
   *  (a flag on the first), a ledge, and a vine up the cliff to the high landing. Under each run a dip, 90 px down (the toy's: a fall is
   *  time, never a life; over water, three runs drowned every tier but the adult, castBots seeds 1-8, DIRECT-36 2:12 PM); on the high
   *  landing the toy's pit, 110 px, its rims glowing (lampHarness D), soft moss under it (Easy: a floor) */
  teach: [25500, 25640] as const, pit: [25900, 28420] as const,
  runs: [[25900, 26560], [26900, 27560], [27760, 28420]] as const, pillars: [[26560, 26900], [27560, 27760]] as const,
  shelves: [[25960, 26100], [26160, 26300], [26360, 26500], [26960, 27100], [27160, 27300], [27360, 27500], [27820, 27960], [28020, 28160], [28220, 28360]] as const,
  cliff3: 28600, highPit: [29000, 29110] as const,
  /** beat 9: down twice to the ground; the last fern door (the button tin) and the biggest hollow, the glowworm grotto: the way on */
  drop2: 29700, drop3: 30550, door2: 31586, hollow3: { x0: 31650, x1: 33350 },
  /** beat 10: out; her last line, the shrine */
  sayExit: 33750,
  /** DITCHES (DITCH: 80 px wide, 40 deep, a drop in and a hop out; nothing hurts): the small ups that keep a walk from going quiet (the
   *  inspector's deadTime, STAGE-RULES.md:160: no quiet stretch over about 4 s), each clear of every fern, flag, petal and heart; in the
   *  ferns run one at the foot of every step down (the down step's 40 px hop back up) */
  ditches: [2260, 3060, 10740, 12460, 13480, 14440, 15840, 17240, 18640, 20040, 21540, 21960, 29860, 30800, 33810] as const,
  /** flags every 1,500-1,900 px, no exception (the lead, 2:21 PM); one just before the climax */
  flags: [900, 2400, 3950, 5450, 6950, 8500, 10000, 11700, 13200, 14750, 16450, 18050, 19850, 21350, 23200, 25000, 26750, 28640, 30150, 31850, 33550] as const,
} as const;

/** the floor under x on the main path (y): what the flags, ferns and petals stand on */
export function pathY(x: number): number {
  if (x < X.cliff1) return Y.low;
  if (x < X.cliff2) return Y.mid;
  if (x < X.drop1) return x >= X.highStep[0] && x < X.highStep[1] ? Y.high - STEP : Y.high;
  if (x >= X.hollow2.x0 && x < X.hollow2.x1) return Y.mid - 160;
  for (const q of X.stair) if (x >= q.x0 && x < q.x1) return Y.mid - q.up;
  const k = X.ledges.findIndex((l, i) => x >= l && x < (X.ledges[i + 1] ?? l));
  if (k >= 0) return k % 2 ? Y.mid : Y.mid - STEP;
  if (x < X.cliff3) return Y.mid;
  if (x >= X.highPit[0] && x < X.highPit[1]) return Y.high + DIP.easy;
  if (x < X.drop2) return Y.high;
  if (x < X.drop3) return Y.mid;
  return Y.low;
}

/** petal rows (x, how many; 200 px apart), at most 1,600 px apart along the path, none on a fern, a door or an Easy heart */
const PETALS: ReadonlyArray<readonly [number, number]> = [
  [600, 2], [1300, 2], [2700, 2], [3500, 2], [5320, 1], [6000, 2], [7000, 2], [7900, 2], [9400, 1], [10600, 1], [11050, 2],
  [11950, 1], [13000, 1], [14530, 1], [15960, 1], [16950, 1], [18350, 1], [19420, 1], [20650, 1], [22100, 1], [22400, 1], [23900, 1],
  [25390, 1], [26620, 1], [27660, 1], [29250, 2], [29620, 1], [31150, 1], [32450, 1], [33150, 2], [34150, 1],
];

function layout(s: Setting): DirectLayout {
  const fl = (x0: number, x1: number, y: number, more: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'moss_stone', ...more });
  const at = (x: number) => ({ x, floor: pathY(x) });
  const beats: Beat[] = [
    {
      name: '1 the boot-dark doorway', x0: 0, x1: 2000,
      // (one ground from the start to the first cliff: the door rooms stand on it, their reach measured on the one floor)
      floors: [fl(0, X.cliff1, Y.low)],
      lamp: { x0: X.lampFrom },
      dark: [
        // (the glade before the doorway is lit; from the doorway the dark, each band its own row by the floors it covers)
        { x0: X.dark, x1: 6900, floor: Y.low, glows: [{ x: X.glowworm, y: Y.low - 60, awake: true }, { x: 3200, y: Y.low - 150 }, { x: 4700, y: Y.low - 170 }, { x: 6100, y: Y.low - 120, awake: true }] },
        { x0: 6900, x1: X.cliff2, floor: Y.mid + 150, glows: [{ x: 7900, y: Y.mid - 150 }] },
        // (the trail: glowing mushrooms on the high floor, leading off the path to the nook's vine (ENG-36G); the nook its own band)
        { x0: X.cliff2, x1: X.drop1, floor: Y.high, glows: [{ x: X.nookVine, y: Y.high - 100, awake: true }, { x: X.nookVine, y: Y.nook + 80, awake: true }, { x: X.drop1 + 60, y: Y.mid - 140, awake: true }], mushrooms: [...X.trail] },
        { x0: X.nook.x0 - 60, x1: X.nook.x1 + 60, floor: Y.nook, glows: [{ x: X.brooch, y: Y.nook - 80, awake: true }] },
        { x0: X.drop1, x1: 25200, floor: Y.mid, glows: [{ x: X.drop1 + 100, y: Y.mid - 130, awake: true }, { x: 12050, y: Y.mid - 170, awake: true }, { x: X.dew, y: Y.mid - 130 }, { x: 15900, y: Y.mid - 200 }, { x: X.locket, y: Y.mid - 152, awake: true }, { x: 24450, y: Y.mid - 260, awake: true }, { x: X.root[0], y: Y.mid - 300, awake: true }], shine: [{ x: X.pool, y: Y.mid - 10, r: 120 }] },
        // (a glowworm awake high over each crumbling run: the gap is lit (levelCheck), and the cracks glow on their own)
        { x0: 25200, x1: X.drop2, floor: Y.mid - 100, glows: [...X.runs.map(([a, b]) => ({ x: (a + b) / 2, y: Y.mid - 260, awake: true })), { x: (X.highPit[0] + X.highPit[1]) / 2, y: Y.high - 220, awake: true }, { x: X.drop2 + 60, y: Y.mid - 140, awake: true }] },
        // (the grotto behind the last door: its glowworms awake)
        // (an awake glowworm over the foot of each drop, 300 px down, past her light from the rim (dark.ts lampLightsRim): the second's here, the
        //  first's in the climb's row, the row its rim is read in)
        { x0: X.drop2, x1: X.width, floor: Y.low - 150, glows: [{ x: X.drop3 + 70, y: Y.low - 140, awake: true }, { x: 32050, y: Y.low - 230, awake: true }, { x: 32500, y: Y.low - 250, awake: true }, { x: 32950, y: Y.low - 230, awake: true }, { x: 33650, y: Y.low - 150 }] },
      ],
      // (Matt's line 1 as two cards, his words unchanged: one card is 12 words at most (dotLines.test); the lead's ruling A, 2:32 PM)
      says: [{ x: X.sayLamp, text: LINES_36.lamp, story: 'Dot' }, { x: X.sayLamp2, text: LINES_36.lamp2, story: 'Dot' }],
    },
    {
      name: '2 the confession clearing', x0: 2000, x1: 5600,
      searchFerns: [
        { x: X.wrong1, floor: Y.low, holds: 'wrong', say: LINES_36.wrong },
        ...X.clearing.map((x) => (x === X.thimble ? { x, floor: Y.low, holds: 'thing' as const, thing: THINGS_36.thimble, name: THINGS_36.thimble } : { x, floor: Y.low, holds: 'wrong' as const })),
      ],
    },
    {
      name: '3 the first fern door', x0: 5600, x1: 6900,
      searchFerns: [{ x: X.door1, floor: Y.low, holds: 'thing', thing: THINGS_36.spectacles, name: THINGS_36.spectacles, door: true }],
      hollows: [{ x0: X.hollow1.x0, x1: X.hollow1.x1, floor: Y.low, top: Y.low - 190, roof: Y.low - 440, way: 'fern' }],
      says: [{ x: X.sayDoorPokey, text: LINES_36.doorPokey, story: 'Pokey' }, { x: X.sayDoorDot, text: LINES_36.doorDot, story: 'Dot' }],
    },
    {
      name: '4 vines up into the dark', x0: 6900, x1: X.drop1,
      floors: [
        fl(X.cliff1, X.cliff2, Y.mid), fl(X.cliff2, X.highStep[0], Y.high), fl(X.highStep[0], X.highStep[1], Y.high - STEP), fl(X.highStep[1], X.drop1, Y.high),
        fl(X.nook.x0, X.nook.x1, Y.nook, { thin: 30 }),
      ],
      climbs: [{ x: X.cliff1 - 24, top: Y.mid, bottom: Y.low }, { x: X.cliff2 - 24, top: Y.high, bottom: Y.mid }, { x: X.nookVine, top: Y.nook, bottom: Y.high }],
      searchFerns: [{ x: X.brooch, floor: Y.nook, holds: 'thing', thing: THINGS_36.brooch, name: THINGS_36.brooch }, { x: X.highFern, floor: Y.high - STEP, holds: 'wrong' }],
    },
    {
      name: '5 the glowworm pool', x0: X.drop1, x1: 13000,
      floors: [fl(X.drop1, X.ledges[0], Y.mid)],
      hearts: [{ x: X.heart, floor: Y.mid }],
      searchFerns: [{ x: X.dew, floor: Y.mid, holds: 'wrong' }],
      says: [{ x: X.sayDew, text: LINES_36.dew, story: 'Dot' }],
    },
    {
      name: '6 all ferns look alike', x0: 13000, x1: 24200,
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
      name: '7 the root bridge', x0: 24200, x1: 25200,
      floors: [fl(X.gap[1], X.pit[0], Y.mid)],
      roots: [{ x0: X.root[0], x1: X.root[1], floor: Y.mid, up: ROOT_UP[s], required: true, petals: 3 }],
      softWater: [{ x0: X.gap[0], x1: X.gap[1], back: { x: X.gap[0] - 100, floor: Y.mid } }],
    },
    {
      name: '8 the crumbling climb', x0: 25200, x1: X.drop2,
      floors: [
        fl(X.teach[0], X.teach[1], Y.mid - 50, { thin: 30, crumble: true }),
        ...X.shelves.map(([x0, x1]) => fl(x0, x1, Y.mid, { thin: 30, crumble: true })),
        ...X.pillars.map(([x0, x1]) => fl(x0, x1, Y.mid)), fl(X.pit[1], X.cliff3, Y.mid), fl(X.cliff3, X.highPit[0], Y.high), fl(X.highPit[1], X.drop2, Y.high),
        // (each run's dip: solid ground at both its ends, a hop up (Easy 50 px, Normal the toy's 90); Easy's pit on the landing has a floor too)
        ...X.runs.map(([x0, x1]) => fl(x0, x1, Y.mid + DIP[s])),
        ...(s === 'easy' ? [fl(X.highPit[0], X.highPit[1], Y.high + DIP.easy)] : []),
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
