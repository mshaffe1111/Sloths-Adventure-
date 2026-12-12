/**
 * THE CLAW PITCH, 4-1's climb pieces on one toy row (ENG-41A P3 and P5; direct/lay.ts Beat.rocks, Beat.claw, Beat.tug, and the pieces a
 * hand-made level already lays: roots, catch floors, a crumbling shelf): `window.__play('4-82')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's):
 *
 *   A 'the face'          a vine up from the low floor to the first ledge
 *   B 'the loose rock'    on the ledge, the first loose rock (its shadow, then the rock, rockfall.ts) with an OVERHANG a step past it (a
 *                         shelf over the floor he stands under to wait, never under a rock's column)
 *   C 'the creep'         a root under the cut ledge's lip over a pit: the one creep (rope.ts ROOT_SPEED)
 *   D 'the hop gaps'      two hop gaps, a catch floor 100 px down in each (a miss costs a hop, never a life)
 *   E 'the crumble'       a crumbling shelf over a gap, a catch floor under it; whole again when he respawns (engine.ts crumbledWhole)
 *
 * Read by clawPitch.test.ts (the real engine, both settings) and tools/inspect/panelBots.ts --toy 4-82 (castBots' bots on it).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const CLAW_TOY = '4-82';
/** where everything stands (x, and the floors' y): the tests, the bots and the stills read them here */
export const CLAW_ROW = {
  low: 900, ledge: 700, width: 4400, height: 1100, spawn: 160, exit: 4150,
  /** the face's vine (24 px before the ledge's face) */
  face: 700, vine: 676,
  /** the loose rock: where it falls, its cycle; the overhang (a thin shelf 150 over the floor) a step past it */
  rock: { x: 1250, every: 5, warn: 1.4, offset: 0 },
  /** the tug: she pulls his claw toward the overhang here, short of the rock */
  tugAt: 1060, overhang: [1420, 1600] as const, overhangUp: 150,
  /** the creep: the pit under the root, the root (OVER past each lip), how high over the floor it hangs */
  pit: [1700, 2300] as const, over: 40, rootUp: 170,
  flag: 2420,
  /** the hop gaps (110 px: a single jump) and their catch floors 100 down */
  gaps: [[2700, 2810], [3050, 3160]] as const, catchDown: 100,
  /** the crumbling shelf over the last gap, and its gap; the catch floor under it */
  crumbleGap: [3400, 3700] as const, crumble: [3480, 3620] as const, crumbleCatch: 120,
} as const;

export function clawToyLayout(_setting: Setting): DirectLayout {
  const T = CLAW_ROW;
  const [g1, g2] = T.gaps;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.ledge },
    beats: [
      {
        name: 'A the face', x0: 0, x1: T.face,
        floors: [{ x0: 0, x1: T.face, y: T.low, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: T.ledge, bottom: T.low }],
        claw: { x0: 0 },
      },
      {
        name: 'B the loose rock', x0: T.face, x1: T.pit[0],
        floors: [
          { x0: T.face, x1: T.pit[0], y: T.ledge, style: 'moss_stone' },
          { x0: T.overhang[0], x1: T.overhang[1], y: T.ledge - T.overhangUp, thin: 30, style: 'moss_stone' },
        ],
        tug: { x: T.tugAt, toward: (T.overhang[0] + T.overhang[1]) / 2 },
        rocks: [{ x: T.rock.x, floor: T.ledge, every: T.rock.every, warn: T.rock.warn, offset: T.rock.offset, say: 'Rocks are coming loose! Wait for the shadow, then go once it has fallen' }],
      },
      {
        name: 'C the creep', x0: T.pit[0], x1: T.pit[1],
        roots: [{ x0: T.pit[0] - T.over, x1: T.pit[1] + T.over, floor: T.ledge, up: T.rootUp, required: true }],
      },
      {
        name: 'D the hop gaps', x0: T.pit[1], x1: T.crumbleGap[0],
        floors: [
          { x0: T.pit[1], x1: g1[0], y: T.ledge, style: 'moss_stone' },
          { x0: g1[0], x1: g1[1], y: T.ledge + T.catchDown, style: 'moss_stone' },
          { x0: g1[1], x1: g2[0], y: T.ledge, style: 'moss_stone' },
          { x0: g2[0], x1: g2[1], y: T.ledge + T.catchDown, style: 'moss_stone' },
          { x0: g2[1], x1: T.crumbleGap[0], y: T.ledge, style: 'moss_stone' },
        ],
        flags: [{ x: T.flag, floor: T.ledge }],
      },
      {
        name: 'E the crumble', x0: T.crumbleGap[0], x1: T.width,
        floors: [
          { x0: T.crumbleGap[0], x1: T.crumbleGap[1], y: T.ledge + T.crumbleCatch, style: 'moss_stone' },
          { x0: T.crumble[0], x1: T.crumble[1], y: T.ledge, thin: 30, style: 'moss_stone', crumble: true },
          { x0: T.crumbleGap[1], x1: T.width, y: T.ledge, style: 'moss_stone' },
        ],
      },
    ],
  };
}
