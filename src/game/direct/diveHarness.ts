/**
 * THE DIVE PASS on five toy rows (ENG-46A; 4-6 Mid-Dive in World 4's mix; pieces/divePiece.ts, dive.ts, direct/lay.ts Beat.dives):
 * `window.__play('4-90')` .. `('4-94')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its ids. On World 4's own config (4-1's look), at the toy's place in the game (mini 9: the leaf is his and a stage may need it).
 * Words in these toys are placeholders (`// toy words`): 4-6's own lines come from the lead with the level, and no level copies them.
 *
 *   4-90 THE LINE      a flat floor; her line comes down long and shallow onto it, so its lane runs a long way along his path: the mist
 *                      parts along it, she dives, she pulls up. In her lane he is hit; a step out of it, or tucked under the rock lip in
 *                      it, he is not. A walker meets her on every cycle: he waits a tell out, steps out of it, or tucks
 *   4-91 THE WAKE      a far dive that cannot reach his ledge; a feather rides each wake up while he watches; then the first ride: jump
 *                      into the wake as it blows, hold the leaf, and it lifts him to the high ledge. A miss: the soft basin and a vine back up
 *   4-92 LET GO EARLY  two dives: her first wake would carry him up through her second line, so as that line is told he lets go of the
 *                      leaf and drops back into the basin; her second dive's own wake then carries him up to the high ledge
 *   4-93 CROSSWIND     the chimes swing, a gust blows across the column and it leans with the wind: jump in from the upwind side and
 *                      ride the lean up to the far high ledge
 *   4-94 HER GREAT DIVE a screen of spray, the longest wake: he lands above the mist; she pulls up to her spire and is gone for good
 *
 * Read by diveRow.test.ts (the real engine, both settings) and tools/inspect/diveBots.ts.
 */
import { diveEasy, type DirectLayout, type Setting } from './lay.ts';
import type { DiveRow } from '../dive.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const DIVE_LINE_TOY = '4-90';
export const DIVE_WAKE_TOY = '4-91';
export const DIVE_LETGO_TOY = '4-92';
export const DIVE_CROSS_TOY = '4-93';
export const DIVE_GREAT_TOY = '4-94';

/** 4-90: the floor, her line (from, to) and its width, the rock lip in her lane (x0..x1, its top over the floor and depth), the wake at her
 *  line's foot; the spots the tests stand him on: in her lane, out of it, under the lip */
export const LINE_ROW = {
  width: 3300, floor: 800, spawn: 160, flag: 2800, exit: 3000,
  fromX: 1300, fromY: 450, toX: 2300, toY: 770, lineW: 160,
  lip0: 2050, lip1: 2170, lipUp: 126, lipThin: 30,
  wake0: 2420, wake1: 2520, wakeTop: 680,
  inLane: 2250, outLane: 1700, underLip: 2110,
  /** (a short cycle: whoever walks her lane meets her told line, or her dive) */
  period: 6.4, tell: 1.6, dive: 0.9, wakeT: 1.4, offset: 0.5,
} as const;

/** 4-91: the low path, the basin under her falls (with its vine), the high ledge; her line and the wake over the basin */
export const WAKE_ROW = {
  width: 3400, spawn: 160, exit: 3000, flag: 2000,
  low: 900, high: 500, basin: 1000,
  basin0: 1500, basin1: 1780, vineIn: 24,
  lineX: 1680, lineTop: 40, lineW: 110,
  wake0: 1540, wake1: 1740, wakeTop: 380,
  period: 9, tell: 1.6, dive: 1, wakeT: 3.8, offset: 3,
} as const;

/** 4-92: the low path, the basin, the high ledge right of the column; the first dive down the column, the second across its upper part */
export const LETGO_ROW = {
  width: 3400, spawn: 160, exit: 3000, flag: 2200,
  low: 1300, high: 450, basin: 1400,
  basin0: 1400, basin1: 1660, vineIn: 24,
  lineX: 1540, lineTop: 60, lineW: 110,
  wake0: 1440, wake1: 1620, wakeTop: 330,
  /** the second dive: from high on the right, down across the column's upper part (under the high ledge), where a rider who holds on is
   *  carried; it dives `twoAfter` s into the first's wake, and its own wake (the same column) carries him up after it */
  two: { from: { x: 2150, y: 40 }, to: { x: 1450, y: 640 }, w: 120 },
  twoAfter: 2.0,
  period: 13, tell: 1.6, dive: 1, wakeT: 5.4, offset: 3,
} as const;

/** 4-93: as the wake toy, with a gust blowing right across the column and the high ledge further right; its chime in the basin */
export const CROSS_ROW = {
  width: 2800, spawn: 160, exit: 2450, flag: 2300,
  low: 900, high: 520, basin: 1000,
  basin0: 1500, basin1: 1720, vineIn: 24, high0: 1800, high1: 2600, highThin: 40, ground: 1000,
  lineX: 1620, lineTop: 40, lineW: 110,
  wake0: 1540, wake1: 1700, wakeTop: 400,
  /** the lean (px per px of height at a full gust) and the gust's push (px/s): the column drifts slower than he does, so he goes in upwind */
  lean: 0.25, force: 90, chime: 1820, lane0: 1450, lane1: 2000, laneUp: 760,
  period: 10, tell: 1.6, dive: 1, wakeT: 3.8, offset: 3,
} as const;

/** 4-94: the low path, a deep basin under the tallest falls, the high ledge above the mist; her great dive armed as he passes `at` */
export const GREAT_ROW = {
  width: 3600, spawn: 160, exit: 3200, flag: 900,
  low: 1300, high: 460, basin: 1400,
  basin0: 1400, basin1: 1760, vineIn: 24,
  at: 1150, lineX: 1600, lineTop: 40, lineW: 160,
  wake0: 1440, wake1: 1720, wakeTop: 320,
  spire: { x: 2700, y: 60 },
  tell: 2, dive: 1.2, wakeT: 5.8,
} as const;

const cycle = (T: { period: number; tell: number; dive: number; wakeT: number; offset: number }) => ({ period: T.period, offset: T.offset, tell: T.tell, dive: T.dive });

export function lineToyLayout(_setting: Setting): DirectLayout {
  const T = LINE_ROW;
  const dive: DiveRow = {
    from: { x: T.fromX, y: T.fromY }, to: { x: T.toX, y: T.toY }, width: T.lineW, ...cycle(T),
    wake: { x0: T.wake0, x1: T.wake1, top: T.wakeTop, bottom: T.floor, time: T.wakeT },
    say: { x: 1100, text: 'She\'s going!' }, // toy words
  };
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [{
      name: 'A her line', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }, { x0: T.lip0, x1: T.lip1, y: T.floor - T.lipUp, thin: T.lipThin, style: 'moss_stone' }],
      dives: [dive],
      flags: [{ x: T.flag, floor: T.floor }],
    }],
  };
}

export function wakeToyLayout(_setting: Setting): DirectLayout {
  const T = WAKE_ROW;
  const dive: DiveRow = {
    from: { x: T.lineX, y: T.lineTop }, to: { x: T.lineX, y: T.basin - 40 }, width: T.lineW, ...cycle(T), feather: true,
    wake: { x0: T.wake0, x1: T.wake1, top: T.wakeTop, bottom: T.basin, time: T.wakeT },
    fall: { x: T.lineX, bottom: T.basin + 40 },
  };
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the low path', x0: 0, x1: T.basin0, floors: [{ x0: 0, x1: T.basin0, y: T.low, style: 'moss_stone' }], says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }] },
      {
        name: 'B her falls', x0: T.basin0, x1: T.basin1,
        floors: [{ x0: T.basin0, x1: T.basin1, y: T.basin, style: 'moss_stone' }],
        climbs: [{ x: T.basin0 + T.vineIn, top: T.low, bottom: T.basin }],
        cascades: [{ x0: T.basin0 + 60, x1: T.basin1, top: 0, floor: T.basin }],
        dives: [dive],
      },
      { name: 'C the high ledge', x0: T.basin1, x1: T.width, floors: [{ x0: T.basin1, x1: T.width, y: T.high, style: 'moss_stone' }], flags: [{ x: T.flag, floor: T.high }] },
    ],
  };
}

export function letGoToyLayout(_setting: Setting): DirectLayout {
  const T = LETGO_ROW;
  const wake = { x0: T.wake0, x1: T.wake1, top: T.wakeTop, bottom: T.basin, time: T.wakeT };
  const one: DiveRow = { from: { x: T.lineX, y: T.lineTop }, to: { x: T.lineX, y: T.basin - 40 }, width: T.lineW, ...cycle(T), wake };
  // (the second dive, on the same cycle, its dive starting `twoAfter` s into the first's wake; its own wake up the same column after it)
  const twoDive = T.offset + T.tell + T.dive + T.twoAfter;
  const two: DiveRow = { from: T.two.from, to: T.two.to, width: T.two.w, period: T.period, offset: twoDive - T.tell, tell: T.tell, dive: T.dive, wake: { ...wake } };
  return {
    width: T.width, height: 1700, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the low path', x0: 0, x1: T.basin0, floors: [{ x0: 0, x1: T.basin0, y: T.low, style: 'moss_stone' }], says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }] },
      {
        name: 'B two dives', x0: T.basin0, x1: T.basin1,
        floors: [{ x0: T.basin0, x1: T.basin1, y: T.basin, style: 'moss_stone' }],
        climbs: [{ x: T.basin0 + T.vineIn, top: T.low, bottom: T.basin }],
        cascades: [{ x0: T.basin0 + 20, x1: T.basin1, top: 0, floor: T.basin }],
        dives: [one, two],
      },
      { name: 'C the high ledge', x0: T.basin1, x1: T.width, floors: [{ x0: T.basin1, x1: T.width, y: T.high, style: 'moss_stone' }], flags: [{ x: T.flag, floor: T.high }] },
    ],
  };
}

export function crossToyLayout(setting: Setting): DirectLayout {
  const T = CROSS_ROW;
  const dive: DiveRow = {
    from: { x: T.lineX, y: T.lineTop }, to: { x: T.lineX, y: T.basin - 40 }, width: T.lineW, ...cycle(T), lean: T.lean,
    wake: { x0: T.wake0, x1: T.wake1, top: T.wakeTop, bottom: T.basin, time: T.wakeT },
  };
  // (the gust on the dive's cycle as this setting lays it: its chime swings as she dives, and it blows right through her wake. A gust
  //  lane is active from (period - active) on its own clock, zones.ts zoneState: that moment is set to the wake's start)
  const d = setting === 'easy' ? diveEasy(dive) : dive, wakeAt = d.offset + d.tell + d.dive;
  // (a gust blows at most 3 s, levelCheck.ts: it covers the rise, the wake's first part)
  const gustOn = Math.min(3, d.wake.time), gustOffset = (((d.period - gustOn - wakeAt) % d.period) + d.period) % d.period;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the low path', x0: 0, x1: T.basin0, floors: [{ x0: 0, x1: T.basin0, y: T.low, style: 'moss_stone' }], says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }] },
      {
        name: 'B the crosswind', x0: T.basin0, x1: T.high0,
        floors: [{ x0: T.basin0, x1: T.width, y: T.basin, style: 'moss_stone' }],
        climbs: [{ x: T.basin0 + T.vineIn, top: T.low, bottom: T.basin }],
        cascades: [{ x0: T.basin0 + 40, x1: T.basin1, top: 0, floor: T.basin }],
        dives: [dive],
        gusts: [{ x0: T.lane0, x1: T.lane1, floor: T.basin, up: T.laneUp, dir: 1, chimes: [T.chime], force: T.force, period: d.period, warn: 1.4, active: gustOn, offset: gustOffset }],
      },
      { name: 'C the far high shelf', x0: T.high0, x1: T.width, floors: [{ x0: T.high0, x1: T.high1, y: T.high, thin: T.highThin, style: 'moss_stone' }], flags: [{ x: T.flag, floor: T.high }] },
    ],
  };
}

export function greatToyLayout(_setting: Setting): DirectLayout {
  const T = GREAT_ROW;
  const dive: DiveRow = {
    from: { x: T.lineX, y: T.lineTop }, to: { x: T.lineX, y: T.basin - 40 }, width: T.lineW, period: 0, offset: 0, tell: T.tell, dive: T.dive,
    wake: { x0: T.wake0, x1: T.wake1, top: T.wakeTop, bottom: T.basin, time: T.wakeT },
    once: { at: T.at, above: T.high + 1, spire: T.spire },
    fall: { x: T.lineX, bottom: T.basin + 40, w: 760 },
    say: { x: T.at, text: 'Here she comes, the big one!' }, // toy words
  };
  return {
    width: T.width, height: 1700, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the low path', x0: 0, x1: T.basin0, floors: [{ x0: 0, x1: T.basin0, y: T.low, style: 'moss_stone' }], says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }], flags: [{ x: T.flag, floor: T.low }] },
      {
        name: 'B her great dive', x0: T.basin0, x1: T.basin1,
        floors: [{ x0: T.basin0, x1: T.basin1, y: T.basin, style: 'moss_stone' }],
        climbs: [{ x: T.basin0 + T.vineIn, top: T.low, bottom: T.basin }],
        cascades: [{ x0: T.basin0 + 40, x1: T.basin1, top: 0, floor: T.basin }],
        dives: [dive],
      },
      { name: 'C above the mist', x0: T.basin1, x1: T.width, floors: [{ x0: T.basin1, x1: T.width, y: T.high, style: 'moss_stone' }] },
    ],
  };
}

/** the five toys by id, with their layouts (the tests, the bots, the stills) */
export const DIVE_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [
  [DIVE_LINE_TOY, lineToyLayout], [DIVE_WAKE_TOY, wakeToyLayout], [DIVE_LETGO_TOY, letGoToyLayout], [DIVE_CROSS_TOY, crossToyLayout], [DIVE_GREAT_TOY, greatToyLayout],
];
