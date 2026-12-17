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
 *   4 THE WALL         three wakes in steps up a tall wall, her dives closer together each step (4-91's shape, three times)
 *   5 THE REST         a cave behind a fall: a flag, a heart, the panel 'dive.rest' (storyStage.ts)
 *   6 CROSSWIND        the chimes swing, a gust leans her wake; he goes in from the upwind side and rides the lean to the far high shelf
 *                      (4-93's shape; the kit says its own chime line)
 *   7 LET GO EARLY     Dot's line alone on calm ground, then the twist: two dives, the first wake carries him up into her second line,
 *                      so he lets go and drops back into the basin; the second dive's own wake carries him up (4-92's shape)
 *   8 HER GREAT DIVE   a whole screen of spray, the longest wake: he lands above the mist, the highest ground in the level, for the first
 *                      time; she pulls up to her spire and is gone (4-94's shape); Dot lets out a breath; the exit
 *
 * Every dive is its toy's shape and clock, moved (ENG-46A, diveHarness.ts 4-90 .. 4-94, flown by the dive bots), the wall's three cycles
 * shortened in turn and kept with their quiet spells. Easy (never harder in any number): the dives' Easy is lay.ts diveEasy, in ONE place
 * (a longer tell, a wider and longer wake, the cycle slower, so the twist is slower with its order kept); and a heart by every flag.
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
 * over the basin, its top WAKE_OVER over the next ledge. The level climbs: the low path, H1 (her line), up the wall H2, H3, H4 (the rest),
 * the crosswind's far shelf (`cross`), the twist's high ledge (`twist`), above the mist (`top`)
 */
export const Y = { low: 4800, h1: 4400, h2: 4000, h3: 3600, h4: 3200, cross: 2820, twist: 1970, top: 1130, pocket: 4000, height: 5200 } as const;
/** a basin this far under the ledge before it; a wake's top this far over the ledge it carries him to (4-91: 120; 4-94: 140) */
export const BASIN = 100;
export const WAKE_OVER = 120;
export const GREAT_OVER = 140;
/** a thin shelf (the crosswind's far shelf, the pocket's shelf, the cave's roof) is this deep, so the layers under it show */
const THIN = 40;

/** where each piece stands (x) */
export const X = {
  width: 14700, spawn: 200, exit: 14400,
  /** the wayside's 'half': the bar reads the met order (flagsMet; routeBar.ts MetBar: spawn -> each flag -> the totem, each leg its straight
   *  line), so it is half way where half the route's length is passed: on the leg from the H3 flag to the rest's flag, which a walker on
   *  H4 reaches about here (directLevel46.test.ts works it out), before the cave's roof and its panel: calm ground after every ride */
  half: 7405,
  /** 2: the first ride's basin (the low path ends at its near wall), D1's line over it */
  b1: [2000, 2280] as const,
  /** 2: the first ride's teach, on the low path's calm ground before the basin (the wake in view ahead) */
  rideSay: 1700,
  /** 3: her line on H1, from high on the left down to its foot on the right; the rock lip in her lane (its underside LIP_UP over H1, LIP_THIN
   *  deep: 4-90's); her small wake past the line's foot; Dot's line where the lane first shows ahead of him */
  line: { from: { x: 3300, y: 4050 }, to: { x: 4300, y: 4370 }, w: 160 }, lip: [4050, 4170] as const, lipUp: 126, lipThin: 30,
  wake2: [4420, 4520] as const, lineSay: 3100,
  /** 3: Dot's lost button (w4_pocket, 4-6's find, under its fern): a shelf over H1's end, reached by riding D3's wake to its top and
   *  drifting left (the grown-up's route) */
  pocketShelf: [4800, 5080] as const, pocket: 4950,
  /** 4: the wall's three basins (H1 -> H2 -> H3 -> H4), each 280 wide, and its ledges between */
  wall: [[5100, 5380], [5880, 6160], [6660, 6940]] as const,
  /** 5: H4 from its start; the cave's rock roof (ROOF_UP over H4), the falls behind it, the flag, the heart, the panel */
  h4: 6940, roof: [8100, 8800] as const, roofUp: 220, caveFall: [8050, 8850] as const, restFlag: 8200, panel: 8500,
  /** 6: the crosswind (4-93's shape, from its basin's near wall `b6`): the basin's floor runs on under the far shelf to the next ground */
  b6: 9000, crossShelf: [9300, 10100] as const,
  /** 7: the calm ground before the twist, Dot's line alone on it; the twist's basin (4-92's shape) */
  dropSay: 10600, b7: [11000, 11260] as const,
  /** 8: her great dive (4-94's shape): armed as he passes `at`; its basin; above the mist from its far wall; Dot's breath */
  greatAt: 12250, b8: [12500, 12860] as const, goneSay: 13200,
  /** flags in the order he meets them (no two over 2,300 apart) */
  flags: [1000, 2500, 4700, 6400, 8200, 10300, 11500, 13000] as const,
  /** petals (x, how many) along the walks */
  petals: [[600, 2], [1500, 2], [2900, 2], [3700, 1], [7200, 2], [7700, 1], [9700, 1], [10900, 1], [11900, 2], [13500, 2], [14000, 1]] as const,
} as const;

/** the dives' clocks (s), their toys': period, tell, dive, the wake's blowing, offset */
const CLOCK = {
  /** 4-91 (the first ride; the wall's steps shorten the period in turn, her dives closer together, each with a quiet spell of 1 s or more) */
  ride: { tell: 1.6, dive: 1, wake: 3.8 },
  ridePeriods: [9, 9, 8.2, 7.6] as const, rideOffsets: [3, 2, 4, 1] as const,
  /** 4-90 her line */
  line: { period: 6.4, tell: 1.6, dive: 0.9, wake: 1.4, offset: 0.5 },
  /** 4-93 the crosswind (the lean, the gust's push, its lane's height) */
  cross: { period: 10, tell: 1.6, dive: 1, wake: 3.8, offset: 3, lean: 0.25, force: 90, laneUp: 760 },
  /** 4-92 the twist: the second dive dives `twoAfter` s into the first's wake */
  twist: { period: 13, tell: 1.6, dive: 1, wake: 5.4, offset: 3, twoAfter: 2.0 },
  /** 4-94 her great dive */
  great: { tell: 2, dive: 1.2, wake: 5.8 },
} as const;

const ground = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number, thin = THIN): Floor => ({ x0, x1, y, style: 'moss_stone', thin });
const f = (x: number, floor: number) => ({ x, floor });

/** a ride (4-91's shape) from the ledge at `ledge` over the basin [b0, b1] to the ledge at `next`: the dive down the basin's middle from
 *  `fromUp` over the ledge, the wake from the basin's floor to WAKE_OVER over the next ledge */
function ride(b: readonly [number, number], ledge: number, next: number, period: number, offset: number, more: Partial<DiveRow> = {}): DiveRow {
  const basin = ledge + BASIN, lineX = b[0] + 180;
  return {
    from: { x: lineX, y: ledge - 1000 }, to: { x: lineX, y: basin - 40 }, width: 110, period, offset, tell: CLOCK.ride.tell, dive: CLOCK.ride.dive,
    wake: { x0: b[0] + 40, x1: b[0] + 240, top: next - WAKE_OVER, bottom: basin, time: CLOCK.ride.wake },
    ...more,
  };
}
/** a ride's basin, its vine back up the near wall, and the falls she dives down painted behind it (4-91's) */
const basinRows = (b: readonly [number, number], ledge: number): Pick<Beat, 'floors' | 'climbs' | 'cascades'> => ({
  floors: [ground(b[0], b[1], ledge + BASIN)],
  climbs: [{ x: b[0] + 24, top: ledge, bottom: ledge + BASIN }],
  cascades: [{ x0: b[0] + 60, x1: b[1], top: 0, floor: ledge + BASIN }],
});

/** the first ride's dive (the feather rides each wake; the tall fall painted behind) */
export const D1 = ride(X.b1, Y.low, Y.h1, CLOCK.ridePeriods[0], CLOCK.rideOffsets[0], { feather: true, fall: { x: X.b1[0] + 180, bottom: Y.low + BASIN + 40, w: 760 } });

function layout(s: Setting): DirectLayout {
  const easy = s === 'easy';
  const [w1, w2, w3] = X.wall;
  const flagY = [Y.low, Y.h1, Y.h1, Y.h3, Y.h4, Y.cross, Y.twist, Y.top];
  const flags = X.flags.map((x, i) => f(x, flagY[i]));
  const flagsIn = (x0: number, x1: number) => flags.filter((q) => q.x >= x0 && q.x < x1);
  const hearts = (q: Array<{ x: number; floor: number }>, normal = false) => (easy || normal ? q.map((h) => ({ x: h.x + 60, floor: h.floor })) : []);
  const walkAt = (x: number): number =>
    x < X.b1[0] ? Y.low : x < w1[0] ? Y.h1 : x < w2[0] ? Y.h2 : x < w3[0] ? Y.h3 : x < X.b6 ? Y.h4 : x < X.b7[0] ? Y.cross : x < X.b8[0] ? Y.twist : Y.top;
  const petals = (x0: number, x1: number) => X.petals.filter(([x]) => x >= x0 && x < x1).map(([x, n]) => ({ x, floor: walkAt(x), n, apart: 170 }));

  // 3: her line (4-90): long and shallow along H1, the small wake past its foot
  const D2: DiveRow = {
    from: { ...X.line.from }, to: { ...X.line.to }, width: X.line.w, period: CLOCK.line.period, offset: CLOCK.line.offset, tell: CLOCK.line.tell, dive: CLOCK.line.dive,
    wake: { x0: X.wake2[0], x1: X.wake2[1], top: Y.h1 - WAKE_OVER, bottom: Y.h1, time: CLOCK.line.wake },
  };
  // 4: the wall's three rides, her dives closer together
  const D3 = ride(w1, Y.h1, Y.h2, CLOCK.ridePeriods[1], CLOCK.rideOffsets[1]);
  const D4 = ride(w2, Y.h2, Y.h3, CLOCK.ridePeriods[2], CLOCK.rideOffsets[2]);
  const D5 = ride(w3, Y.h3, Y.h4, CLOCK.ridePeriods[3], CLOCK.rideOffsets[3]);

  // 6: the crosswind (4-93): its basin from b6 (its floor on under the far shelf), the column leaning with a gust blowing right
  const C = CLOCK.cross, b6 = X.b6, cBasin = Y.h4 + BASIN;
  const D6: DiveRow = {
    from: { x: b6 + 120, y: Y.h4 - 1000 }, to: { x: b6 + 120, y: cBasin - 40 }, width: 110, period: C.period, offset: C.offset, tell: C.tell, dive: C.dive, lean: C.lean,
    wake: { x0: b6 + 40, x1: b6 + 200, top: Y.cross - WAKE_OVER, bottom: cBasin, time: C.wake },
  };
  // (the gust on the dive's cycle as this setting lays it: its chime swings as she dives and it blows through her wake: 4-93's own sum.
  //  A gust lane is active from (period - active) on its own clock (zones.ts zoneState): that moment is set to the wake's start; a gust
  //  blows at most 3 s, levelCheck.ts)
  const d6 = easy ? diveEasy(D6) : D6, wakeStart = d6.offset + d6.tell + d6.dive;
  const gustOn = Math.min(3, d6.wake.time), gustOffset = (((d6.period - gustOn - wakeStart) % d6.period) + d6.period) % d6.period;

  // 7: the twist (4-92): the first dive down the column, the second from high on the right across its upper part, under the high ledge
  const T = CLOCK.twist, b7 = X.b7, tBasin = Y.cross + BASIN;
  const tWake = { x0: b7[0] + 40, x1: b7[0] + 220, top: Y.twist - WAKE_OVER, bottom: tBasin, time: T.wake };
  const D7a: DiveRow = { from: { x: b7[0] + 140, y: Y.cross - 1240 }, to: { x: b7[0] + 140, y: tBasin - 40 }, width: 110, period: T.period, offset: T.offset, tell: T.tell, dive: T.dive, wake: tWake };
  const twoDive = T.offset + T.tell + T.dive + T.twoAfter;
  const D7b: DiveRow = { from: { x: b7[0] + 750, y: Y.cross - 1260 }, to: { x: b7[0] + 50, y: Y.cross - 660 }, width: 120, period: T.period, offset: twoDive - T.tell, tell: T.tell, dive: T.dive, wake: { ...tWake } };

  // 8: her great dive (4-94), armed as he passes greatAt; above the mist from its basin's far wall
  const G = CLOCK.great, b8 = X.b8, gBasin = Y.twist + BASIN;
  const D8: DiveRow = {
    from: { x: b8[0] + 200, y: Y.twist - 1260 }, to: { x: b8[0] + 200, y: gBasin - 40 }, width: 160, period: 0, offset: 0, tell: G.tell, dive: G.dive,
    wake: { x0: b8[0] + 40, x1: b8[0] + 320, top: Y.top - GREAT_OVER, bottom: gBasin, time: G.wake },
    once: { at: X.greatAt, above: Y.top + 1, spire: { x: b8[0] + 1300, y: Y.twist - 1240 } },
    fall: { x: b8[0] + 200, bottom: gBasin + 40, w: 760 },
  };

  const r1 = basinRows(X.b1, Y.low), rw = X.wall.map((w, i) => basinRows(w, [Y.h1, Y.h2, Y.h3][i])), r7 = basinRows(b7, Y.cross), r8 = basinRows(b8, Y.twist);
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
        floors: [ground(X.b1[0] - 700, X.b1[0], Y.low), ...r1.floors!],
        climbs: r1.climbs, cascades: r1.cascades,
        dives: [D1],
        says: [{ x: X.rideSay, text: LINES_46.ride, teach: true, band: [Y.low - 50, Y.low + 50] }],
        petals: petals(X.b1[0] - 700, X.b1[1]),
      },
      {
        name: '3 her line', x0: X.b1[1], x1: w1[0],
        floors: [
          ground(X.b1[1], w1[0], Y.h1),
          // (the rock lip in her lane: its underside just over his head, so tucked under it her wings brush the rock, never him: dive.ts underLip)
          shelf(X.lip[0], X.lip[1], Y.h1 - X.lipUp, X.lipThin),
          // (the pocket's shelf, over H1's end: off D3's wake top, a drift left)
          shelf(X.pocketShelf[0], X.pocketShelf[1], Y.pocket),
        ],
        dives: [D2],
        says: [{ x: X.lineSay, text: LINES_46.line, teach: true, band: [Y.h1 - 50, Y.h1 + 50] }],
        finds: [{ id: 'w4_pocket', x: X.pocket, floor: Y.pocket }],
        petals: petals(X.b1[1], w1[0]),
        flags: flagsIn(X.b1[1], w1[0]), hearts: hearts(flagsIn(X.b1[1], w1[0])),
      },
      {
        name: '4 the wall', x0: w1[0], x1: X.h4,
        floors: [ground(w1[1], w2[0], Y.h2), ground(w2[1], w3[0], Y.h3), ...rw.flatMap((r) => r.floors!)],
        climbs: rw.flatMap((r) => r.climbs!), cascades: rw.flatMap((r) => r.cascades!),
        dives: [D3, D4, D5],
        flags: flagsIn(w1[0], X.h4), hearts: hearts(flagsIn(w1[0], X.h4)),
      },
      {
        name: '5 the rest', x0: X.h4, x1: X.b6,
        floors: [ground(X.h4, X.b6, Y.h4), shelf(X.roof[0], X.roof[1], Y.h4 - X.roofUp)],
        cascades: [{ x0: X.caveFall[0], x1: X.caveFall[1], top: 0, floor: Y.h4 }],
        panels: [{ id: PANEL_46, x: X.panel, floor: Y.h4 }],
        petals: petals(X.h4, X.b6),
        flags: flagsIn(X.h4, X.b6), hearts: hearts(flagsIn(X.h4, X.b6), true),
      },
      {
        name: '6 crosswind', x0: X.b6, x1: X.crossShelf[1],
        floors: [ground(b6, X.crossShelf[1], cBasin), shelf(X.crossShelf[0], X.crossShelf[1], Y.cross)],
        climbs: [{ x: b6 + 24, top: Y.h4, bottom: cBasin }],
        cascades: [{ x0: b6 + 40, x1: b6 + 220, top: 0, floor: cBasin }],
        dives: [D6],
        gusts: [{ x0: b6 - 50, x1: b6 + 500, floor: cBasin, up: C.laneUp, dir: 1, chimes: [b6 + 320], force: C.force, period: d6.period, warn: 1.4, active: gustOn, offset: gustOffset }],
        petals: petals(X.crossShelf[0], X.crossShelf[1]),
      },
      {
        name: '7 let go early', x0: X.crossShelf[1], x1: b7[1],
        floors: [ground(X.crossShelf[1], b7[0], Y.cross), ...r7.floors!],
        climbs: r7.climbs, cascades: r7.cascades,
        dives: [D7a, D7b],
        says: [{ x: X.dropSay, text: LINES_46.drop, teach: true, band: [Y.cross - 50, Y.cross + 50] }],
        petals: petals(X.crossShelf[1], b7[1]),
        flags: flagsIn(X.crossShelf[1], b7[1]), hearts: hearts(flagsIn(X.crossShelf[1], b7[1])),
      },
      {
        name: '8 her great dive', x0: b7[1], x1: X.width,
        floors: [ground(b7[1], b8[0], Y.twist), ...r8.floors!, ground(b8[1], X.width, Y.top)],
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
