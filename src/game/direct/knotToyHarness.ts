/**
 * DOT'S KNOT THAT FREES A VINE, AND A BOULDER OVER A FLOOR, on one toy row (ENG-47DRAW; the lead's brief 12-19: the old 4-9 was the last
 * stage laying either and the new 4-9, a spire, lays neither; the pieces are kept, so the runtime tests that found them on a World 4 stage,
 * w4Runtime.test.ts and dotOutKnot.test.ts, play them here when no shipped stage has one): `window.__play('4-39')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look). No row lays
 * a knot or a push boulder (lay.ts has neither), so they are the toy's own (threadFixtureStage.ts ToyW4, withToyW4):
 *
 *   A 'the shelf'   a thin shelf over the floor with a boulder on it that he can push along the shelf; under it the floor runs on, and
 *                   walking along the floor under the boulder never moves it (the wall check's bottom: physics.ts blockBeside)
 *   B 'the knot'    a vine down from the shelf's left end, tied up out of reach under Dot's knot (w4Play.ts tiedBottom); stand still on
 *                   the floor under it and she flies up and picks it, and the vine drops to the floor (as 4-9's old knots, w4Stage49.ts
 *                   knotVine: the knot 18 px under the vine's top, his spot 44 px either side of it)
 */
import type { Platform, Vine } from '../types.ts';
import type { DotKnot } from '../w4Kit.ts';
import type { DirectLayout, Setting, ToyW4 } from './lay.ts';

export const KNOT_TOY = '4-39';
export const KNOT_ROW = {
  width: 2600, height: 1300, spawn: 160, exit: 2350, floor: 900,
  /** A: the shelf (its ends and top), the boulder's start, and its size (4-3's painted boulder, w4Play.ts) */
  shelf: { x0: 1200, x1: 1700, y: 600 },
  boulder: { x: 1400, w: 96, h: 88 },
  /** B: the knot's vine (its x, a little left of the shelf's end), and the knot under its top */
  knot: { x: 1170, under: 18, reach: 44 },
} as const;

export function knotToyLayout(_setting: Setting): DirectLayout {
  const T = KNOT_ROW, S = T.shelf;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A the shelf, B the knot', x0: 0, x1: T.width,
        floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }, { x0: S.x0, x1: S.x1, y: S.y, style: 'moss_stone', thin: 40 }],
      },
    ],
  };
}

/** the toy's own World 4 pieces: the boulder (platform `firstId`), the knot's vine (the next vine id) and the knot */
export function knotToyW4(_platforms: readonly Platform[], firstId: number, _firstCid: number, firstVid: number): ToyW4 {
  const T = KNOT_ROW, S = T.shelf, B = T.boulder, K = T.knot;
  const boulder = { id: firstId, x: B.x, y: S.y - B.h, width: B.w, height: B.h, type: 'solid', style: 'moss_stone', art: 'boulder', push: { min: S.x0 + 20, max: S.x1 - B.w - 20 } } as Platform;
  const vine: Vine = { id: firstVid, x: K.x, topY: S.y - 2, bottomY: T.floor - 6, swaySpeed: 0.9, swayPhase: 0, vineType: 'tree_climb', rope: true };
  const knot: DotKnot = { x: K.x, y: S.y + K.under, x0: K.x - K.reach, x1: K.x + K.reach, ground: T.floor, releases: { kind: 'vine', id: vine.id } };
  return { platforms: [boulder], vines: [vine], knots: [knot] };
}
