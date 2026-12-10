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

/**
 * where each piece stands (x), beat by beat: the tests and the stills read them here. THE LINES' SPACING (the lead's ruling (C), 6:20 PM):
 * about 12 s of quick play (the kid walks the open moss at about 270 px/s) after the dark card at the start and after each of Matt's lines,
 * so each has its own moment on Dot's card (the guide keeps 10-12 s between cards). That is why the warm hollow is long, the hush walk to
 * the first curtain is long, and the walk out after Pokey's line is long.
 */
export const X = {
  width: 29100, spawn: 160, exit: 28800, border: 3900,
  /** the lanterns: checkpoints, and the lights it will not enter; they cut the roof into one stretch per head */
  lanterns: [4200, 8100, 12100, 14350, 18500, 21400, 24350] as const,
  /** the lantern the first chase runs to (where Dot says it stops at the light) */
  stopsAt: 14350,
  /** plain flags only where the flag test needs one (under 2,300 px between checkpoints), each 200+ px off every head's loop */
  /** the warm hollow's flag (the flag test: under 2,300 px from the start to the first lantern) */
  hollowFlag: 2100,
  flags: [6050, 10050, 15600, 17450, 20750, 23650, 25900, 27300] as const,
  /** beat 3: the first curtain, which the head drifts over asleep as he comes to it */
  c1: 7400,
  /** beat 4: a curtain on the way in, then two leaf crossings, each a step from a curtain; Dot whispers at the first */
  /** (the leaves lie wholly under head 2's sleeping loop (10250-11200): no silent way under it, so even a perfect player must stop and creep:
   *  the rail floor's model, REL-0109 7:36 PM) */
  cIn: 9400, leaves4: [[10150, 11550]] as const, c4: [9980, 10350, 11000, 11650] as const, dontMoveAt: 10500,
  /** beat 5: the first chase's leaves, across the whole floor, wholly under its head's loop (13200-13700); the lantern 450 px on */
  leaves5: [13100, 13900] as const,
  /** beat 5: the crossing before the chase, a step from a curtain (watched: a creep keeps it asleep) */
  leaves5a: [12800, 13050] as const, c5: 12680,
  /** beat 5: a curtain a step before the chase's leaves (a hiding place within a second of where it first sees him, on his side) */
  c5b: 13300,
  /** beat 6: the heart in hollow B */
  heart: 15300,
  /** beat 7: the only gap on (water), under its head: 90 px, a hop from a standing start (a stand-still jump carries about 120 px) */
  gap: [16950, 17040] as const,
  /** beat 7: the pebble pile, on the safe side of the gap, in view of Dot's line */
  pile: 16850,
  /** beat 7: past the gap, a curtain on its far lip (a hiding place within a second of where it first sees him), then a crossing */
  c7: 17200, leaves7: [17320, 17580] as const,
  /** beat 8: the gallery in two halves, a lantern between and a head over each: twelve curtains, then ten, every 230 px (about 2.6 of
   *  his drawn heights, 3-4 of his lengths), each half's floor all leaves */
  gallery: [18700, 18930, 19160, 19390, 19620, 19850, 20080, 20310, 20540, 20770, 21000, 21230] as const, leaves8: [18650, 21250] as const,
  galleryB: [21800, 22030, 22260, 22490, 22720, 22950, 23180, 23410, 23640, 23870] as const, leaves8b: [21750, 23940] as const,
  /** Easy's one more curtain, in the climax: halfway along the run home */
  runEasy: 24125,
  /** beat 9: the run home's leaves, across the whole floor */
  leaves9: [23950, 24300] as const,
  /** beat 10: Pokey's line as the last head settles behind him, Dot's reply about 12 s of walk later (the guide's own gap), and the shrine
   *  1,150 px on, so her reply has 3 s and more on screen with the shrine in view (the lead's page play at 038358544: 1 s before) */
  sayPokey: 24400, sayDot: 27650,
  /** World 3's keepsake (finds.ts w3_keepsake, hidden: 'Crouch beside a fern'): in the warm hollow, past the dark card's moment, by a fern */
  fern: 2620, keepsake: 2700,
  /** petal rows (two, 200 px apart) along the path, at most 1,600 px apart (petals.test: at most 2 screens without a petal, Matt 10-30);
   *  none at beat 7's pile and gap */
  petals: [500, 2100, 3700, 5300, 6900, 8500, 10100, 11700, 13300, 14900, 16300, 17700, 19000, 20600, 22200, 23950, 25400, 27000, 28300] as const,
} as const;

/** the six heads, one per hunted stretch between lanterns, their sleeping loops 2,000 px or more apart: never two on one screen */
const up = (x: number, d = 0) => ({ x, y: FLOOR - RAIL_UP + d });
const RAILS: Record<'r1' | 'r2' | 'r3' | 'r4' | 'r5' | 'r6', RailRow> = {
  /** beat 3: it drifts in asleep along its rail and comes over the first curtain as he reaches it (at 40 px/s: 6320 + 27 s) */
  r1: { kind: 'oldThorn', pts: [up(4700), up(6200, 6), up(7850)], at: 6320, loop: [6300, 7800] },
  /** beat 4: over the two crossings */
  r2: { kind: 'oldThorn', pts: [up(8400), up(10100, -6), up(11850)], at: 10900, loop: [10250, 11200] },
  /** beat 5: asleep over the leaves he must cross */
  r3: { kind: 'oldThorn', pts: [up(12600), up(13500, -6), up(14100)], at: 13400, loop: [13200, 13700] },
  /** beat 7: over the only gap on */
  r4: { kind: 'oldThorn', pts: [up(15600), up(17000, 6), up(17700)], at: 16995, loop: [16900, 17090] },
  /** beat 8: the gallery's first half */
  r5: { kind: 'oldThorn', pts: [up(18800), up(19800, -6), up(21150)], at: 19400, loop: [19300, 20500] },
  /** beats 8-10: the gallery's second half, the run home, and its sleep behind him */
  r6: { kind: 'oldThorn', pts: [up(21800), up(23100, 6), up(24100)], at: 23000, loop: [22600, 23400] },
};

const curtainRoot = (x: number) => ({ x0: x - 90, x1: x + 90, floor: FLOOR, up: CURTAIN_ROOT_UP, bare: true as const });

function layout(s: Setting): DirectLayout {
  const floor = (x0: number, x1: number) => ({ x0, x1, y: FLOOR, style: 'moss_stone' as const });
  const curtains = (xs: readonly number[]) => ({ roots: xs.map(curtainRoot), curtains: xs.map((x) => ({ x, floor: FLOOR })) });
  const awake = (xs: number[]) => xs.map((x, i) => ({ x, y: FLOOR - (i % 2 ? 170 : 150), awake: true }));
  const beats: Beat[] = [
    {
      name: '1 the last warm hollow', x0: 0, x1: 3800,
      floors: [floor(0, 3800)],
      flags: [{ x: X.hollowFlag, floor: FLOOR }],
      ferns: [{ x: X.fern, floor: FLOOR }],
      finds: [{ x: X.keepsake, floor: FLOOR, id: 'w3_keepsake' }],
      // (three dark stretches, as World 3's recipe asks two or more: the warm hollow, its glowworms awake and humming; the hunted ground,
      //  a few sleeping ones so the floor reads under the hush; the walk out, warm again)
      dark: [
        // (one asleep at the hollow's end, by the border: a dark zone with a sleeping light is the one whose card is 3.dark.fallback,
        //  "Too dark? Stand still...", the start's card the line spacing is laid around (the lead's page play, 7:09 PM))
        { x0: 0, x1: X.border, floor: FLOOR, glows: [...awake([300, 700, 1100, 1500, 1900, 2300, 2700, 3100]), { x: 3600, y: FLOOR - 150 }] },
        { x0: X.border, x1: X.lanterns[6], floor: FLOOR, glows: [5600, 9000, 12900, 17000, 19600, 20900, 22600, 23700].map((x) => ({ x, y: FLOOR - 120 })) },
        { x0: X.lanterns[6], x1: X.width, floor: FLOOR, glows: [...awake([25300, 26100, 26900, 27700]), { x: 28100, y: FLOOR - 150 }] },
      ],
    },
    {
      name: '2 the border', x0: 3800, x1: 4600,
      floors: [floor(3800, 4600)],
      lanterns: [{ x: X.lanterns[0], floor: FLOOR }],
      says: [{ x: 3950, text: LINES_35.border, story: 'Dot' }],
    },
    {
      name: '3 hear it first', x0: 4600, x1: 7700,
      floors: [floor(4600, 7700)],
      rails: [RAILS.r1],
      ...curtains([X.c1]),
      flags: [{ x: X.flags[0], floor: FLOOR }],
      says: [{ x: X.c1 - 150, text: LINES_35.curtain, teach: true }],
    },
    {
      name: '4 noise brings it', x0: 7700, x1: 12400,
      floors: [floor(7700, 12400)],
      lanterns: [{ x: X.lanterns[1], floor: FLOOR }, { x: X.lanterns[2], floor: FLOOR }],
      rails: [RAILS.r2],
      ...curtains([X.cIn, ...X.c4]),
      leaves: X.leaves4.map(([x0, x1]) => ({ x0, x1, floor: FLOOR })),
      flags: [{ x: X.flags[1], floor: FLOOR }],
      says: [{ x: X.dontMoveAt, text: LINES_35.dontMove, story: 'Dot' }],
    },
    {
      name: '5 the first chase', x0: 12400, x1: 14600,
      floors: [floor(12400, 14600)],
      rails: [RAILS.r3],
      ...curtains([X.c5, X.c5b]),
      leaves: [{ x0: X.leaves5a[0], x1: X.leaves5a[1], floor: FLOOR }, { x0: X.leaves5[0], x1: X.leaves5[1], floor: FLOOR }],
      lanterns: [{ x: X.stopsAt, floor: FLOOR }],
      says: [{ x: X.stopsAt, text: LINES_35.stops, story: 'Dot' }],
    },
    {
      name: '6 hollow B', x0: 14600, x1: 16400,
      floors: [floor(14600, 16400)],
      hearts: [{ x: X.heart, floor: FLOOR }],
      flags: [{ x: X.flags[2], floor: FLOOR }],
    },
    {
      name: '7 the pebble', x0: 16400, x1: 17700,
      floors: [floor(16400, X.gap[0]), floor(X.gap[1], 17700)],
      rails: [RAILS.r4],
      // (the pile on the safe side of the gap, in view of Dot's line; the throw's tip is the kit's own, taught on 2-8)
      pebbles: [{ x: X.pile, floor: FLOOR }],
      // (the gap is the puzzle's place, not its danger: a fall is a splash and back on the near lip, as a puzzle never costs a life)
      softWater: [{ x0: X.gap[0], x1: X.gap[1], back: { x: X.gap[0] - 90, floor: FLOOR } }],
      ...curtains([X.c7]),
      leaves: [{ x0: X.leaves7[0], x1: X.leaves7[1], floor: FLOOR }],
      flags: [{ x: X.flags[3], floor: FLOOR }],
      says: [{ x: X.pile - 140, text: LINES_35.pebble, teach: true }],
    },
    {
      name: '8 the curtain gallery', x0: 17700, x1: 23950,
      floors: [floor(17700, 23950)],
      lanterns: [{ x: X.lanterns[4], floor: FLOOR }, { x: X.lanterns[5], floor: FLOOR }],
      rails: [RAILS.r5, RAILS.r6],
      ...curtains([...X.gallery, ...X.galleryB]),
      leaves: [{ x0: X.leaves8[0], x1: X.leaves8[1], floor: FLOOR }, { x0: X.leaves8b[0], x1: X.leaves8b[1], floor: FLOOR }],
      flags: [{ x: X.flags[4], floor: FLOOR }, { x: X.flags[5], floor: FLOOR }],
    },
    {
      name: '9 the run home', x0: 23950, x1: 24350,
      floors: [floor(23950, 24350)],
      leaves: [{ x0: X.leaves9[0], x1: X.leaves9[1], floor: FLOOR }],
      ...(s === 'easy' ? curtains([X.runEasy]) : {}),
    },
    {
      name: '10 the last lantern', x0: 24350, x1: X.width,
      floors: [floor(24350, X.width)],
      lanterns: [{ x: X.lanterns[6], floor: FLOOR }],
      flags: [{ x: X.flags[6], floor: FLOOR }, { x: X.flags[7], floor: FLOOR }],
      says: [{ x: X.sayPokey, text: LINES_35.sleepPokey, story: 'Pokey' }, { x: X.sayDot, text: LINES_35.sleepDot, story: 'Dot' }],
    },
  ];
  // (the petal rows, each in the beat it stands in)
  for (const x of X.petals) (beats.find((b) => x >= b.x0 && x < b.x1)!.petals ??= []).push({ x, floor: FLOOR, n: 2, apart: 200 });
  // (Easy: a heart by every checkpoint, lantern or flag, 120 px past it (easyMode.test: every stage that costs anything keeps one at each))
  if (s === 'easy') for (const b of beats) for (const c of [...(b.lanterns ?? []), ...(b.flags ?? [])]) (b.hearts ??= []).push({ x: c.x + 120, floor: FLOOR });
  return { width: X.width, height: HEIGHT, spawn: { x: X.spawn, floor: FLOOR }, exit: { x: X.exit, floor: FLOOR }, waterY: FLOOR + 50, border: { x: X.border }, beats };
}

export const LEVEL_35: DirectLevel = { id: '3-5', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
