/**
 * THE CLAW PITCH, 4-1's climb pieces on one toy row (ENG-41A P3 and P5; direct/lay.ts Beat.rocks, Beat.claw, Beat.tug, and the pieces a
 * hand-made level already lays: roots, catch floors, a crumbling shelf): `window.__play('4-82')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's):
 *
 *   A 'the face'          a vine up from the low floor to the first ledge
 *   B 'the loose rock'    on the ledge, the first loose rock (its shadow, then the rock, rockfall.ts) with an OVERHANG a step past it: a
 *                         lip of the face over the floor, which he waits under (never under a rock's column), and walks on under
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
  low: 900, ledge: 700, width: 4600, height: 1100, spawn: 160, exit: 4350,
  /** the face's vine (24 px before the ledge's face) */
  face: 700, vine: 676,
  /** the loose rock: where it falls, its cycle; the overhang (a lip of the face, 30 px thick, `overhangUp` over the floor: he stands
   *  under it, his head clear) a step past it */
  rock: { x: 1250, every: 5, warn: 1.4, offset: 0 },
  /** the tug: she pulls his claw toward the overhang here, short of the rock */
  tugAt: 1060, overhang: [1460, 1640] as const, overhangUp: 300,
  /** the creep: the pit under the root, the root (OVER past each lip: 3-2's, level32.ts), how high over the floor it hangs (3-2's: Normal
   *  190, Easy 170) */
  pit: [1900, 2500] as const, over: 44, rootUp: { normal: 190, easy: 170 },
  /** the lip's underside this far over the root (px); the mist's top (under the ledges) */
  lipOver: 8, mistTop: 790,
  /** the overhang's lip runs this far past the shelf on its break side (px: the painted break starts about this far inside the picture) */
  lipPast: 110,
  /** the cut ledge's rock mass over the walk (x), its underside this far over the floor (px: he walks under it) */
  mass: [1650, 1838] as const, massFoot: 140,
  flag: 2620,
  /** the hop gaps (110 px: a single jump) and their catch floors 100 down */
  gaps: [[2900, 3010], [3250, 3360]] as const, catchDown: 100,
  /** the crumbling shelf over the last gap, and its gap; the catch floor under it */
  crumbleGap: [3600, 3900] as const, crumble: [3680, 3820] as const, crumbleCatch: 120,
} as const;

export function clawToyLayout(setting: Setting): DirectLayout {
  const T = CLAW_ROW;
  /** the creep lip's top (its underside `lipOver` over the root): the cut ledge's top */
  const lipTop = T.ledge - T.rootUp[setting] - T.lipOver - 140;
  const [g1, g2] = T.gaps;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.ledge },
    beats: [
      {
        name: 'A the face', x0: 0, x1: T.face,
        floors: [{ x0: 0, x1: T.face, y: T.low, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: T.ledge, bottom: T.low }],
        claw: { x0: 0 },
        // (4-1's painted gorge: the face behind the whole row, the white mist under the ledges)
        face: { x0: 0, x1: T.width, top: 0 },
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B the loose rock', x0: T.face, x1: T.pit[0],
        floors: [
          { x0: T.face, x1: T.pit[0], y: T.ledge, style: 'moss_stone' },
          { x0: T.overhang[0], x1: T.overhang[1], y: T.ledge - T.overhangUp, thin: 30, style: 'moss_stone' },
          // (THE CUT LEDGE: rock over his head, its underside `massFoot` over the floor, out of his reach; both lips come out of it, the
          //  overhang's to the left and the creep's to the right: a lip's root end always sits in rock, lay.ts gorgeFaults)
          { x0: T.mass[0], x1: T.mass[1], y: lipTop, thin: T.ledge - T.massFoot - lipTop, style: 'moss_stone' },
        ],
        tug: { x: T.tugAt, toward: (T.overhang[0] + T.overhang[1]) / 2 },
        // (the overhang drawn as the cut ledge's lip, its break toward the rock, over the shelf's plank: never the kit's floating plank)
        // (its break end is painted a little inside the picture: the lip runs LIP_PAST further on that side, and past the shelf's other
        //  end, so no plank shows beside it)
        lips: [{ x: T.overhang[0] - T.lipPast, y: T.ledge - T.overhangUp - 12, w: T.overhang[1] - T.overhang[0] + T.lipPast + 30, flip: true }],
        rocks: [{ x: T.rock.x, floor: T.ledge, every: T.rock.every, warn: T.rock.warn, offset: T.rock.offset, say: 'Rocks are coming loose! Wait for the shadow, then go once it has fallen' }],
      },
      {
        name: 'C the creep', x0: T.pit[0], x1: T.pit[1],
        roots: [{ x0: T.pit[0] - T.over, x1: T.pit[1] + T.over, floor: T.ledge, up: T.rootUp[setting], required: true }],
        // (the cut ledge's lip over the creep: its dark underside the root's ceiling, a few px over the root)
        lips: [{ x: T.pit[0] - T.over - 20, y: lipTop }],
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
