/**
 * 4-6 "Mid-Dive" (World 4's sixth stage; the lead's mix, reference/design/v2/w4-mix.md "4-6 Mid-Dive: Ori and the Blind Forest"): the whole
 * level, hand-made. One idea: "the giant eagle dives down her falls for fish, and you ride the wind she leaves straight up". She is FISHING,
 * never hunting him (the mix's ruling 2): the danger is being in her line, and her wake is his way up. Left to right, climbing, in the
 * design's order:
 *
 *   1 HER FALLS        the low path along the foot of her falls, the tallest, painted behind (the first dive's row `fall`); her lane
 *                      parting far above is the first sight of her. No words
 *   2 THE FIRST RIDE   a far dive down into a shallow basin, out of his reach (4-91's shape): a feather rides each wake up while he
 *                      watches from the path (the wake shown first, no danger); Dot's teach on the calm path before it; then he jumps into the wake as it blows, holds
 *                      the leaf, and it lifts him to the high ledge. A miss lands in the basin, a vine back up
 *   3 HER LINE         on the high ledge her line comes down long and shallow along his way (4-90's shape): the mist parts along it
 *                      first; he steps out of it, or tucks under the rock lip in it. Dot teaches it where it is first told
 *   4 THE WALL         five wakes in steps up a tall wall, her dives closer together each step (4-91's shape, five times); on its first
 *                      step her line again, along the ledge, its lip in it (4-90's)
 *   5 THE REST         a cave behind a fall: a flag, a heart, the panel 'dive.rest' (storyStage.ts)
 *   6 CROSSWIND        the chimes swing, a gust leans her wake; he goes in from the upwind side and rides the lean to the far high shelf,
 *                      twice, up (4-93's shape; the kit says its own chime line)
 *   7 HER LINE AGAIN   a third time, on the second crosswind's far ground, its lip in it (4-90's)
 *   8 LET GO EARLY     Dot's line alone on calm ground, then the twist: two dives, the first wake carries him up into her second line,
 *                      so he lets go and drops back into the basin; the second dive's own wake carries him up (4-92's shape)
 *   9 HER GREAT DIVE   a whole screen of spray, the longest wake: he lands above the mist, the highest ground in the level, for the first
 *                      time; she pulls up to her spire and is gone (4-94's shape); Dot lets out a breath; the exit
 *
 * Every dive is its toy's shape and clock, moved (ENG-46A, diveHarness.ts 4-90 .. 4-94, flown by the dive bots), the wall's five cycles
 * shortened in turn and kept with their quiet spells. Easy (never harder in any number): the dives' Easy is lay.ts diveEasy, in ONE place
 * (a longer tell, a wider and longer wake, the cycle slower, so the twist is slower with its order kept); and a heart by every flag.
 *
 * Length (the lead, 12-17: at least 100 s for a quick player on both settings, a climb, aiming for 105; more level, never slower dives): the
 * wall's fourth and fifth steps, her line again on H2 and on the far shelf, and the second crosswind are that length, each a piece the level
 * already has in a new place.
 *
 * Left out (the brief): a mark that follows him (her 4-10 fight), "She has orders" and the gold-eye look (4-10's), any halfway scene.
 *
 * This file IS the level. The pieces are ENG-46A's, FROZEN: the dive pass (dive.ts, pieces/divePiece.ts), the drifting feather on a wake,
 * the falls (pieces/fallsPiece.ts), the gust and its chimes (zones.ts, w4Kit.ts), the in-stage panel (stagePanel.ts).
 *
 * The words: Dot's lines are ONE row each in dotLinesData.ts (LINE_IDS_46); the panel by id (storyStage.ts STAGE_PANELS); World 4's
 * wayside line for 4-6 is wayside.ts's (at 'half': the exit is set so the bar's halfway falls on the rest ledge's calm first stretch,
 * X.half). directLevel46.test.ts holds them verbatim.
 * The first ride's teach is a stage teach on calm ground before the first wake (X.rideSay), in words true whenever it shows (the lead,
 * 12-17: a dive row's own line is said at an x and as a warn line, pieces/divePiece.ts, so none is laid on D1).
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { diveEasy } from './lay.ts';
import type { DiveRow } from '../dive.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-17: a change is a text edit in that one row) */
export const LINE_IDS_46 = { ride: 'say.4-6.ride', line: 'say.4-6.line', drop: 'say.4-6.drop', gone: 'say.4-6.gone' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`4-6: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_46 = Object.fromEntries(Object.entries(LINE_IDS_46).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_46, string>;
/** the panel in the cave behind the fall (storyStage.ts STAGE_PANELS) */
export const PANEL_46 = 'dive.rest' as const;

/**
 * Heights (y of a top; y grows down). Each ride is its toy's: the ledge he waits on, a basin BASIN under it with a vine back up, the wake
 * over the basin, its top WAKE_OVER over the next ledge. The level climbs: the low path, H1 (her line), up the wall H2 (her line again),
 * H3, H4, H5, H6 (the rest), the crosswind's two far shelves (`cross`, `cross2`: her line a third time on the second), the twist's high
 * ledge (`twist`), above the mist (`top`)
 */
export const Y = {
  low: 6400, h1: 6000, h2: 5600, h3: 5200, h4: 4800, h5: 4400, h6: 4000, cross: 3620, cross2: 3240, twist: 2390, top: 1550, pocket: 5600, height: 6800,
} as const;
/** a basin this far under the ledge before it; a wake's top this far over the ledge it carries him to (4-91: 120; 4-94: 140) */
export const BASIN = 100;
export const WAKE_OVER = 120;
export const GREAT_OVER = 140;
/** a thin shelf (the crosswind's far shelves, the pocket's shelf, the cave's roof) is this deep, so the layers under it show */
const THIN = 40;
/** her line (4-90's shape) on a ledge from its start `at`: the lane from `at` + 300 (LINE.up over the ledge) to `at` + 1300 (LINE.down over
 *  it), LINE.w wide; the rock lip in her lane `lip` in, LIP.w wide, its underside LIP.up over the ledge, LIP.thin deep; her small wake
 *  past the line's foot */
const LINE = { from: 300, to: 1300, up: 350, down: 30, w: 160, lip: 1050, wake: [1420, 1520] as const } as const;
const LIP = { w: 120, up: 126, thin: 30 } as const;

/** where each piece stands (x) */
export const X = {
  width: 20400, spawn: 200, exit: 20100,
  /** the wayside's 'half': the bar reads the met order (flagsMet; routeBar.ts MetBar: spawn -> each flag -> the totem, each leg its straight
   *  line), so it is half way where half the route's length is passed: a walker on H5 reaches it here (directLevel46.test.ts works it out),
   *  after every ride before it and before the cave's roof and its panel: calm ground */
  half: 10200,
  /** 2: the first ride's basin (the low path ends at its near wall), D1's line over it */
  b1: [2000, 2280] as const,
  /** 2: the first ride's teach, on the low path's calm ground before the basin (the wake in view ahead) */
  rideSay: 1700,
  /** 3: her line on H1 (from H1's start `line1`: the lane, the lip, the small wake, LINE); Dot's line where the lane first shows ahead */
  line1: 3000, lineSay: 3100,
  /** 3: Dot's lost button (w4_pocket, 4-6's find, under its fern): a shelf over H1's end, reached by riding the wall's first wake to its top
   *  and drifting left (the grown-up's route) */
  pocketShelf: [4800, 5080] as const, pocket: 4950,
  /** 4: the wall's five basins (H1 -> H2 -> H3 -> H4 -> H5 -> H6), each 280 wide, and its ledges between; her line again on H2 (from `line2`) */
  wall: [[5100, 5380], [7080, 7360], [7860, 8140], [8640, 8920], [9420, 9700]] as const, line2: 5380,
  /** 5: H6 from its start; the cave's rock roof (ROOF_UP over H6), the falls behind it, the flag, the heart, the panel */
  h6: 9700, roof: [10860, 11560] as const, roofUp: 220, restFall: [10810, 11610] as const, restFlag: 10960, panel: 11260,
  /** 6: the crosswind twice (4-93's shape, each from its basin's near wall): the basin's floor runs on under its far shelf to the next ground */
  cross: [{ b: 11760, shelf: [12060, 12860] }, { b: 13280, shelf: [13580, 14380] }] as const,
  /** 7: her line a third time, on the second crosswind's far ground (from `line3`) */
  line3: 14380,
  /** 8: the calm ground before the twist, Dot's line alone on it; the twist's basin (4-92's shape) */
  dropSay: 16300, b7: [16700, 16960] as const,
  /** 9: her great dive (4-94's shape): armed as he passes `at`; its basin; above the mist from its far wall; Dot's breath */
  greatAt: 17950, b8: [18200, 18560] as const, goneSay: 18900,
  /** flags in the order he meets them (no two over 2,300 apart) */
  flags: [1000, 2500, 4700, 6950, 8400, 9200, 10960, 12960, 14500, 16050, 17200, 18800] as const,
  /** petals (x, how many) along the walks */
  petals: [[600, 2], [1500, 2], [2900, 2], [3700, 1], [5600, 2], [6300, 1], [7600, 1], [8260, 1], [9060, 1], [9900, 2], [10500, 1], [12500, 1], [13150, 1], [14000, 1], [14700, 2], [16200, 1], [17500, 2], [19200, 2], [19700, 1]] as const,
} as const;

/** the dives' clocks (s), their toys': period, tell, dive, the wake's blowing, offset */
const CLOCK = {
  /** 4-91 (the first ride; the wall's five steps shorten the period in turn, her dives closer together, each with a quiet spell of 1 s or more) */
  ride: { tell: 1.6, dive: 1, wake: 3.8 },
  ridePeriods: [9, 9, 8.6, 8.2, 7.8, 7.5] as const, rideOffsets: [3, 2, 4, 1, 5, 0.5] as const,
  /** 4-90 her line (its three, offsets apart) */
  line: { period: 6.4, tell: 1.6, dive: 0.9, wake: 1.4, offsets: [0.5, 3.5, 2] as const },
  /** 4-93 the crosswind (the lean, the gust's push, its lane's height; its two, offsets apart) */
  cross: { period: 10, tell: 1.6, dive: 1, wake: 3.8, offsets: [3, 6] as const, lean: 0.25, force: 90, laneUp: 760 },
  /** 4-92 the twist: the second dive dives `twoAfter` s into the first's wake */
  twist: { period: 13, tell: 1.6, dive: 1, wake: 5.4, offset: 3, twoAfter: 2.0 },
  /** 4-94 her great dive */
  great: { tell: 2, dive: 1.2, wake: 5.8 },
} as const;

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number, thin = THIN): Floor => ({ x0, x1, y, style: 'moss_stone', thin });
const f = (x: number, floor: number) => ({ x, floor });

/** a ride (4-91's shape) from the ledge at `ledge` over the basin [b0, b1] to the ledge at `next`: the dive down the basin's middle from
 *  1000 over the ledge, the wake from the basin's floor to WAKE_OVER over the next ledge */
function ride(b: readonly [number, number], ledge: number, next: number, period: number, offset: number, more: Partial<DiveRow> = {}): DiveRow {
  const basin = ledge + BASIN, lineX = b[0] + 180;
  return {
    from: { x: lineX, y: ledge - 1000 }, to: { x: lineX, y: basin - 40 }, width: 110, period, offset, tell: CLOCK.ride.tell, dive: CLOCK.ride.dive,
    wake: { x0: b[0] + 40, x1: b[0] + 240, top: next - WAKE_OVER, bottom: basin, time: CLOCK.ride.wake },
    ...more,
  };
}
/** a ride's basin, its vine back up the near wall, and the falls she dives down painted behind it (4-91's) */
const basinRows = (b: readonly [number, number], ledge: number): Required<Pick<Beat, 'floors' | 'climbs' | 'cascades'>> => ({
  floors: [ground(b[0], b[1], ledge + BASIN)],
  climbs: [{ x: b[0] + 24, top: ledge, bottom: ledge + BASIN }],
  cascades: [{ x0: b[0] + 60, x1: b[1], top: 0, floor: ledge + BASIN }],
});
/** her line on the ledge at `y` from its start `at` (4-90's): the dive, and the rock lip in her lane */
function herLine(at: number, y: number, offset: number): { dive: DiveRow; lip: Floor } {
  const L = CLOCK.line;
  return {
    dive: {
      from: { x: at + LINE.from, y: y - LINE.up }, to: { x: at + LINE.to, y: y - LINE.down }, width: LINE.w, period: L.period, offset, tell: L.tell, dive: L.dive,
      wake: { x0: at + LINE.wake[0], x1: at + LINE.wake[1], top: y - WAKE_OVER, bottom: y, time: L.wake },
    },
    // (its underside just over his head, so tucked under it her wings brush the rock, never him: dive.ts underLip)
    lip: shelf(at + LINE.lip, at + LINE.lip + LIP.w, y - LIP.up, LIP.thin),
  };
}
/** the lip of her line on H1 (x0, x1, the underside over H1): the tests and the stills stand him under it */
export const LIP1 = { x0: X.line1 + LINE.lip, x1: X.line1 + LINE.lip + LIP.w, from: X.line1 + LINE.from } as const;

/** the first ride's dive (the feather rides each wake; the tall fall painted behind) */
export const D1 = ride(X.b1, Y.low, Y.h1, CLOCK.ridePeriods[0], CLOCK.rideOffsets[0], { feather: true, fall: { x: X.b1[0] + 180, bottom: Y.low + BASIN + 40, w: 760 } });

/** a crosswind ride (4-93's shape) from the ledge at `ledge` over its basin from `b` (its floor on under the far shelf) to the far shelf at
 *  `next`, the gust blowing right through its wake on this setting's clock: its dive, its rows */
function crosswind(c: (typeof X.cross)[number], ledge: number, next: number, offset: number, easy: boolean): { dive: DiveRow; rows: Required<Pick<Beat, 'floors' | 'climbs' | 'cascades' | 'gusts'>> } {
  const C = CLOCK.cross, b = c.b, basin = ledge + BASIN;
  const dive: DiveRow = {
    from: { x: b + 120, y: ledge - 1000 }, to: { x: b + 120, y: basin - 40 }, width: 110, period: C.period, offset, tell: C.tell, dive: C.dive, lean: C.lean,
    wake: { x0: b + 40, x1: b + 200, top: next - WAKE_OVER, bottom: basin, time: C.wake },
  };
  // (the gust on the dive's cycle as this setting lays it: its chime swings as she dives and it blows through her wake: 4-93's own sum.
  //  A gust lane is active from (period - active) on its own clock (zones.ts zoneState): that moment is set to the wake's start; a gust
  //  blows at most 3 s, levelCheck.ts)
  const d = easy ? diveEasy(dive) : dive, wakeStart = d.offset + d.tell + d.dive;
  const gustOn = Math.min(3, d.wake.time), gustOffset = (((d.period - gustOn - wakeStart) % d.period) + d.period) % d.period;
  return {
    dive,
    rows: {
      floors: [ground(b, c.shelf[1], basin), shelf(c.shelf[0], c.shelf[1], next)],
      climbs: [{ x: b + 24, top: ledge, bottom: basin }],
      cascades: [{ x0: b + 40, x1: b + 220, top: 0, floor: basin }],
      gusts: [{ x0: b - 50, x1: b + 500, floor: basin, up: C.laneUp, dir: 1, chimes: [b + 320], force: C.force, period: d.period, warn: 1.4, active: gustOn, offset: gustOffset }],
    },
  };
}

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const [w1, w2, w3, w4, w5] = X.wall;
  const [c1, c2] = X.cross;
  const flagY = [Y.low, Y.h1, Y.h1, Y.h2, Y.h4, Y.h5, Y.h6, Y.cross, Y.cross2, Y.cross2, Y.twist, Y.top];
  const flags = X.flags.map((x, i) => f(x, flagY[i]));
  const flagsIn = (x0: number, x1: number) => flags.filter((q) => q.x >= x0 && q.x < x1);
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const walkAt = (x: number): number =>
    x < X.b1[0] ? Y.low : x < w1[0] ? Y.h1 : x < w2[0] ? Y.h2 : x < w3[0] ? Y.h3 : x < w4[0] ? Y.h4 : x < w5[0] ? Y.h5 : x < c1.b ? Y.h6 : x < c2.b ? Y.cross : x < X.b7[0] ? Y.cross2 : x < X.b8[0] ? Y.twist : Y.top;
  const petals = (x0: number, x1: number) => X.petals.filter(([x]) => x >= x0 && x < x1).map(([x, n]) => ({ x, floor: walkAt(x), n, apart: 170 }));

  // 3: her line (4-90) on H1; 4: again on H2
  const L1 = herLine(X.line1, Y.h1, CLOCK.line.offsets[0]);
  const L2 = herLine(X.line2, Y.h2, CLOCK.line.offsets[1]);
  const L3 = herLine(X.line3, Y.cross2, CLOCK.line.offsets[2]);
  // 4: the wall's five rides, her dives closer together
  const D3 = ride(w1, Y.h1, Y.h2, CLOCK.ridePeriods[1], CLOCK.rideOffsets[1]);
  const D4 = ride(w2, Y.h2, Y.h3, CLOCK.ridePeriods[2], CLOCK.rideOffsets[2]);
  const D5 = ride(w3, Y.h3, Y.h4, CLOCK.ridePeriods[3], CLOCK.rideOffsets[3]);
  const D5b = ride(w4, Y.h4, Y.h5, CLOCK.ridePeriods[4], CLOCK.rideOffsets[4]);
  const D5c = ride(w5, Y.h5, Y.h6, CLOCK.ridePeriods[5], CLOCK.rideOffsets[5]);
  // 6: the crosswind twice (4-93)
  const C1 = crosswind(c1, Y.h6, Y.cross, CLOCK.cross.offsets[0], easy);
  const C2 = crosswind(c2, Y.cross, Y.cross2, CLOCK.cross.offsets[1], easy);

  // 7: the twist (4-92): the first dive down the column, the second from high on the right across its upper part, under the high ledge
  const T = CLOCK.twist, b7 = X.b7, tBasin = Y.cross2 + BASIN;
  const tWake = { x0: b7[0] + 40, x1: b7[0] + 220, top: Y.twist - WAKE_OVER, bottom: tBasin, time: T.wake };
  const D7a: DiveRow = { from: { x: b7[0] + 140, y: Y.cross2 - 1240 }, to: { x: b7[0] + 140, y: tBasin - 40 }, width: 110, period: T.period, offset: T.offset, tell: T.tell, dive: T.dive, wake: tWake };
  const twoDive = T.offset + T.tell + T.dive + T.twoAfter;
  const D7b: DiveRow = { from: { x: b7[0] + 750, y: Y.cross2 - 1260 }, to: { x: b7[0] + 50, y: Y.cross2 - 660 }, width: 120, period: T.period, offset: twoDive - T.tell, tell: T.tell, dive: T.dive, wake: { ...tWake } };

  // 8: her great dive (4-94), armed as he passes greatAt; above the mist from its basin's far wall
  const G = CLOCK.great, b8 = X.b8, gBasin = Y.twist + BASIN;
  const D8: DiveRow = {
    from: { x: b8[0] + 200, y: Y.twist - 1260 }, to: { x: b8[0] + 200, y: gBasin - 40 }, width: 160, period: 0, offset: 0, tell: G.tell, dive: G.dive,
    wake: { x0: b8[0] + 40, x1: b8[0] + 320, top: Y.top - GREAT_OVER, bottom: gBasin, time: G.wake },
    once: { at: X.greatAt, above: Y.top + 1, spire: { x: b8[0] + 1300, y: Y.twist - 1240 } },
    fall: { x: b8[0] + 200, bottom: gBasin + 40, w: 760 },
  };

  const r1 = basinRows(X.b1, Y.low), rw = X.wall.map((w, i) => basinRows(w, [Y.h1, Y.h2, Y.h3, Y.h4, Y.h5][i])), r7 = basinRows(b7, Y.cross2), r8 = basinRows(b8, Y.twist);
  return {
    // (the water line at the world's foot: every floor here is solid down to it, never seen or met; levels.test's lives-safe spawn)
    // (flagsMet: the bar reads the climb along the flags in order (routeBar.ts MetBar), not by x alone, and so does the wayside's 'half')
    width: X.width, height: Y.height, spawn: { x: X.spawn, floor: Y.low }, exit: { x: X.exit, floor: Y.top }, waterY: Y.height, flagsMet: true,
    beats: [
      {
        name: '1 her falls', x0: 0, x1: X.b1[0] - 700,
        floors: [ground(0, X.b1[0] - 700, Y.low)],
        petals: petals(0, X.b1[0] - 700),
        flags: flagsIn(0, X.b1[0] - 700), hearts: hearts(flagsIn(0, X.b1[0] - 700)),
      },
      {
        name: '2 the first ride', x0: X.b1[0] - 700, x1: X.b1[1],
        floors: [ground(X.b1[0] - 700, X.b1[0], Y.low), ...r1.floors],
        climbs: r1.climbs, cascades: r1.cascades,
        dives: [D1],
        says: [{ x: X.rideSay, text: LINES_46.ride, teach: true, band: [Y.low - 50, Y.low + 50] }],
        petals: petals(X.b1[0] - 700, X.b1[1]),
      },
      {
        name: '3 her line', x0: X.b1[1], x1: w1[0],
        floors: [
          ground(X.b1[1], w1[0], Y.h1), L1.lip,
          // (the pocket's shelf, over H1's end: off the wall's first wake top, a drift left)
          shelf(X.pocketShelf[0], X.pocketShelf[1], Y.pocket),
        ],
        dives: [L1.dive],
        says: [{ x: X.lineSay, text: LINES_46.line, teach: true, band: [Y.h1 - 50, Y.h1 + 50] }],
        finds: [{ id: 'w4_pocket', x: X.pocket, floor: Y.pocket }],
        petals: petals(X.b1[1], w1[0]),
        flags: flagsIn(X.b1[1], w1[0]), hearts: hearts(flagsIn(X.b1[1], w1[0])),
      },
      {
        name: '4 the wall', x0: w1[0], x1: X.h6,
        floors: [ground(w1[1], w2[0], Y.h2), L2.lip, ground(w2[1], w3[0], Y.h3), ground(w3[1], w4[0], Y.h4), ground(w4[1], w5[0], Y.h5), ...rw.flatMap((r) => r.floors)],
        climbs: rw.flatMap((r) => r.climbs), cascades: rw.flatMap((r) => r.cascades),
        dives: [D3, L2.dive, D4, D5, D5b, D5c],
        petals: petals(w1[0], X.h6),
        flags: flagsIn(w1[0], X.h6), hearts: hearts(flagsIn(w1[0], X.h6)),
      },
      {
        name: '5 the rest', x0: X.h6, x1: c1.b,
        floors: [ground(X.h6, c1.b, Y.h6), shelf(X.roof[0], X.roof[1], Y.h6 - X.roofUp)],
        cascades: [{ x0: X.restFall[0], x1: X.restFall[1], top: 0, floor: Y.h6 }],
        panels: [{ id: PANEL_46, x: X.panel, floor: Y.h6 }],
        petals: petals(X.h6, c1.b),
        flags: flagsIn(X.h6, c1.b), hearts: hearts(flagsIn(X.h6, c1.b), true),
      },
      {
        name: '6 crosswind', x0: c1.b, x1: c2.shelf[1],
        floors: [...C1.rows.floors, ground(c1.shelf[1], c2.b, Y.cross), ...C2.rows.floors],
        climbs: [...C1.rows.climbs, ...C2.rows.climbs], cascades: [...C1.rows.cascades, ...C2.rows.cascades],
        dives: [C1.dive, C2.dive],
        gusts: [...C1.rows.gusts, ...C2.rows.gusts],
        petals: petals(c1.b, c2.shelf[1]),
        flags: flagsIn(c1.b, c2.shelf[1]), hearts: hearts(flagsIn(c1.b, c2.shelf[1])),
      },
      {
        name: '7 her line on the shelf', x0: c2.shelf[1], x1: X.dropSay - 200,
        floors: [ground(c2.shelf[1], X.dropSay - 200, Y.cross2), L3.lip],
        dives: [L3.dive],
        petals: petals(c2.shelf[1], X.dropSay - 200),
        flags: flagsIn(c2.shelf[1], X.dropSay - 200), hearts: hearts(flagsIn(c2.shelf[1], X.dropSay - 200)),
      },
      {
        name: '8 let go early', x0: X.dropSay - 200, x1: b7[1],
        floors: [ground(X.dropSay - 200, b7[0], Y.cross2), ...r7.floors],
        climbs: r7.climbs, cascades: r7.cascades,
        dives: [D7a, D7b],
        says: [{ x: X.dropSay, text: LINES_46.drop, teach: true, band: [Y.cross2 - 50, Y.cross2 + 50] }],
        petals: petals(X.dropSay - 200, b7[1]),
        flags: flagsIn(X.dropSay - 200, b7[1]), hearts: hearts(flagsIn(X.dropSay - 200, b7[1])),
      },
      {
        name: '9 her great dive', x0: b7[1], x1: X.width,
        floors: [ground(b7[1], b8[0], Y.twist), ...r8.floors, ground(b8[1], X.width, Y.top)],
        climbs: r8.climbs, cascades: r8.cascades,
        dives: [D8],
        says: [{ x: X.goneSay, text: LINES_46.gone, story: 'Dot', band: [Y.top - 50, Y.top + 50] }],
        petals: petals(b7[1], X.width),
        flags: flagsIn(b7[1], X.width), hearts: hearts(flagsIn(b7[1], X.width)),
      },
    ],
  };
}

export const LEVEL_46: DirectLevel = { id: '4-6', layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
