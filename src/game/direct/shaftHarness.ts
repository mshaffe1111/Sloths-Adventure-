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
 *   D 'the top'      THE TWIST (3-8 beat 6's shape): a 240 px deadly pit across the shelf, the second cradle on its far lip and its gate
 *                    past it: thrown in from the near lip before he crosses (a light-only ledge in the pit is the way over), the gate
 *                    lifts and the bead rolls home to him; then over the pit on the bead's light, and out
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
  //  (the cradle sits on the far lip, its pot over the edge; a throw in from the near lip lands 230-280 px out, so the spot is 8-54 px back
  //  from the lip; the light-only ledge is near the near lip, so a bead sent on from it (a forward throw, ~263 px) flies past the cradle)
  pit: [2260, 2480] as const, pitLedge: { x: 2310, y: LOW - RISE * 9, w: 80 },
  topCradle: 2495, topGate: 2760, exit: 2900,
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
        floors: [{ x0: T.shelf0, x1: T.pit[0], y: T.shelf }, { x0: T.pit[1], x1: T.width, y: T.shelf }],
        dark: [{ x0: T.shelf0, x1: T.width, floor: T.shelf }],
        flags: [{ x: T.shelf0 + 120, floor: T.shelf }],
      },
    ],
  };
}
