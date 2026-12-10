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
/** a root's height over its floor on each setting (3-4's: a held jump catches it on Normal, a tap on Easy) */
const ROOT_UP = { normal: 190, easy: 170 } as const;

/** the level's lines by their dotLinesData id (Matt's words, PROPOSED 10:42 AM 12-10: a change from him is a text edit in that one row) */
export const LINE_IDS_36 = {
  lamp: 'say.3-6.lamp', wrong: 'say.3-6.wrong', rude: 'say.3-6.rude', dew: 'say.3-6.dew',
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

/** where each piece stands (x), beat by beat: the tests and the stills read them here */
export const X = {
  width: 25600, spawn: 160, exit: 25200,
  /** beat 1: the boot-dark doorway: the dark starts; the glowworm that climbs onto Dot; her light from lampFrom to the end; her line once she has it */
  dark: 2000, glowworm: 2250, lampFrom: 2350, sayLamp: 2500,
  /** beat 2: the wrong fern on the way (her line at the crouch), then the clearing's five, the thimble the one that glints */
  wrong1: 4300, clearing: [5300, 5550, 5800, 6050, 6300] as const, thimble: 5800,
  /** beat 3: the first fern door (the spectacles) and its hollow, the way on: a dead end until it is found */
  door1: 6836, hollow1: { x0: 6900, x1: 7500 }, sayDoorPokey: 7000, sayDoorDot: 7400,
  /** beat 4: the two cliffs up (each a vine 24 px before it), the nook's vine and shelf, its lonely fern (the brooch), the trail to it */
  cliff1: 8600, cliff2: 9500, nookVine: 10000, nook: { x0: 10024, x1: 10400 }, brooch: 10250, trail: [9700, 9850] as const,
  /** beat 5: down to the pool; the dew decoy: a wrong fern under a sleeping glowworm; her dew line past it */
  drop1: 10800, pool: 11200, heart: 11600, dew: 12000, sayDew: 12200,
  /** beat 6: the ferns run: ledges, Pokey's line, wrong and rude ferns (the first rude one says hers), the curtain hollow (the locket) */
  sayPokey: 13200, run: [{ x: 13400, holds: 'wrong' }, { x: 13800, holds: 'wrong' }, { x: 14600, holds: 'rude' }, { x: 14900, holds: 'wrong' }, { x: 15200, holds: 'rude' }] as const,
  rude1: 14600, stair: [{ x0: 15380, x1: 15490, up: 55 }, { x0: 15490, x1: 15600, up: 105 }] as const,
  hollow2: { x0: 15600, x1: 16200 }, curtain: 16262, locket: 15860,
  /** beat 7: the root bridge over soft water (its ends ROPE_OVERLAP, 44, over each lip: levelCheck's join), a glowworm awake over the gap */
  gap: [17000, 17500] as const, root: [17000 - 44, 17500 + 44] as const,
  /** beat 8: the crumble taught over solid floor, then the crumbling climb over the pit to the high landing */
  teach: [18100, 18240] as const, pit: [18500, 19560] as const,
  shelves: [[18560, 18700], [18760, 18900], [18960, 19100], [19160, 19300], [19360, 19500]] as const,
  /** beat 9: down twice to the ground; the last fern door (the button tin) and the biggest hollow, the glowworm grotto: the way on */
  drop2: 20700, drop3: 21200, door2: 21736, hollow3: { x0: 21800, x1: 23500 },
  /** beat 10: out; her last line, the shrine */
  sayExit: 23900,
  /** flags every 1,500-1,900 px; THE ONE EXCEPTION (the lead, 1:53 PM): the flag just before the climax, 1,300 after the one before it */
  flags: [1700, 3500, 5050, 6550, 8300, 9800, 11400, 13000, 14750, 16600, 17900, 19700, 21300, 22900, 24500] as const,
  beforeClimax: 17900,
} as const;

/** the floor under x on the main path (y): what the flags, ferns and petals stand on */
export function pathY(x: number): number {
  if (x < X.cliff1) return Y.low;
  if (x < X.cliff2) return Y.mid;
  if (x < X.drop1) return Y.high;
  if (x >= 13300 && x < 14000) return Y.mid - 50;
  if (x >= 14700 && x < 15400) return Y.mid - 50;
  if (x < X.pit[1]) return Y.mid;
  if (x < X.drop2) return Y.high;
  if (x < X.drop3) return Y.mid;
  return Y.low;
}

/** petal rows (x, how many; 200 px apart), at most 1,600 px apart along the path, none on a fern or a door */
const PETALS: ReadonlyArray<readonly [number, number]> = [
  [600, 2], [2100, 2], [3800, 2], [4600, 2], [4950, 1], [6420, 1], [7100, 2], [8100, 2], [9000, 2], [10500, 1], [11800, 1], [12700, 2],
  [14100, 2], [15700, 1], [16500, 1], [18300, 1], [19900, 2], [20800, 2], [21550, 1], [22300, 2], [23700, 2], [24800, 2],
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
        { x0: X.cliff2, x1: X.drop1, floor: Y.high - 100, glows: [{ x: X.nookVine, y: Y.high - 100, awake: true }, { x: X.nookVine, y: Y.nook + 80, awake: true }, { x: X.brooch, y: Y.nook - 80, awake: true }], pools: [...X.trail] },
        { x0: X.drop1, x1: 17800, floor: Y.mid, glows: [{ x: 11000, y: Y.mid - 150, awake: true }, { x: 11350, y: Y.mid - 170, awake: true }, { x: X.dew, y: Y.mid - 130 }, { x: 14000, y: Y.mid - 200 }, { x: 15860, y: Y.mid - 152, awake: true }, { x: 17250, y: Y.mid - 260, awake: true }], shine: [{ x: X.pool, y: Y.mid - 10, r: 120 }] },
        { x0: 17800, x1: X.drop2, floor: Y.mid - 100, glows: [{ x: 19000, y: Y.high - 200 }] },
        { x0: X.drop2, x1: X.width, floor: Y.low - 150, glows: [{ x: 22200, y: Y.low - 230, awake: true }, { x: 22650, y: Y.low - 250, awake: true }, { x: 23100, y: Y.low - 230, awake: true }, { x: 24500, y: Y.low - 150 }] },
      ],
      says: [{ x: X.sayLamp, text: LINES_36.lamp, story: 'Dot' }],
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
      floors: [fl(X.cliff1, X.cliff2, Y.mid), fl(X.cliff2, X.drop1, Y.high), fl(X.nook.x0, X.nook.x1, Y.nook, { thin: 30 })],
      climbs: [{ x: X.cliff1 - 24, top: Y.mid, bottom: Y.low }, { x: X.cliff2 - 24, top: Y.high, bottom: Y.mid }, { x: X.nookVine, top: Y.nook, bottom: Y.high }],
      searchFerns: [{ x: X.brooch, floor: Y.nook, holds: 'thing', thing: THINGS_36.brooch, name: THINGS_36.brooch }],
    },
    {
      name: '5 the glowworm pool', x0: X.drop1, x1: 12600,
      floors: [fl(X.drop1, 13300, Y.mid)],
      hearts: [{ x: X.heart, floor: Y.mid }],
      searchFerns: [{ x: X.dew, floor: Y.mid, holds: 'wrong' }],
      says: [{ x: X.sayDew, text: LINES_36.dew, story: 'Dot' }],
    },
    {
      name: '6 all ferns look alike', x0: 12600, x1: 16800,
      floors: [fl(13300, 14000, Y.mid - 50), fl(14000, 14700, Y.mid), fl(14700, 15400, Y.mid - 50), fl(15400, X.gap[0], Y.mid), ...X.stair.map((q) => fl(q.x0, q.x1, Y.mid - q.up))],
      searchFerns: [
        ...X.run.map((f) => ({ x: f.x, floor: pathY(f.x), holds: f.holds, ...(f.x === X.rude1 ? { say: LINES_36.rude } : {}) })),
        { x: X.locket, floor: Y.mid, holds: 'thing', thing: THINGS_36.locket, name: THINGS_36.locket },
      ],
      hollows: [{ x0: X.hollow2.x0, x1: X.hollow2.x1, floor: Y.mid, top: Y.mid - 142, roof: Y.mid - 160, way: 'curtain', shut: true, mouth: 'right' }],
      curtains: [{ x: X.curtain, floor: Y.mid }],
      says: [{ x: X.sayPokey, text: LINES_36.steady, story: 'Pokey' }],
    },
    {
      name: '7 the root bridge', x0: 16800, x1: 17800,
      floors: [fl(X.gap[1], X.pit[0], Y.mid)],
      roots: [{ x0: X.root[0], x1: X.root[1], floor: Y.mid, up: ROOT_UP[s], required: true, petals: 3 }],
      softWater: [{ x0: X.gap[0], x1: X.gap[1], back: { x: X.gap[0] - 100, floor: Y.mid } }],
    },
    {
      name: '8 the crumbling climb', x0: 17800, x1: X.drop2,
      floors: [
        fl(X.teach[0], X.teach[1], Y.mid - 50, { thin: 30, crumble: true }),
        ...X.shelves.map(([x0, x1], i) => fl(x0, x1, Y.mid - 50 * (i + 1), { thin: 30, crumble: true })),
        fl(X.pit[1], X.drop2, Y.high),
        // (Easy: the pit has a floor 50 px under the ground, a hop back up at its start: a fall is time, never a life)
        ...(s === 'easy' ? [fl(X.pit[0], X.pit[1], Y.mid + 50)] : []),
      ],
    },
    {
      name: '9 the last fern door', x0: X.drop2, x1: X.hollow3.x1,
      floors: [fl(X.drop2, X.drop3, Y.mid), fl(X.drop3, X.width, Y.low)],
      searchFerns: [{ x: X.door2, floor: Y.low, holds: 'thing', thing: THINGS_36.buttontin, name: THINGS_36.buttontin, door: true }],
      hollows: [{ x0: X.hollow3.x0, x1: X.hollow3.x1, floor: Y.low, top: Y.low - 300, roof: Y.low - 550, way: 'fern' }],
    },
    {
      name: '10 out', x0: X.hollow3.x1, x1: X.width,
      says: [{ x: X.sayExit, text: LINES_36.exit, story: 'Dot' }],
    },
  ];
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
