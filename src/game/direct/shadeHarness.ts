/**
 * THE SHADE on one toy row (ENG-43A P3 and P4; 4-3 Not in a Hurry: "growing A's frond shades B's bud, so B first, then A; the low road is
 * always there, so nobody is ever stuck"; patience.ts shades, puzzleCheck.ts patienceLocks): `window.__play('4-31')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the bud'        a bud (B) on the low floor lifts him to a high shelf of petals, a face no jump climbs
 *   B 'the frond'      at the gap's edge a curled frond (A): standing on it, it unrolls a bridge over the gap. Grown, it spreads over the
 *                      bud, which then stays shut: B first (the petals), then A. A first, and the petals are lost, never the way on
 *   C 'the low road'   over the bridge to the shrine
 *
 * Read by shadeRow.test.ts (the real engine, both settings; the level check, its soft lock planted).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SHADE_TOY = '4-31';
export const SHADE_ROW = {
  width: 2900, height: 1300, spawn: 160, exit: 2650,
  low: 900, high: 660,
  /** the bud's pad, and the shelf it lifts him to */
  pad0: 520, pad1: 640, shelf1: 1000,
  /** the frond's stand at the gap's edge, the gap, the far floor */
  edge: 1300, stand: 120, gap: 600,
  /** the petals on the shelf */
  petals: 3,
} as const;

export function shadeToyLayout(setting: Setting): DirectLayout {
  const T = SHADE_ROW;
  const easy = setting === 'easy';
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.low },
    beats: [
      {
        name: 'A the bud', x0: 0, x1: T.shelf1,
        floors: [{ x0: 0, x1: T.edge, y: T.low, style: 'moss_stone' }, { x0: T.pad1, x1: T.shelf1, y: T.high, style: 'branch', thin: 24 }],
        patience: [{ id: 'B', kind: 'bud', x0: T.pad0, x1: T.pad1, floor: T.low, fill: easy ? 1.5 : 2.5, rise: T.low - T.high }],
        petals: [{ x: T.pad1 + 70, floor: T.high, n: T.petals, apart: 90 }],
      },
      {
        name: 'B the frond', x0: T.shelf1, x1: T.edge,
        patience: [{ id: 'A', kind: 'frond', x0: T.edge - T.stand, x1: T.edge, floor: T.low, fill: easy ? 2 : 3, span: T.gap, shades: ['B'] }],
      },
      {
        name: 'C the low road', x0: T.edge, x1: T.width,
        floors: [{ x0: T.edge + T.gap, x1: T.width, y: T.low, style: 'moss_stone' }],
        flags: [{ x: T.edge + T.gap + 200, floor: T.low }],
      },
    ],
  };
}
