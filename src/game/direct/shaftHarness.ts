/**
 * THE SHAFT HALL, 3-8's cradle, shaft and eye pairs on one toy row (ENG-38B half B; puzzleKit.ts 'cradle', puzzlePlay.ts latch,
 * direct/lay.ts Beat.beads cradles, eyes.ts lit leave): `window.__play('3-82')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. All of it in the dark; one bead room from the drip to the far shelf:
 *
 *   A 'the drip'     a glowworm thread drips the bead onto flat moss; he picks it up (carried, dim: it lights nothing)
 *   B 'the cradle'   taught on flat moss: a cradle and the root gate past it. Set (or thrown) into the cradle, the bead latches it, the
 *                    gate lifts and the bead rolls home to his feet
 *   C 'the shaft'    light-only ledges climbing a dark shaft, SHAFT_ROW.rise px apart, left four then right four: tossed up, the bead
 *                    lands on the next ledge and lights it; he climbs to it, picks it up, tosses again; eight times, then onto the
 *                    shelf. The Prowler's eye pairs watch from the shaft's dark sides and leave as the bead lights the span under them
 *   D 'the top'      THE TWIST, 3-8 beat 6's shape (DIRECT-38's level38.ts, 4b3d0d0ac): a 400 px deadly pit (past his double jump),
 *                    one light-only ledge in it, the second cradle on an 80 px rock island, the far floor 95 px past the island and the
 *                    gate on it: thrown in from the near lip before he crosses, the gate lifts and the bead rolls home to him; then over
 *                    on the bead's light (the ledge, the island), and out
 *
 * Read by shaftHall.test.ts (the real engine, both settings) and tools/inspect/beadBots.ts --toy 3-82 (castBots' bots on it).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SHAFT_TOY = '3-82';
const LOW = 1800, RISE = 140, STEP = 150, BASE = 1800, W = 140;
/** the shaft's ledges (middle x): left four from the foot, then right four, each RISE over the last and STEP across; W wide */
const COLS = [BASE, BASE - STEP, BASE - 2 * STEP, BASE - 3 * STEP, BASE - 2 * STEP, BASE - STEP, BASE, BASE + STEP] as const;
/** where everything stands: the tests, the bots and the stills read them here */
export const SHAFT_ROW = {
  low: LOW, rise: RISE, width: 3000, spawn: 120, drip: 300,
  /** the first cradle and its gate on the low floor */
  cradle: 760, gate: 1000,
  /** the shaft's ledges; the shelf over the last one, from `shelf0` (its rock is the shaft's right wall, down to the low floor) */
  ledges: COLS.map((x, k) => ({ x, y: LOW - RISE * (k + 1), w: W })),
  shelf: LOW - RISE * 9, shelf0: BASE + STEP + W / 2 + 20,
  /** the twist: the pit across the shelf (its near and far lips), the light-only ledge in it, the cradle on its far lip, the gate, the way out */
  //  (every place measured from the near lip as 3-8 lays it: the ledge +90..+190, the island +225..+305 with the cradle at +265, the far
  //  floor from +400, the gate at +490; a throw in from 0-40 px back drops through the mouth)
  pit: [2200, 2600] as const, pitLedge: { x: 2340, y: LOW - RISE * 9, w: 100 }, island: [2425, 2505] as const,
  topCradle: 2465, topGate: 2690, exit: 2900,
  /** the eye pairs: on the shaft's dark left side, low and high (each leaves as the bead lights the span under it) */
  eyes: [{ x: 1250, y: LOW - 300 }, { x: 1250, y: LOW - 800 }],
} as const;

export function shaftToyLayout(_setting: Setting): DirectLayout {
  const T = SHAFT_ROW;
  const top = T.shelf - 200;
  return {
    width: T.width, height: 2000, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.shelf },
    beats: [
      {
        name: 'A the drip', x0: 0, x1: 600,
        floors: [{ x0: 0, x1: T.shelf0, y: T.low }],
        dark: [{ x0: 0, x1: 600, floor: T.low }],
        beads: [{
          drip: { x: T.drip, floor: T.low }, x0: 60, x1: T.width - 60, up: T.low - top, down: 200, ledges: [...T.ledges, T.pitLedge],
          cradles: [{ x: T.cradle, floor: T.low, gate: { x: T.gate } }, { x: T.topCradle, floor: T.shelf, gate: { x: T.topGate } }],
        }],
      },
      { name: 'B the cradle', x0: 600, x1: 1150, dark: [{ x0: 600, x1: 1150, floor: T.low }], flags: [{ x: 1100, floor: T.low }] },
      {
        name: 'C the shaft', x0: 1150, x1: T.shelf0,
        // (a dark row is 320 px over its floor line and 260 under it: stacked up the shaft every 580 px, so the climb is dark to its top)
        dark: [0, 1, 2].map((k) => ({ x0: 1150, x1: T.shelf0, floor: T.low - 580 * k })),
        eyes: T.eyes.map((e) => ({ x: e.x, y: e.y, lit: 100 })),
        backdrops: [{ kind: 'shaft', x: (T.ledges[3].x + T.ledges[7].x) / 2, floor: T.low }],
      },
      {
        name: 'D the top', x0: T.shelf0, x1: T.width,
        floors: [{ x0: T.shelf0, x1: T.pit[0], y: T.shelf }, { x0: T.island[0], x1: T.island[1], y: T.shelf }, { x0: T.pit[1], x1: T.width, y: T.shelf }],
        dark: [{ x0: T.shelf0, x1: T.width, floor: T.shelf }],
        flags: [{ x: T.shelf0 + 120, floor: T.shelf }],
      },
    ],
  };
}
