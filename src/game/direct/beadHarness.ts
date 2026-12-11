/**
 * THE BEAD HALL, 3-8's glow-bead on one toy row (ENG-38A half A; puzzleKit.ts ITEM.bead, puzzlePlay.ts, direct/lay.ts Beat.beads):
 * `window.__play('3-83')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. All of
 * it in the dark; one bead room from the drip to the far floor:
 *
 *   A 'the drip'     a glowworm thread drips the bead onto flat moss; he picks it up and carries it (dim: it lights nothing)
 *   B 'the stair'    two light-only ledges up to a shelf: set down at the foot, its light shows both; tossed up onto the top ledge, it
 *                    keeps both lit while he climbs to it; tossed again onto the shelf
 *   C 'the pit'      a real pit, 640 px (wider than any jump on Easy: the bead is the only way over), two light-only ledges in it:
 *                    thrown forward onto the first, it shows it; he jumps to it, picks it up, throws it on to the second, and from there
 *                    on to the far floor, following each time. A throw from too far back falls in the pit and rolls back to his feet
 *
 * Read by beadHall.test.ts (the real engine, both settings) and tools/inspect/beadBots.ts (castBots' bots on it).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const BEAD_TOY = '3-83';
/** where everything stands (x, and the floors' y): the tests, the bots and the stills read them here */
export const BEAD_ROW = {
  low: 700, shelf: 490, width: 3900, spawn: 140, drip: 420, exit: 3700,
  /** the stair's foot (the floor ends at the shelf's face), its two ledges (middle x, top y), the shelf */
  ledges: [{ x: 1250, y: 630, w: 120 }, { x: 1380, y: 560, w: 120 }] as const,
  shelf0: 1440,
  /** the pit: from the shelf's lip to the far floor, and the two ledges in it (140 px gaps: a single jump) */
  pit: [2600, 3240] as const,
  mid: { x: 2800, y: 490, w: 120 },
  mid2: { x: 3040, y: 490, w: 120 },
} as const;

export function beadToyLayout(_setting: Setting): DirectLayout {
  const T = BEAD_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.shelf },
    beats: [
      {
        name: 'A the drip', x0: 0, x1: 1000,
        floors: [{ x0: 0, x1: T.shelf0, y: T.low }],
        dark: [{ x0: 0, x1: 1000, floor: T.low }],
        beads: [{ drip: { x: T.drip, floor: T.low }, x0: 200, x1: T.width - 100, up: 420, down: 400, ledges: [...T.ledges, T.mid, T.mid2] }],
      },
      {
        name: 'B the stair', x0: 1000, x1: 2000,
        floors: [{ x0: T.shelf0, x1: T.pit[0], y: T.shelf }],
        dark: [{ x0: 1000, x1: 2000, floor: T.low }],
        flags: [{ x: 1700, floor: T.shelf }],
      },
      {
        name: 'C the pit', x0: 2000, x1: T.width,
        floors: [{ x0: T.pit[1], x1: T.width, y: T.shelf }],
        dark: [{ x0: 2000, x1: T.width, floor: T.shelf }],
      },
    ],
  };
}
