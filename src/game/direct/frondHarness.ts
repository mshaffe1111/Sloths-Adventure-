/**
 * THE FROND on one toy row (ENG-43A job 2: the frond's runtime test, w4Runtime.test.ts, played 4-1, whose new direct level has no frond;
 * patience.ts 'frond', w4Play.ts): `window.__play('4-34')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the stand'      a floor to the gap's edge; a curled frond at its edge (its stand the last FROND_ROW.stand px of the floor)
 *   B 'the gap'        too wide for any jump: standing still on the stand unrolls the frond into a bridge across it (no row lays a frond
 *                      on this base, so the spot and its bridge are the toy's own: lay.ts DirectLevel.patience)
 *   C 'the far floor'  over the bridge to the shrine
 */
import type { PatienceSpot } from '../patience.ts';
import type { Platform } from '../types.ts';
import type { DirectLayout, Setting, ToyPatience } from './lay.ts';

export const FROND_TOY = '4-34';
export const FROND_ROW = {
  width: 2600, height: 1300, spawn: 160, exit: 2350, floor: 900,
  /** the gap's near edge, the gap, the frond's stand (px back from the edge) and how long it takes to unroll (s) */
  edge: 1000, gap: 600, stand: 120, fill: 4,
} as const;

export function frondToyLayout(_setting: Setting): DirectLayout {
  const T = FROND_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the stand', x0: 0, x1: T.edge, floors: [{ x0: 0, x1: T.edge, y: T.floor, style: 'moss_stone' }] },
      { name: 'B the gap', x0: T.edge, x1: T.edge + T.gap },
      { name: 'C the far floor', x0: T.edge + T.gap, x1: T.width, floors: [{ x0: T.edge + T.gap, x1: T.width, y: T.floor, style: 'moss_stone' }] },
    ],
  };
}

/** the frond: its bridge across the gap (solid in the stage data, held away by the engine until it unrolls, w4Play.ts) and its spot */
export function frondToyPatience(_platforms: readonly Platform[], firstId: number): ToyPatience {
  const T = FROND_ROW;
  const bridge = { id: firstId, x: T.edge, y: T.floor, width: T.gap, height: 24, type: 'solid', style: 'branch', art: 'frond' } as Platform;
  const spot: PatienceSpot = { kind: 'frond', x0: T.edge - T.stand, x1: T.edge, y: T.floor, fill: T.fill, platformId: bridge.id, dir: 1 };
  return { platforms: [bridge], spots: [spot] };
}
