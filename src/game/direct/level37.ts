/**
 * 3-7 "The Hidden Door": the whole level, hand-made (the board's recommendation, reference/design/v2/3-7.md section 6: Pitch 1's spine,
 * "The Dead End Was the Door", WITH THE LEAD'S CHANGE (Matt 12-04): the threads and ledges are ALWAYS THERE, dark; faint glints show them
 * from afar and Dot's light shows them plainly; nothing depends on standing still). One idea: "the one where the dead end at the start was
 * the way on all along, and you came at it from the top".
 *
 * A LOOP round a hub (DirectLayout.flagsMet: the flags in the order he meets them): he drops in beside the big knot; east, the Sleeping
 * Hall ends at a chasm with the river's dark mouth across it and high; west, the Root Crawl over soft water, the first dark thread, the
 * Thread Stair up, a nook at the top; east along the roof, the let-down root's knot crossed over the roof ledge BEFORE he hangs over the
 * hub (a miss after it costs a climb back up that root, never the whole west loop: ENG-37A's finding), over the hub and the Hall's dead
 * end, down a dark thread to the far ledge, through the hidden door to the glowing river.
 *
 * This file IS the level: every floor, root, thread, flag, heart and line stands where it is written here, the same on every play.
 * direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (the dark threads and ledges
 * and their glints: thread.ts, glint.ts; the let-down root: pieces/letDownPiece.ts; the loop's flags and bar: tower.ts, routeBar.ts;
 * the hum: humPoint.ts; Dot's help when lost: lostWatch.ts; the river door: pieces/riverDoorPiece.ts; Dot's light: dotLamp.ts). Its
 * geometry is the toys', flown: the hub, the chasm, the far ledge, the roof and its root (direct/loopHarness.ts, 3-86), the door and its
 * waking line (direct/doorHarness.ts, 3-85), the roots over soft water (level36.ts's bridge).
 *
 * The words are the lead's under Matt's 12-11 hand-over: each is ONE row in dotLinesData.ts (by id, LINE_IDS_37), read here;
 * directLevel37.test.ts holds them verbatim.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Root, Setting } from './lay.ts';
import { DOT_LINES } from '../dotLinesData.ts';
import { TUNNEL } from '../doorArt.ts';

/** the heights (y of a floor's top): the hub, hall and crawl islands; the stair's two dark ledges; the roof (the stair's top) and the nook
 *  over it; the far ledge across the chasm (the toy's 300 up). The roof is 750 over the hub: from the root over it the big knot is in view */
export const Y = { hub: 1600, l1: 1350, l2: 1100, roof: 850, nook: 600, far: 1300, water: 1660, height: 1900 } as const;
/** a dark ledge's depth (px): a thin shelf, never a block down to the bed (the crawl and the hub lie under them) */
const THIN = 40;
/** a crawl root's height over its island on each setting (3-6's bridge, 3-4's numbers: a held jump catches it on Normal, a tap on Easy) */
const CRAWL_UP = { normal: 190, easy: 170 } as const;
/** a roof root's height over the roof ledge (the loop toy's, flown on both settings) */
const ROOF_UP = 150;
/** a crawl root's ends reach this far over each lip (levelCheck's join); a roof root starts IN px over the ledge he catches it from (the
 *  child bot could not catch a root whose end lay only 44 px over its take-off ledge: ENG-37C's toy, and 13 of 15 rescues in bots r7) */
const OVER = 44;
const IN = 200;

/** the level's lines by their dotLinesData id */
export const LINE_IDS_37 = {
  start: 'say.3-7.start', dead: 'say.3-7.dead', dead2: 'say.3-7.dead2', thread: 'say.3-7.thread', knot: 'say.3-7.knot',
  above: 'say.3-7.above', river: 'say.3-7.river', river2: 'say.3-7.river2', pokey: 'say.3-7.pokey',
  lostDead: 'lost.3-7.dead', lostWest: 'lost.3-7.west', lostStair: 'lost.3-7.stair', lostRoof: 'lost.3-7.roof', lostFar: 'lost.3-7.far', lostDoor: 'lost.3-7.door',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`3-7: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_37 = Object.fromEntries(Object.entries(LINE_IDS_37).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_37, string>;

/** where each piece stands (x), beat by beat: the tests and the stills read them here */
export const X = {
  width: 14800, spawn: 8650, exit: 14680,
  /** 1 the hub: its floor (the Hall's too) from the crawl's end to the chasm; the big knot (the painted rootKnot, its middle: he drops in
   *  in front of it, and two awake glowworms over it let it read from the roof in the dark) */
  hub: [7800, 10400] as const, knot: 8450,
  /** 2 the Hall's end: the chasm (soft water, back on the Hall's end), the far ledge from its east side; the chasm's dark threads (scenery,
   *  glinting) hung from under the roof's east ledge, their tails out of reach from the Hall floor (the toy's 1180) */
  chasm: [10400, 10780] as const, hangs: [10500, 10620] as const, hangTail: 1180,
  /** 3 the Root Crawl: islands over the soft water (each 200 wide), a required root over each gap between them. Six islands: the quick
   *  bots ran 2:03 with four (DIRECT-37 bots r1), and the crawl is the level's own slow ground (the board: lengthen beats 3, 5 and 7) */
  islands: [[2400, 2600], [3300, 3500], [4200, 4400], [5100, 5300], [6000, 6200], [6900, 7100]] as const,
  /** 4 the first dark thread: its island (soft water west of it, under the stair), the thread up to the stair's first ledge */
  firstIsland: [1100, 1500] as const, thread0: 1124,
  /** 5 the Thread Stair: ledge 1 (1350), ledge 2 (1100), each thread 24 px off the lip of the ledge it climbs to */
  l1: [520, 1100] as const, thread1: 544, l2: [100, 520] as const, thread2: 500,
  /** 6 the fork at the top: the roof starts at the stair's top; the nook up a thread over it, west, with a heart */
  nook: [100, 560] as const, thread3: 584, heart: 320,
  /** 7 the roof walk: the roof ledge from the stair's top to its lip over the hub; the let-down root ROLLED at that lip (24 px off it), its
   *  knot 8 px past the roll on root R1, which starts 200 px in over the roof ledge: a catch west of the knot crosses it going east, a
   *  catch past it lets it down at once (ENG-37C, letDownPiece.ts), so the root is down before he hangs over the hub. R1 ends 150 px in
   *  over the middle ledge (levelCheck 3b joins a rope end at least 36 px over its ledge: ENG-37C) */
  roofW: [524, 7900] as const, letDown: 7924, knotAt: 7924 + 8, r1: [7900 - IN, 9300 + 150] as const,
  /** the roof ledge over the Hall's middle (700 long: R1 drops him 150 px in on its west end, 350 px of plain ledge, R2 caught 200 px in from
   *  its east lip), R2 over the Hall's end and 150 px in over the roof's east ledge, the thread down at that ledge's lip, the far ledge's
   *  lip 20 px under the east ledge's end (the bots' route goes down where the floor under a thin ledge begins: with the far ledge further
   *  under it every bot paced the ledge, bots r3, r4, r6). A SECOND let-down root rolled at the middle ledge's east lip (the lead's ruling,
   *  1:15 PM): a missed R2 catch drops him into the Hall, and that root takes him back up to the middle ledge, one climb. Its knot is on R1,
   *  over the middle ledge's west end, the far side from its roll: any catch of R1 lets it down (ENG-37C), so it is down BEFORE the R2
   *  catch (with its knot on R2, the bots that missed R2 had never hung from it: bots r9, middle Normal seed 2). Rolled until he has
   *  hung from R1, so the Hall at the start still leads only to the dead end */
  roofM: [9300, 10000] as const, r2: [10000 - IN, 10400 + 150] as const, letDown2: 10024, knot2: 9300 + 100, roofE: [10400, 10800] as const, threadDown: 10824,
  /** the world ENDS at the river picture's right edge (the lead, 12-11 5:21 PM): the camera never shows past it, so no hard picture edge is
   *  on screen anywhere he stands (its left edge is behind the tunnel wall's end); the exit inside it. The tunnel runs 400 px longer than the
   *  waking line so the typical player stays over 125 s (stageQuality.test: 124 s with the tunnel ending at 12800) */
  /** 8-9 the far ledge, the hidden door (the mouth, at the far ledge's lip: as near the Hall as it can stand), the tunnel wall's end (the
   *  dark ends there; the river picture starts there, its hard left edge behind the wall's end: 850 px short of it, the edge showed
   *  sideways), the river's middle; the waking line on the wall's specks, 100 apart, its last within GLOW_REACH.ahead of the lip */
  far: [10780, 14800] as const, mouth: 10950, tunnel: 13200, river: 14000, line: { x0: 11050, x1: 11950, step: 100 },
  /** the flags, IN THE ORDER HE MEETS THEM (the beats list them in this order): the hub (west of the spawn: met by a player who goes west
   *  first as well as one coming back from the Hall), four on the crawl's islands, the stair's two ledges, four on the roof walk (the last
   *  before R1's cap pillar), the roof over the Hall, the far ledge, the river room (12700; a flag INSIDE the river
   *  picture is covered by it: the stills, 12-11 5:15 PM, an engine draw-order fault on the lead's list). In met order from the spawn every gap is under 2,300 px
   *  and the last flag under 2,000 from the exit (levels.test.ts's flag rule, read in met order: the lead, REL-1211 5:00 PM) */
  flags: [
    { x: 8050, floor: Y.hub }, { x: 6950, floor: Y.hub }, { x: 5150, floor: Y.hub }, { x: 3350, floor: Y.hub }, { x: 2500, floor: Y.hub, heart: 50 }, { x: 800, floor: Y.l1 },
    { x: 300, floor: Y.l2 }, { x: 2200, floor: Y.roof }, { x: 4300, floor: Y.roof }, { x: 6400, floor: Y.roof }, { x: 7300, floor: Y.roof }, { x: 9540, floor: Y.roof },
    { x: 10880, floor: Y.far }, { x: 12700, floor: Y.far },
  ] as const,
  /** the hum: inside the tunnel, past the mouth; heard out to `reach` (the spawn hears a murmur: the start line is not said in silence) */
  hum: { x: 11150, y: 1230, reach: 4500 },
  /** the lines: each line's x (and beforeX for a line met going west). The river's three cards are laid where Dot's queue first shows
   *  each (a card stays ~5.7 s, ~1,150 px at a walk: the lines trace, adult Normal, 2ad6df1a2: laid 700 apart the second showed 1,566 px
   *  after the first and Pokey's never before the exit), the river under them */
  say: { start: 8500, startBefore: 8800, dead: 9900, dead2: 10250, thread: 1200, threadBefore: 1700, knot: 8300, above: 10100, river: 12900, river2: 14250, pokey: 14550 },
} as const;

/** the height bands the lines are said in (his feet): the hub floor (and the crawl), the roof (its ledges and hanging from its roots),
 *  the far ledge */
export const BAND = { hub: [1450, 1650] as const, crawl: [1300, 1650] as const, roof: [600, 920] as const, far: [1200, 1350] as const };

/** the glowworms' row in the tunnel: on the wall's painted specks */
export const LINE_Y = Y.far - TUNNEL.speckUp;
export const lineXs = (): number[] => {
  const out: number[] = [];
  for (let x = X.line.x0; x <= X.line.x1; x += X.line.step) out.push(x);
  return out;
};

/** petal rows (x, the floor's y, how many 200 apart); and the petals hung along each root (Root.petals) */
const PETALS: ReadonlyArray<readonly [number, number, number]> = [
  [9100, Y.hub, 2], [1300, Y.hub, 1], [1020, Y.l1, 1], [200, Y.l2, 1], [1000, Y.roof, 2], [2400, Y.roof, 1], [3200, Y.roof, 2], [4000, Y.roof, 1],
  [4800, Y.roof, 2], [5500, Y.roof, 1], [6800, Y.roof, 2], [7500, Y.roof, 1], [10600, Y.roof, 1], [11300, Y.far, 2], [13100, Y.far, 2], [13900, Y.far, 2],
];

function layout(s: Setting): DirectLayout {
  const fl = (x0: number, x1: number, y: number, more: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'moss_stone', ...more });
  const dark = (x0: number, x1: number, y: number) => fl(x0, x1, y, { thin: THIN, glints: true });
  // (the crawl: the gaps between the first island, the islands and the hub, each under a required root; west of the first island,
  //  under the stair, soft water too)
  const isl = [X.firstIsland, ...X.islands, [X.hub[0], X.hub[0]] as const];
  const gaps = isl.slice(0, -1).map((a, i) => [a[1], isl[i + 1][0]] as const);
  const crawlRoots: Root[] = gaps.map(([a, z]) => ({ x0: a - OVER, x1: z + OVER, floor: Y.hub, up: CRAWL_UP[s], required: true, petals: 2 }));
  // (the roof walk: one plain dark shelf, 40 thin, from the stair's top to its lip over the hub. Its six ditches are CUT (the lead's
  //  ruling C, 12-11): in a 40-thin shelf a 40-deep ditch put his feet at the next shelf's bottom and a walk with no jump took him out
  //  under it to the crawl; a shelf deep enough to be a wall (50+) paints as ground and the ditch as a shaft: the painter's slab line and
  //  the engine's wall line are the same 50 px, so a ditch in a thin shelf is never safe in this engine)
  const roofWalk: Floor[] = [dark(X.roofW[0], X.roofW[1], Y.roof)];
  const say = (x: number, key: keyof typeof LINES_37, band: readonly [number, number], more: { beforeX?: number; story?: 'Dot' | 'Pokey' } = {}) =>
    ({ x, text: LINES_37[key], story: more.story ?? 'Dot', band, ...(more.beforeX !== undefined ? { beforeX: more.beforeX } : {}) }) as const;
  const beats: Beat[] = [
    {
      name: '1 the hub', x0: X.hub[0], x1: 9000,
      floors: [fl(X.hub[0], X.hub[1], Y.hub)],
      backdrops: [{ kind: 'rootKnot', x: X.knot, floor: Y.hub }],
      // (Dot's light, the glowworm on her back, from the start to the exit)
      lamp: { x0: 0 },
      dark: [
        // (each band of height its own row: the floors under the roof (the hub, the Hall and the crawl), the stair's ledges, the roof
        //  and the nook; the far ledge and the tunnel are the door's beat's)
        { x0: 0, x1: X.chasm[1], floor: Y.hub, glows: [{ x: X.spawn - 120, y: Y.hub - 170, awake: true }, { x: X.knot - 250, y: Y.hub - 420, awake: true }, { x: X.knot + 120, y: Y.hub - 520, awake: true }, { x: 9500, y: Y.hub - 200 }, { x: 7000, y: Y.hub - 260, awake: true }, { x: 5200, y: Y.hub - 260, awake: true }, { x: 3400, y: Y.hub - 260, awake: true }, { x: 2500, y: Y.hub - 260 }, { x: 1300, y: Y.hub - 150, awake: true }, { x: 400, y: Y.hub - 120 }] },
        { x0: 0, x1: 1300, floor: Y.l2, glows: [{ x: 300, y: Y.l2 - 140, awake: true }] },
        { x0: 0, x1: X.roofE[1] + 100, floor: Y.roof, glows: [{ x: X.heart, y: Y.nook - 110, awake: true }, { x: 2000, y: Y.roof - 180 }, { x: 4200, y: Y.roof - 180, awake: true }, { x: 6000, y: Y.roof - 180 }, { x: X.knotAt, y: Y.roof - 190, awake: true }, { x: 9600, y: Y.roof - 170, awake: true }, { x: X.roofE[0] + 200, y: Y.roof - 180, awake: true }] },
      ],
      says: [say(X.say.start, 'start', BAND.hub, { beforeX: X.say.startBefore })],
      flags: [{ ...X.flags[0] }],
    },
    {
      name: '2 the Sleeping Hall', x0: 9000, x1: X.chasm[1],
      softWater: [{ x0: X.chasm[0], x1: X.chasm[1], back: { x: X.chasm[0] - 100, floor: Y.hub } }],
      // (the chasm's dark threads: scenery, glinting, hung from under the roof's east ledge, their tails far out of his reach)
      threads: X.hangs.map((x) => ({ x, top: Y.roof + THIN, bottom: X.hangTail, look: 'dark' as const, glints: true as const })),
      says: [say(X.say.dead, 'dead', BAND.hub), say(X.say.dead2, 'dead2', BAND.hub)],
    },
    {
      name: '3 the Root Crawl', x0: X.firstIsland[1], x1: X.hub[0],
      floors: X.islands.map(([a, z]) => fl(a, z, Y.hub)),
      roots: crawlRoots,
      softWater: gaps.map(([a, z]) => ({ x0: a, x1: z, back: { x: z + 50, floor: Y.hub } })),
      flags: [{ ...X.flags[1] }, { ...X.flags[2] }, { ...X.flags[3] }, { ...X.flags[4] }],
    },
    {
      name: '4 the first dark thread', x0: 0, x1: X.firstIsland[1],
      floors: [fl(X.firstIsland[0], X.firstIsland[1], Y.hub)],
      // (under the stair, soft water too: a fall from the stair is a splash and back on the first thread's island)
      softWater: [{ x0: 0, x1: X.firstIsland[0], back: { x: X.firstIsland[0] + 200, floor: Y.hub } }],
      threads: [{ x: X.thread0, top: Y.l1, bottom: Y.hub, look: 'dark', climb: true, glints: true }],
      says: [say(X.say.thread, 'thread', BAND.crawl, { beforeX: X.say.threadBefore })],
    },
    {
      name: '5 the Thread Stair', x0: 0, x1: X.firstIsland[0],
      floors: [dark(X.l1[0], X.l1[1], Y.l1), dark(X.l2[0], X.l2[1], Y.l2)],
      threads: [
        { x: X.thread1, top: Y.l2, bottom: Y.l1, look: 'dark', climb: true, glints: true },
        { x: X.thread2, top: Y.roof, bottom: Y.l2, look: 'dark', climb: true, glints: true },
      ],
      flags: [{ ...X.flags[5] }, { ...X.flags[6] }],
    },
    {
      name: '6 the fork at the top', x0: 0, x1: 1400,
      floors: [dark(X.nook[0], X.nook[1], Y.nook)],
      threads: [{ x: X.thread3, top: Y.nook, bottom: Y.roof, look: 'dark', climb: true, glints: true }],
      hearts: [{ x: X.heart, floor: Y.nook }],
    },
    {
      name: '7 the roof walk', x0: 1400, x1: X.roofM[1],
      floors: [...roofWalk, dark(X.roofM[0], X.roofM[1], Y.roof)],
      roots: [{ x0: X.r1[0], x1: X.r1[1], floor: Y.roof, up: ROOF_UP, required: true, petals: 3 }],
      letDowns: [{ x: X.letDown, top: Y.roof, bottom: Y.hub, knot: X.knotAt }, { x: X.letDown2, top: Y.roof, bottom: Y.hub, knot: X.knot2 }],
      says: [say(X.say.knot, 'knot', BAND.roof)],
      flags: [{ ...X.flags[7] }, { ...X.flags[8] }, { ...X.flags[9] }, { ...X.flags[10] }, { ...X.flags[11] }],
    },
    {
      name: '8 over the dead end', x0: X.roofM[1], x1: X.roofE[1],
      floors: [dark(X.roofE[0], X.roofE[1], Y.roof)],
      roots: [{ x0: X.r2[0], x1: X.r2[1], floor: Y.roof, up: ROOF_UP, required: true, petals: 2 }],
      threads: [{ x: X.threadDown, top: Y.roof, bottom: Y.far, look: 'dark', climb: true, glints: true }],
      says: [say(X.say.above, 'above', BAND.roof)],
    },
    {
      name: '9 the hidden door', x0: X.roofE[1], x1: X.width,
      floors: [fl(X.far[0], X.far[1], Y.far)],
      riverDoors: [{ x: X.mouth, floor: Y.far, tunnel: X.tunnel, river: X.river }],
      // (an awake glowworm over the mouth: the hidden door seen across the chasm from the Hall, in the dark; then the sleeping line)
      dark: [{ x0: X.far[0], x1: X.tunnel, floor: Y.far, glows: [{ x: X.mouth - 60, y: Y.far - 250, awake: true }, ...lineXs().map((x) => ({ x, y: LINE_Y }))] }],
      says: [say(X.say.river, 'river', BAND.far), say(X.say.river2, 'river2', BAND.far), say(X.say.pokey, 'pokey', BAND.far, { story: 'Pokey' })],
      flags: [{ ...X.flags[12] }, { ...X.flags[13] }],
    },
  ];
  const beatAt = (x: number, y: number) => beats.find((b) => x >= b.x0 && x < b.x1 && (b.floors ?? []).some((f) => x >= f.x0 && x <= f.x1 && f.y === y)) ?? beats.find((b) => x >= b.x0 && x < b.x1)!;
  for (const [x, y, n] of PETALS) (beatAt(x, y).petals ??= []).push({ x, floor: y, n, apart: 200 });
  // (Easy: a heart by every flag, 120 px past it (easyMode.test))
  // (a flag on a crawl island stands between its two roots' cap pillars, its heart 50 past it, on the island: `heart`)
  if (s === 'easy') for (const f of X.flags as ReadonlyArray<{ x: number; floor: number; heart?: number }>) { const hx = f.x + (f.heart ?? 120); (beatAt(hx, f.floor).hearts ??= []).push({ x: hx, floor: f.floor }); }
  return {
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.hub }, exit: { x: X.exit, floor: Y.far }, waterY: Y.water, flagsMet: true,
    hum: { ...X.hum },
    places: [
      { x: X.say.dead2, y: Y.hub - 70, say: LINES_37.lostDead },
      { x: 7600, y: Y.hub - 70, say: LINES_37.lostWest },
      { x: 800, y: Y.l1 - 70, say: LINES_37.lostStair },
      { x: 4300, y: Y.roof - 70, say: LINES_37.lostRoof },
      { x: X.flags[12].x, y: Y.far - 70, say: LINES_37.lostFar },
      { x: X.mouth, y: Y.far - 70, say: LINES_37.lostDoor },
    ],
    beats,
  };
}

export const LEVEL_37: DirectLevel = { id: '3-7', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
