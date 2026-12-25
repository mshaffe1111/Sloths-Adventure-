/**
 * 4-9 "Nothing Climbs My Cliffs" (World 4's ninth stage; the lead's mix, reference/design/v2/w4-mix.md "4-9 Nothing Climbs My Cliffs"): the
 * whole level, hand-made. One idea: "the eagle's spire turns as you climb round it". The stage is ENG-49A/B's turning spire
 * (spire/spire.ts: the game stays flat, only the draw is round), climbed left to right, ring over ring. In the design's order:
 *
 *   0 THE FOOT          out of the mist: a wide ring, nothing can hurt; Dot teaches the turn where he first walks; the snail (w4_snail)
 *   1 THE FROND         (4-3) a gap past any jump, bridged while he stands: a small one, then a wide one. Easiest first: nothing can go
 *                       wrong if he waits
 *   2 CRUMBLING LEDGES  the frond turned inside out: keep moving (the kit's own line, by look). A run of three, then a run of five. Then
 *                       THE FIRST DOOR, taught: half a turn round to the far face, where the falls pour past and the light changes
 *   3 THE VINE BAND     (4-4) a gap past any jump with the vine strung over it: hand over hand, twice, the second longer
 *   4 THE GUST LANE     the chimes, then the gust down the ring (taught behind him on flat ring); then a headwind across a gap: wait for
 *                       it to drop. The second door, no words
 *   5 THE GLIDE LEDGE   a ledge that only comes round under a short glide (piece 4's gap), twice
 *   6 THE GROWN-UP'S    the doors asked in full: a dead end first (back out, go round; no words), then the real door, the far face; then
 *     RING              THE LOOK DOWN near the top (the gorge, the falls, the white far below) and the story panel 'spire.look'
 *   7 HER LEDGE         the feather drifts down onto it; the stage ends at her door (straightOn NOT set: 4-10's level sets it)
 *
 * The rings: each ring's stretch is its own (ring k from START[k] to START[k + 1]); a miss anywhere lands on the ring below (spire/ringCatch.ts;
 * STAGE-RULES §2), never a life. The way up to a ring is its own climbing vine just before its start, where the ring's ground stands up as
 * a wall (a PILLAR, a block from the bed), so the ring below never runs on under it from its own stretch. Under a ring the ring below lies
 * in ZONES, one for each use of the ring's move, a pillar between each two: a miss lands in its own move's zone, and that zone's BACK-UP vine
 * (BACK before the move's first gap) takes him up to just before it. A vine never takes him past a move he has not made (DIRECT-49's first
 * page play, 5:31 PM: with the ring below running on under the whole ring, the bot walked the foot to ring 1's third frond's back-up vine).
 * The FIRST (taught) use of each move that bridges a gap is STRICT: its gap is wider than a double jump with the leaf, which carries 569-615
 * px from a lip (spireGlide.test.ts), so the move is asked (the lead's ruling, 12-19 5:45 PM). The later uses keep their proven toy's gaps
 * (4-75: the frond's 520, the band's 450; spireMovesHarness.ts MOVES_ROW): a grown-up may glide one, a skilled player's choice. The double
 * jump rises 185 px; a ring is 270.
 * Every door's mouth stands at one angle round the spire (DOOR_U), so every far mouth comes out on the one far face (SpireSpec.far).
 *
 * Easy (never harder in any number): a heart by every flag, the fronds fill faster, the crumbling ledges wider with shorter hops, the vine band hung lower, the
 * gusts gentler; every row the same, nothing removed. Easy's crumbling ledges hold 1.6 s once he lands (Floor.crumbleAfter,
 * ENG-SPIRECRUMBLE), Normal's the engine's 1.1 s. The glide gap is 380 on both (spireMovesHarness.ts
 * MOVES_ROW.glide: Easy's landing help carries a jump further; at 360 a late double jump crossed).
 *
 * The words: Dot's four teach lines (the turn, the fern, the first door, the glide) are ONE row each in dotLinesData.ts (LINE_IDS_49); the panel by id (storyStage.ts STAGE_PANELS
 * 'spire.look'); the crumble line is the kit's own (spireArt.ts LEDGE_LOOK, 'lesson.crumble.stone'), and so is the chimes line (w4Play.ts,
 * 'w4.chime'): nothing is laid for them. directLevel49.test.ts holds them verbatim.
 *
 * This file IS the level. The pieces are ENG-49A/B's, FROZEN: the spire (spire.ts, spireArt.ts), the ring catch, the moves on the turning
 * wall (spireCtx.ts), the doors (spireDoor.ts), the look down (pieces/lookDownPiece.ts), her ledge and door, the feather.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { circ, stripU, type SpireSpec, type SpireFace } from '../spire/spire.ts';
import { COURSE, LEDGE_FACE } from '../spire/spireArt.ts';
import type { SpireDoor } from '../spire/spireDoor.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-19: a change is a text edit in that one row) */
export const LINE_IDS_49 = { turn: 'say.4-9.turn', fern: 'say.4-9.fern', door: 'say.4-9.door', glide: 'say.4-9.glide' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-9: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_49 = Object.fromEntries(Object.entries(LINE_IDS_49).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_49, string>;
/** the panel at the look down (storyStage.ts STAGE_PANELS) */
export const PANEL_49 = 'spire.look' as const;
/** the find on the foot (finds.ts: World 4's snail lives in 4-9) */
export const FIND_49 = 'w4_snail' as const;

/** the spire (world px): its radius, a ring's height, the foot's floor, turn 0's start, how far a ledge stands out, and the level's height */
export const SPIRE = { r: 160, ringH: 270, foot: 2400, x0: 200, depth: 35, height: 2800 } as const;
/** ring k's floor (y): the foot is ring 0, her ledge ring 7 */
export const ringY = (k: number): number => SPIRE.foot - k * SPIRE.ringH;
/** one turn round the spire (px) */
export const C = 2 * Math.PI * SPIRE.r;
/** every door's mouth stands this far round from a turn's start (turn space): its far mouth half a turn on, on the one far face */
export const DOOR_U = 620;
/** the door's mouth on turn n (x) */
export const doorAt = (n: number): number => Math.round(SPIRE.x0 + n * C + DOOR_U);

/** where each ring starts (x: its climbing vine stands CLIMB before it, its floor runs from START before it) */
export const START = [0, 1800, 6500, 14090, 20120, 26150, 32180, 35520] as const;
/** a climbing vine up to a ring stands this far before its start; the ring's floor starts this far before it */
const CLIMB = 80;
export const LEAD = 60;
/** the way up leans wholly on stone (the vine ladder, 84 px across at CLIMB before a ring's start: spire/spireClimb.ts): the ring under it runs on
 *  this far past the climb's end of its walk, into the pillar the next ring starts with, and the ring over it begins as far before that pillar
 *  as the ladder is wide (Matt's "Dont know where to climb", the lead 12-22) */
export const UNDER = 30, OVER = 70;
/** a back-up vine stands this far before its move's first gap; the pillar after a move stands PILLAR[0] past its last gap, PILLAR[1] wide */
export const BACK = 200;
export const PILLAR = [180, 70] as const;

/** the first use's gap of a move that bridges one (the frond, the band, the crumbling run): the double jump with the leaf's furthest, 615 px
 *  (spireGlide.test.ts, Easy from the lip), and a clear 85 px more */
export const STRICT = 700;

/** each ring's move, from its start (px) */
export const MOVES = {
  /** ring 1, the frond (4-3; spireMovesHarness.ts's): its stand ends at `edge` (STAND wide), the gap its bridge, filled in `fill` s.
   *  A small one, a wide one, then the turn: from a little STONE out over the drop (a hop onto it, then the wait on it) */
  frond: { stand: 120, fill: { normal: 3, easy: 2 }, at: [{ edge: 700, gap: STRICT }, { edge: 2200, gap: 520 }, { edge: 3800, gap: 480, stone: true }] as const },
  /** ring 2, the crumbling ledges: each run from `at`, its ledges `n`, each this wide with this hop between (Easy: wider, shorter hops).
   *  Three, five, then the turn: four with longer hops, a running jump from a ledge that is going */
  crumble: { hold: { easy: 1.6 } as const, w: { normal: 110, easy: 130 }, hop: { normal: 90, easy: 70 }, at: [{ at: 600, n: 3, hop: { normal: 100, easy: 80 } }, { at: 1800, n: 5 }, { at: 3400, n: 4, hop: { normal: 150, easy: 120 } }] as const },
  /** ring 2's first door: the turn its mouth is on; Dot's line this far before the mouth */
  door1: { turn: 12, say: 600 },
  /** ring 3, the vine band (4-4; spireMovesHarness.ts's): the gap from `at`, this wide; the vine this far past each lip and this far up.
   *  One, a longer one, then the turn: from a little STONE out over the drop (a hop onto it, then the grab from it) */
  vine: { over: 44, up: { normal: 190, easy: 170 }, at: [{ at: 350, gap: STRICT }, { at: 1800, gap: 650 }, { at: 3500, gap: 500, stone: true }] as const },
  /** ring 4, the gust lane: A behind him on flat ring (the chime first), B a headwind across a gap, then the turn: the wind turns, a lane
   *  behind him across a gap and straight after it one against him across the next. Each: the lane, its chime, the way it blows, its gap */
  gust: {
    force: { normal: 120, easy: 90 }, up: 250,
    lanes: [
      { chime: 150, x0: 200, x1: 750, dir: 1 },
      { chime: 1250, x0: 1150, x1: 1850, dir: -1, gap: [1420, 1550] },
      { chime: 2650, x0: 2700, x1: 3300, dir: 1, gap: [3050, 3180] },
      { chime: 3500, x0: 3400, x1: 4000, dir: -1, gap: [3700, 3830] },
    ] as ReadonlyArray<{ chime: number; x0: number; x1: number; dir: 1 | -1; gap?: readonly [number, number] }>,
  },
  /** the doors used with no words after the first, each at its ring's end (the far face again, the falls and the light): ring 3's, ring 4's
   *  and ring 5's, by the turn its mouth is on */
  doors: { r3: 18, r4: 24, r5: 30 },
  /** ring 5, the glide ledge (piece 4): the gap from `at`, 380 both settings. One, another, then the turn:
   *  from a little STONE out over the drop (a hop onto it, then the glide from it, little run-up) */
  glide: { gap: 380, at: [{ at: 300 }, { at: 1800 }, { at: 3500, stone: true }] as ReadonlyArray<{ at: number; stone?: true }> },
  /** ring 6: the dead end this far in, the real door on its turn (back out of the dead end and go round, more than a turn on); the look down's spot and the panel past the far mouth */
  dead: 300, door3: { turn: 33 }, look: { from: 600, w: 120, below: 200 },
  /** her ledge (ring 7) from its start: the climb, her ledge, her door; the feather's let-go, its start over the ledge and its landing */
  top: { climb: 100, ledge: [50, 620] as const, door: 520, feather: { let: 160, up: 360, from: 300, land: 420 }, crown: 3 },
  /** the door's buttresses (spireDoorHarness.ts's, 70 wide, not 50: no landing under 64 px before World 5, stageQuality.test.ts): from the
   *  mouth and from the far mouth, how wide, how far over the ring: 60 over the NEXT ring's floor. At 260 (10 under it) a leaf from the next ring back left came
   *  down on them, Easy, and between the two is a shaft with no way out (four times live; DIRECT-64, 12-24) */
  buttress: { near: 110, far: 110, w: 70, over: 330 },
} as const;

/** THE TURN of a move from a STONE (ring 1's, 3's and 5's third): before the move's gap a hop (HOP wide) onto a stone (STONE_W wide)
 *  standing out over the drop. A miss in either gap lands on the ring below */
export const HOP = 120;
/** the stone's width: 160, in line with the game's small landings for a 44 px Pokey (World 2's river stones and 4-1's ledges 110-120 px;
 *  a full single jump from a run carries about 240 px, so a 120 px hop lands 120 px onto it). Easy's wider (the design's "wider landings").
 *  The kid and adult bots overshot it (castBots seeds 1-3, 12-19): a bot item, the lead's 5:50 PM */
export const STONE_W = { normal: 160, easy: 200 } as const;

/** how far the middle petal of an arc on a door's walk stands over the two beside it (px): the top of a small hop */
export const ARC_UP = 70;
/** where Dot teaches the turn: on the foot, where he first walks (x) */
export const TURN_SAY = 700;
/** where Dot teaches the frond (the lead's line, 12-19 5:18 PM): on ring 1's calm ground, this far in, before the first frond's stand */
/** Dot's glide line (the lead's words, 12-22): from just before ring 5's climb, up it (his feet from `under` px below the ring on), so it is read
 *  before the first gap, 300 px past the climb's top. On Normal one jump's leaf passes under the far ledge, two jumps' crosses (spireGlide.test.ts) */
export const GLIDE_SAY = { before: -100, under: 255 } as const;
export const FERN_SAY = 200;
/** the spawn, on the foot */
export const SPAWN = 500;
/** the snail on the foot (x) */
export const SNAIL = 1150;

/** every flag, ring by ring, in the order he meets them (DIRECT-49B, the lead's GO 12-21 5:20 PM, and his 6:42 PM: "he should come back
 *  standing where the next move shows"). levels.test's flag every ~1500 px: never 2300 apart in the order he meets them, the last under
 *  2000 from her door. Each on its ring's own solid shelf: never a crumbling ledge, a stone or a frond's stand, never in a gust lane. A flag
 *  whose next thing is a move stands 80 to 130 px before that move's mouth on both settings (the spire is round: only about 250 px either
 *  side of him faces the camera, and a mouth further on is round the edge); one whose next thing is a door or the ring's climb stands
 *  where the stretch before it is calm (ring 2's and ring 6's last on the far face, past the door). Each: [x, where Easy's heart stands
 *  from it (px; on the shelf, clear of the petals)] */
export const FLAGS_49: Readonly<Record<1 | 2 | 3 | 4 | 5 | 6, ReadonlyArray<readonly [number, number]>>> = {
  1: [[2270, -160], [3790, -100], [5190, -100]],
  2: [[6990, 60], [8210, -180], [9810, 60], [11500, -100], [13550, -100]],
  3: [[14330, -120], [15780, -100], [17185, -100], [18500, -100]],
  4: [[20240, -100], [21180, 60], [22730, -100], [24400, 100]],
  5: [[26340, -120], [27860, -100], [29240, -100], [30300, 100]],
  6: [[32300, -100], [33700, -100], [34700, -100]],
};

/** the level's doors, in the order he meets them: the first (ring 2, taught), ring 3's, ring 4's and ring 5's, then on the grown-up's
 *  ring the dead end and the real door (DOOR names each one's place in this list) */
export const DOOR = { first: 0, r3: 1, r4: 2, r5: 3, dead: 4, last: 5 } as const;
export function doorsOf(): SpireDoor[] {
  const through = (turn: number, k: number): SpireDoor => { const x = doorAt(turn); return { x, y: ringY(k), to: Math.round(x + C / 2) }; };
  return [
    through(MOVES.door1.turn, 2), through(MOVES.doors.r3, 3), through(MOVES.doors.r4, 4), through(MOVES.doors.r5, 5),
    { x: Math.round(START[6] + MOVES.dead), y: ringY(6), to: null },
    through(MOVES.door3.turn, 6),
  ];
}

/** the exit: her door on her ledge */
export const exitX = (): number => Math.round(START[7] + MOVES.top.door);
/** the stage's width */
export const width = (): number => Math.round(START[7] + MOVES.top.ledge[1] + 400);

export function spire49(): SpireSpec {
  const top = ringY(7), d = doorsOf();
  const turns = Math.ceil((width() - SPIRE.x0) / C) + 1;
  return {
    r: SPIRE.r, ringH: SPIRE.ringH, ringY: SPIRE.foot, x0: SPIRE.x0, turns, depth: SPIRE.depth,
    top: top - MOVES.top.crown * COURSE, foot: SPIRE.foot + LEDGE_FACE.h,
    doors: d,
    // (the far face: where every door comes out, half a turn round from the door column)
    far: { at: stripU({ r: SPIRE.r, x0: SPIRE.x0 } as SpireSpec, d[DOOR.first].to!) },
    exitDoor: { x: exitX(), y: top },
    herLedge: { x0: Math.round(START[7] + MOVES.top.ledge[0]), x1: Math.round(START[7] + MOVES.top.ledge[1]), y: top },
    faces: FACES_49.flatMap((row, k) => row.map(([art, u, up]) => ({ art, u, y: ringY(k) - up }))),
  };
}

/** EACH RING'S OWN FACE (the lead, 12-22): what is built into the wall over each ring's floor: one or two big things and a small one, where
 *  round the tower (turn space) and how far its middle stands over the floor; what is open to look through is a body's width or more from any door, its sill well
 *  over the ledge, so nobody takes it for one; and clear of the ways up where they fit. The
 *  story of the climb: the jungle has hold of it; what flowers on it; it is coming down; somebody carved it, for somebody like him; the wind
 *  has it; barred, the light behind; and then it is hers */
const FACES_49: ReadonlyArray<ReadonlyArray<readonly [SpireFace['art'], number, number]>> = [
  [['mossFall', 300, 118], ['fernFall', 742, 122], ['stoneOutFern', 992, 150]],
  [['bellFlowers', 20, 116], ['bigLeaves', 322, 116], ['bellOne', 560, 142]],
  [['gapDark', 868, 138], ['gapSky', 443, 130], ['stoneOut', 268, 158]],
  [['carvedCourse', C / 4, 157.5], ['carvedCourse', (3 * C) / 4, 157.5], ['slothNiche', 462, 136], ['glyphs', 862, 90]],
  [['bannerPale', 262, 114], ['bannerTorn', 512, 114], ['slit', 868, 142]],
  [['windowTwin', 337, 134], ['windowBarred', 880, 134], ['grate', 492, 150]],
  [['nestHole', 402, 130], ['claws', 822, 128], ['featherCrack', 996, 168]],
];

function layout(setting: Setting): DirectLayout {
  const M = MOVES, s = spire49(), W = width(), easy = setting === 'easy';
  const shelf = (x0: number, x1: number, y: number, crumble = false): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone', thin: LEDGE_FACE.h, ...(crumble ? { crumble: true as const } : {}) });
  /** solid ground, down to the bed (a block) */
  const ground = (x0: number, x1: number, y: number): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone' });
  type Use = ReadonlyArray<readonly [number, number]>;
  /**
   * Ring k's floors and back-up vines: its shelf from its climb to the next ring's start (the last ring to the end, under her ledge), broken
   * at each gap of its move's uses (each use one gap, or a hop and its gap from a stone) and at its door's hidden stretch; a pillar where it
   * starts and between each two uses; under it the ring below in zones between the pillars, each with its use's back-up vine
   */
  const ring = (k: number, uses: readonly Use[], door?: readonly [number, number]) => {
    const end = k < 6 ? START[k + 1] - LEAD + UNDER : W;
    const floors: Floor[] = [], climbs: Array<{ x: number; top: number; bottom: number }> = [];
    const gaps = [...uses.flat(), ...(door ? [door] : [])].sort((p, q) => p[0] - q[0]);
    let x = k === 0 ? 0 : START[k] - LEAD - OVER;
    for (const [a, b] of gaps) { floors.push(k === 0 ? ground(x, a, ringY(k)) : shelf(x, a, ringY(k))); x = b; }
    floors.push(k === 0 ? ground(x, end, ringY(k)) : shelf(x, end, ringY(k)));
    if (k === 0) return { floors, climbs };
    const pillars = [[START[k] - LEAD, START[k] - LEAD + PILLAR[1]], ...uses.slice(0, -1).map((u) => { const p0 = u[u.length - 1][1] + PILLAR[0]; return [p0, p0 + PILLAR[1]]; })];
    for (const [a, b] of pillars) floors.push(ground(a, b, ringY(k)));
    pillars.forEach(([, b], i) => floors.push(ground(b, i + 1 < pillars.length ? pillars[i + 1][0] : end, ringY(k - 1))));
    for (const u of uses) climbs.push({ x: Math.round(u[0][0] - BACK), top: ringY(k), bottom: ringY(k - 1) });
    return { floors, climbs };
  };
  const up = (k: number) => ({ x: Math.round(START[k] - CLIMB), top: ringY(k), bottom: ringY(k - 1) });
  /** ring k's flags (FLAGS_49), in the order he meets them */
  const flags = (k: 1 | 2 | 3 | 4 | 5 | 6) => FLAGS_49[k].map(([x]) => ({ x, floor: ringY(k) }));
  /** Easy: a heart by every flag (easyMode.test.ts: a heart at every flag where anything costs) */
  const hearts = (k: 1 | 2 | 3 | 4 | 5 | 6) => (easy ? FLAGS_49[k].map(([x, dx]) => ({ x: x + dx, floor: ringY(k) })) : []);
  const petal = (x: number, k: number, n = 2) => ({ x: Math.round(x), floor: ringY(k), n, apart: 120 });
  const d = s.doors!;
  /** petals round the tower on the calm walk to a door (ENG-49REDS; the lead, 12-22): two small arcs, each a rise and a fall (a walk, a hop at
   *  its top), the first a turn before the mouth and the second coming down at the mouth itself, so they lead the eye round to it */
  const toDoor = (door: SpireDoor, k: number) => [door.x - 920, door.x - 280].flatMap((mid) => [-120, 0, 120].map((dx) => ({ x: Math.round(mid + dx), floor: ringY(k) - (dx ? 0 : ARC_UP), n: 1 })));
  /** a door's two buttresses (blocks from the bed to `over` above its ring), and its ring's gap between them */
  const doorRing = (door: SpireDoor) => {
    const b = M.buttress, near1 = door.x + b.near, far0 = door.to! - b.far;
    return {
      gap: [near1 + b.w, far0 - b.w] as const,
      blocks: [
        { x0: Math.round(near1), x1: Math.round(near1 + b.w), y: door.y - b.over, style: 'moss_stone' as const },
        { x0: Math.round(far0 - b.w), x1: Math.round(far0), y: door.y - b.over, style: 'moss_stone' as const },
      ],
    };
  };
  const beats: Beat[] = [];

  // 0 the foot: all the way along; the turn taught where he first walks; the snail
  beats.push({
    name: '0 the foot', x0: 0, x1: START[1],
    floors: ring(0, []).floors,
    says: [{ x: TURN_SAY, text: LINES_49.turn, teach: true, band: [ringY(0) - 50, ringY(0) + 50] }],
    finds: [{ id: FIND_49, x: SNAIL, floor: ringY(0) }],
    petals: [petal(950, 0), petal(1450, 0)],
    climbs: [up(1)],
  });

  // 1 the frond: two, small then wide
  /** a move's gap at x0 from a stone: the hop's gap before the stone */
  const hopOf = (x0: number) => [x0 - STONE_W[setting] - HOP, x0 - STONE_W[setting]] as const;
  const S1 = START[1], fronds = M.frond.at.map((f) => ({ edge: S1 + f.edge, gap: f.gap, stone: 'stone' in f }));
  const R1 = ring(1, fronds.map((f) => [...(f.stone ? [hopOf(f.edge)] : []), [f.edge, f.edge + f.gap] as const]));
  beats.push({
    name: '1 the frond', x0: S1, x1: START[2],
    floors: R1.floors,
    says: [{ x: S1 + FERN_SAY, text: LINES_49.fern, teach: true, band: [ringY(1) - 50, ringY(1) + 50] }],
    patience: fronds.map((f, i) => ({ id: `frond${i + 1}`, kind: 'frond' as const, x0: f.edge - M.frond.stand, x1: f.edge, floor: ringY(1), fill: M.frond.fill[setting], span: f.gap, dir: 1 as const })),
    climbs: [...R1.climbs, up(2)],
    flags: flags(1), hearts: hearts(1),
    petals: [petal(S1 + 400, 1), petal(fronds[0].edge + fronds[0].gap + 250, 1), petal(fronds[1].edge + fronds[1].gap + 300, 1), petal(fronds[2].edge + fronds[2].gap + 150, 1, 1)],
  });

  // 2 the crumbling ledges, then the first door
  const S2 = START[2], w = M.crumble.w[setting];
  const runs = M.crumble.at.map((r) => {
    const hop = 'hop' in r ? r.hop[setting] : M.crumble.hop[setting];
    const x0 = S2 + r.at, ledges = Array.from({ length: r.n }, (_, i) => x0 + hop + i * (w + hop));
    return { x0, x1: x0 + hop + r.n * (w + hop), ledges };
  });
  const D1 = doorRing(d[DOOR.first]), R2 = ring(2, runs.map((r) => [[r.x0, r.x1] as const]), D1.gap);
  beats.push({
    name: '2 crumbling ledges, the first door', x0: S2, x1: START[3],
    floors: [
      ...R2.floors,
      ...runs.flatMap((r) => r.ledges.map((x): Floor => ({ ...shelf(x, x + w, ringY(2), true), ...(easy ? { crumbleAfter: M.crumble.hold.easy } : {}) }))),
      ...D1.blocks,
    ],
    says: [{ x: d[DOOR.first].x - M.door1.say, text: LINES_49.door, teach: true, band: [ringY(2) - 50, ringY(2) + 50] }],
    climbs: [...R2.climbs, up(3)],
    flags: flags(2), hearts: hearts(2),
    petals: [petal(S2 + 350, 2), petal(runs[0].x1 + 300, 2), petal(runs[1].x1 + 250, 2), petal(runs[2].x1 + 100, 2, 1), ...toDoor(d[DOOR.first], 2), petal(d[DOOR.first].to! + 250, 2)],
  });

  // 3 the vine band, twice
  const S3 = START[3], bands = M.vine.at.map((v) => ({ x0: S3 + v.at, x1: S3 + v.at + v.gap, stone: 'stone' in v })), DA = doorRing(d[DOOR.r3]);
  const R3 = ring(3, bands.map((b) => [...(b.stone ? [hopOf(b.x0)] : []), [b.x0, b.x1] as const]), DA.gap);
  beats.push({
    name: '3 the vine band, a door', x0: S3, x1: START[4],
    floors: [...R3.floors, ...DA.blocks],
    roots: bands.map((b) => ({ x0: b.x0 - M.vine.over, x1: b.x1 + M.vine.over, floor: ringY(3), up: M.vine.up[setting], required: true, bare: true as const })),
    climbs: [...R3.climbs, up(4)],
    flags: flags(3), hearts: hearts(3),
    petals: [petal(S3 + 200, 3), petal(bands[0].x1 + 300, 3), petal(bands[1].x1 + 300, 3), petal(bands[2].x1 + 100, 3, 1), petal(d[DOOR.r3].to! + 250, 3)],
  });

  // 4 the gust lane (behind him, then a headwind across a gap), then the second door
  const S4 = START[4], G = M.gust, D2 = doorRing(d[DOOR.r4]);
  const gGaps = G.lanes.flatMap((l) => (l.gap ? [[S4 + l.gap[0], S4 + l.gap[1]] as const] : []));
  const R4 = ring(4, gGaps.map((g) => [g]), D2.gap);
  beats.push({
    name: '4 the gust lane, the second door', x0: S4, x1: START[5],
    floors: [...R4.floors, ...D2.blocks],
    gusts: G.lanes.map((l) => ({ x0: S4 + l.x0, x1: S4 + l.x1, floor: ringY(4), dir: l.dir, chimes: [S4 + l.chime], up: G.up, force: G.force[setting] })),
    climbs: [...R4.climbs, up(5)],
    flags: flags(4), hearts: hearts(4),
    // (the pair before the wind that turns; then the calm strip between its two lanes: where to land, and wait for the headwind to drop)
    petals: [petal(S4 + 900, 4), petal(gGaps[0][1] + 300, 4, 1), petal(S4 + 2250, 4), petal(S4 + (G.lanes[2].x1 + G.lanes[3].x0) / 2, 4, 1), petal(gGaps[2][1] + 350, 4), petal(d[DOOR.r4].to! + 250, 4)],
  });

  // 5 the glide ledge, twice
  const S5 = START[5], glides = M.glide.at.map((a) => ({ g: [S5 + a.at, S5 + a.at + M.glide.gap] as const, stone: !!a.stone }));
  /** the second and third glides start from bare wall, and the ledge he flies to is round the tower's side (Matt: "Dont know where to climb"; ENG-W5D's
   *  waysee, 12-23): a petal hangs in the open on the line he flies, and one more where he goes out of sight. All four were this ring's own */
  const overGlide = (i: 1 | 2) => [[70, 104], [150, 122]].map(([dx, up]) => ({ x: Math.round(glides[i].g[0] + dx), floor: ringY(5) - up, n: 1 }));
  const DB = doorRing(d[DOOR.r5]);
  const R5 = ring(5, glides.map((q) => [...(q.stone ? [hopOf(q.g[0])] : []), q.g]), DB.gap);
  beats.push({
    name: '5 the glide ledge, a door', x0: S5, x1: START[6],
    floors: [...R5.floors, ...DB.blocks],
    climbs: [...R5.climbs, up(6)],
    says: [{ x: S5 + GLIDE_SAY.before, text: LINES_49.glide, teach: true, warn: true, band: [ringY(5) - 50, ringY(5) + GLIDE_SAY.under] }],
    flags: flags(5), hearts: hearts(5),
    petals: [petal(S5 + 150, 5), petal(glides[0].g[1] + 300, 5, 1), petal(glides[1].g[1] + 420, 5, 1), petal(d[DOOR.r5].to! + 250, 5, 1), ...overGlide(1), ...overGlide(2)],
  });

  // 6 the grown-up's ring: the dead end, the real door, the far face; the look down and the panel
  const S6 = START[6], D3 = doorRing(d[DOOR.last]), lookX = d[DOOR.last].to! + M.look.from;
  beats.push({
    name: "6 the grown-up's ring, the look down", x0: S6, x1: START[7],
    floors: [...ring(6, [], D3.gap).floors, ...D3.blocks],
    looks: [{ x0: Math.round(lookX), x1: Math.round(lookX + M.look.w), floor: ringY(6), down: SPIRE.foot + M.look.below }],
    panels: [{ id: PANEL_49, x: Math.round(lookX + M.look.w / 2), floor: ringY(6) }],
    flags: flags(6), hearts: hearts(6),
    // (past the dead end the pair says the way is on round; then one by the real door's mouth)
    petals: [petal(S6 + 250, 6), petal(S6 + 800, 6), petal(d[DOOR.last].x - 160, 6, 1), petal(d[DOOR.last].to! + 300, 6)],
  });

  // 7 her ledge: the feather, her door
  const S7 = START[7], T = M.top, top = ringY(7);
  beats.push({
    name: '7 her ledge', x0: S7, x1: W,
    climbs: [{ x: Math.round(S7 + T.climb), top, bottom: ringY(6) }],
    floors: [shelf(S7 + T.ledge[0], S7 + T.ledge[1], top)],
    feathers: [{ x: Math.round(S7 + T.feather.let), from: { x: Math.round(S7 + T.feather.from), y: top - T.feather.up }, to: { x: Math.round(S7 + T.feather.land), floor: top } }],
  });

  return {
    width: W, height: SPIRE.height, spire: s,
    spawn: { x: SPAWN, floor: ringY(0) },
    exit: { x: exitX(), floor: ringY(7) },
    flagsMet: true,
    beats,
  };
}

export const LEVEL_49: DirectLevel = { id: '4-9', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
