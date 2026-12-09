/**
 * 3-5 "Sleeping Vines": the whole level, hand-made (the board's recommendation, reference/design/v2/3-5.md section 6: Pitch 1's spine,
 * Pitch 2's border and "still in the open is not enough once it hunts", Pitch 3's numbers; the lead's cut for 5 hours, DIRECT-35).
 * One idea: STILLNESS WINS, BUT ONLY IN THE RIGHT PLACE; ONCE IT IS HUNTING YOU, RUN FOR THE LIGHT. "The one where the old vine on the
 * ceiling heard me, and I ran for the light."
 *
 * This file IS the level: every floor, root, rail, lantern, curtain, leaf strip, flag, heart and line stands where it is written here, the
 * same on every play. direct/lay.ts turns the rows into the engine's stage; the mechanics are the engine's own, FROZEN pieces (the Old
 * Thorn on its roof rail: predators/rail.ts and world3.ts; the hunted ground, its border, lanterns, leaves and curtains: hush.ts). Its
 * numbers are the toy's, flown (direct/huntedHarness.ts: the rail about 250 px over the floor).
 *
 * The words are Matt's (LINES_35; his answer "A", 4:08 PM 12-09), verbatim; directLevel35.test.ts holds them.
 */
import type { Beat, DirectLayout, DirectLevel, RailRow, Setting } from './lay.ts';

/** the one floor (y of its top) and the world (1,000 px, as 3-3's and the toy's: the camera frames the floor as every floor upright) */
export const FLOOR = 770;
const HEIGHT = 1000;
/** the rail hangs this far over the floor (the toy's: the head, 1.5 Pokey tall, clear of him standing; the tip reaches his body) */
const RAIL_UP = 250;
/** a curtain hangs from a bare root this far over the floor, just over its strands' top (hush.ts HUSH.curtain.h, 125) */
const CURTAIN_ROOT_UP = 140;

/** Matt's words for 3-5, verbatim (the lead's set, Matt's answer "A", 4:08 PM 12-09). ONE table: nothing else is said in the level */
export const LINES_35 = {
  border: "Nope. I'll be right here. In the light. Where the light is.",
  dontMove: "Don't. Move.",
  stops: "It stops at the light! ...Can we live here?",
  pebble: 'It goes where the noise goes. So give it one.',
  curtain: 'In the moss! Hold still!',
  sleepPokey: "It's going back to sleep. Grandma was nearly right.",
  sleepDot: 'Nearly right is a terrible kind of right.',
} as const;

/** where each piece stands (x), beat by beat: the tests and the stills read them here */
export const X = {
  width: 18600, spawn: 160, exit: 18300, border: 1600,
  /** the lanterns: checkpoints, and the lights it will not enter; they cut the roof into one stretch per head */
  lanterns: [1900, 5200, 7450, 10500, 13400, 16350] as const,
  /** plain flags only where the flag test needs one (under 2,300 px between checkpoints) */
  flags: [4100, 8300, 12750, 15650] as const,
  /** beat 3: the first curtain, which the head drifts over asleep */
  c1: 2800,
  /** beat 4: two leaf crossings, each a step from a curtain (the first just past C1, where it has just drifted over) */
  leaves4: [[3000, 3350], [3750, 4150]] as const, c4: [3550, 4350] as const,
  /** beat 5: the first chase's leaves, across the whole floor, under the second head's loop; the next lantern 550 px on */
  leaves5: [6550, 7000] as const,
  /** beat 5: the crossing before the chase, a step from a curtain (watched: a creep keeps it asleep) */
  leaves5a: [5900, 6150] as const, c5: 5780,
  /** beat 6: the heart in hollow B */
  heart: 8000,
  /** beat 7: the only gap on (water), under the third head */
  gap: [8950, 9100] as const,
  /** beat 7: the pebble pile, on the safe side of the gap, in view of Dot's line */
  pile: 8600,
  /** beat 7: past the gap, a crossing to the curtain (it still listens over the gap) */
  leaves7: [9150, 9420] as const, c7: 9530,
  /** beat 8: the gallery in two halves, a lantern between and a head over each: twelve curtains, then ten, every 230 px (about 2.6 of
   *  his drawn heights, 3-4 of his lengths), each half's floor all leaves */
  gallery: [10700, 10930, 11160, 11390, 11620, 11850, 12080, 12310, 12540, 12770, 13000, 13230] as const, leaves8: [10650, 13250] as const,
  galleryB: [13800, 14030, 14260, 14490, 14720, 14950, 15180, 15410, 15640, 15870] as const, leaves8b: [13750, 15940] as const,
  /** Easy's one more curtain, in the climax: halfway along the run home */
  runEasy: 16125,
  /** beat 9: the run home's leaves, across the whole floor */
  leaves9: [15950, 16300] as const,
} as const;

/** the five heads, one per hunted stretch between lanterns, their sleeping loops 2,000 px or more apart: never two on one screen */
const up = (x: number, d = 0) => ({ x, y: FLOOR - RAIL_UP + d });
const RAILS: Record<'r1' | 'r2' | 'r3' | 'r4' | 'r5', RailRow> = {
  /** beats 3-4: it drifts in asleep from the right, over the first curtain, then back over the leaves */
  r1: { kind: 'oldThorn', pts: [up(2200), up(3300, 6), up(4900)], at: 3700, loop: [2500, 3850], facing: -1 },
  /** beat 5: asleep over the leaves he must cross */
  r2: { kind: 'oldThorn', pts: [up(5700), up(6600, -6), up(7200)], at: 6500, loop: [6300, 6800] },
  /** beat 7: over the only gap on */
  r3: { kind: 'oldThorn', pts: [up(8300), up(9000, 6), up(9700)], at: 9025, loop: [8800, 9200] },
  /** beat 8: the gallery's first half */
  r4: { kind: 'oldThorn', pts: [up(10800), up(11800, -6), up(13150)], at: 11400, loop: [11300, 12500] },
  /** beats 8-10: the gallery's second half, the run home, and its sleep behind him */
  r5: { kind: 'oldThorn', pts: [up(13800), up(15100, 6), up(16100)], at: 15000, loop: [14600, 15400] },
};

const curtainRoot = (x: number) => ({ x0: x - 90, x1: x + 90, floor: FLOOR, up: CURTAIN_ROOT_UP, bare: true as const });

function layout(s: Setting): DirectLayout {
  const floor = (x0: number, x1: number) => ({ x0, x1, y: FLOOR, style: 'moss_stone' as const });
  const curtains = (xs: readonly number[]) => ({ roots: xs.map(curtainRoot), curtains: xs.map((x) => ({ x, floor: FLOOR })) });
  const beats: Beat[] = [
    {
      name: '1 the last warm hollow', x0: 0, x1: 1500,
      floors: [floor(0, 1500)],
      dark: [{ x0: 0, x1: X.width, floor: FLOOR, glows: [
        { x: 300, y: FLOOR - 150, awake: true }, { x: 700, y: FLOOR - 170, awake: true }, { x: 1100, y: FLOOR - 150, awake: true }, { x: 1450, y: FLOOR - 170, awake: true },
        // (past the border the hush dims them: a few over the hunted ground so the floor reads)
        { x: 3300, y: FLOOR - 120 }, { x: 6000, y: FLOOR - 120 }, { x: 9000, y: FLOOR - 120 }, { x: 11600, y: FLOOR - 120 }, { x: 12900, y: FLOOR - 120 }, { x: 14600, y: FLOOR - 120 }, { x: 15700, y: FLOOR - 120 },
      ] }],
    },
    {
      name: '2 the border', x0: 1500, x1: 2300,
      floors: [floor(1500, 2300)],
      lanterns: [{ x: X.lanterns[0], floor: FLOOR }],
      says: [{ x: 1650, text: LINES_35.border, story: 'Dot' }],
    },
    {
      name: '3 hear it first', x0: 2300, x1: 2950,
      floors: [floor(2300, 2950)],
      rails: [RAILS.r1],
      ...curtains([X.c1]),
      says: [{ x: X.c1 - 150, text: LINES_35.curtain, teach: true }, { x: X.c1 + 20, text: LINES_35.dontMove, story: 'Dot' }],
    },
    {
      name: '4 noise brings it', x0: 2950, x1: 5500,
      floors: [floor(2950, 5500)],
      ...curtains(X.c4),
      leaves: X.leaves4.map(([x0, x1]) => ({ x0, x1, floor: FLOOR })),
      flags: [{ x: X.flags[0], floor: FLOOR }],
      lanterns: [{ x: X.lanterns[1], floor: FLOOR }],
    },
    {
      name: '5 the first chase', x0: 5500, x1: 7700,
      floors: [floor(5500, 7700)],
      rails: [RAILS.r2],
      ...curtains([X.c5]),
      leaves: [{ x0: X.leaves5a[0], x1: X.leaves5a[1], floor: FLOOR }, { x0: X.leaves5[0], x1: X.leaves5[1], floor: FLOOR }],
      lanterns: [{ x: X.lanterns[2], floor: FLOOR }],
      says: [{ x: X.lanterns[2], text: LINES_35.stops, story: 'Dot' }],
    },
    {
      name: '6 hollow B', x0: 7700, x1: 8400,
      floors: [floor(7700, 8400)],
      hearts: [{ x: X.heart, floor: FLOOR }],
      flags: [{ x: X.flags[1], floor: FLOOR }],
    },
    {
      name: '7 the pebble', x0: 8400, x1: 9700,
      floors: [floor(8400, X.gap[0]), floor(X.gap[1], 9700)],
      rails: [RAILS.r3],
      // (the pile on the safe side of the gap, in view of Dot's line; the throw's tip is the kit's own, ENG-35Z's row)
      pebbles: [{ x: X.pile, floor: FLOOR }],
      ...curtains([X.c7]),
      leaves: [{ x0: X.leaves7[0], x1: X.leaves7[1], floor: FLOOR }],
      says: [{ x: 8450, text: LINES_35.pebble, teach: true }],
    },
    {
      name: '8 the curtain gallery', x0: 9700, x1: 15950,
      floors: [floor(9700, 15950)],
      lanterns: [{ x: X.lanterns[3], floor: FLOOR }, { x: X.lanterns[4], floor: FLOOR }],
      rails: [RAILS.r4, RAILS.r5],
      ...curtains([...X.gallery, ...X.galleryB]),
      leaves: [{ x0: X.leaves8[0], x1: X.leaves8[1], floor: FLOOR }, { x0: X.leaves8b[0], x1: X.leaves8b[1], floor: FLOOR }],
      flags: [{ x: X.flags[2], floor: FLOOR }, { x: X.flags[3], floor: FLOOR }],
    },
    {
      name: '9 the run home', x0: 15950, x1: 16350,
      floors: [floor(15950, 16350)],
      leaves: [{ x0: X.leaves9[0], x1: X.leaves9[1], floor: FLOOR }],
      ...(s === 'easy' ? curtains([X.runEasy]) : {}),
    },
    {
      name: '10 the last lantern', x0: 16350, x1: X.width,
      floors: [floor(16350, X.width)],
      lanterns: [{ x: X.lanterns[5], floor: FLOOR }],
      says: [{ x: 16600, text: LINES_35.sleepPokey, story: 'Pokey' }, { x: 16700, text: LINES_35.sleepDot, story: 'Dot' }],
    },
  ];
  return { width: X.width, height: HEIGHT, spawn: { x: X.spawn, floor: FLOOR }, exit: { x: X.exit, floor: FLOOR }, waterY: FLOOR + 50, border: { x: X.border }, beats };
}

export const LEVEL_35: DirectLevel = { id: '3-5', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
