/**
 * TWO KNOTS FAR APART, A NET BETWEEN (ENG-45A job 5; DIRECT-45's 4-5: the bots took every tied knot ahead as their task and walked for
 * the nearest however far, into the wall under the first net): `window.__play('4-55')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   On the floor, the first knot's glowing spot: he stands still on it and Dot frees the net tied up by the wall. He climbs that net and
 *   vaults onto the high ledge; there, the second knot's spot frees the next net, which he climbs to the exit's ledge. The second spot is
 *   nearer him than the first as the crow flies once the first is free, but it is up on the ledge: he reaches it only by the net.
 * Read by netFarBots.test.ts (the bots, the real engine) and netCheck.test.ts (the level check).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_FAR_TOY = '4-55';
export const NET_FAR_ROW = {
  floor: 900, width: 2900, spawn: 200,
  /** the first net, tied up by the wall, and the high ledge it vaults onto (its top + NET.hands) */
  net1: { x0: 1000, x1: 1300, top: 380, bottom: 900 },
  ledge1: { x0: 1300, x1: 2200, y: 450 },
  /** the second net, tied up off the high ledge, and the exit's ledge */
  net2: { x0: 1900, x1: 2200, top: 50, bottom: 450 },
  ledge2: { x0: 2200, x1: 2900, y: 120 },
  /** the knots: the first asked from the floor, the second from the high ledge */
  knot1: { x: 1150, y: 400 }, spot1: { x0: 820, x1: 880, feet: 900 },
  knot2: { x: 2050, y: 70 }, spot2: { x0: 1470, x1: 1530, feet: 450 },
  flag: 1700, exit: 2600,
} as const;

export function netFarToyLayout(_setting: Setting): DirectLayout {
  const T = NET_FAR_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge2.y },
    beats: [{
      name: 'A two knots far apart, a net between', x0: 0, x1: T.width,
      floors: [
        { x0: 0, x1: T.ledge1.x0, y: T.floor, style: 'moss_stone' },
        { x0: T.ledge1.x0, x1: T.ledge1.x1, y: T.ledge1.y, style: 'moss_stone' },
        { x0: T.ledge2.x0, x1: T.ledge2.x1, y: T.ledge2.y, style: 'moss_stone' },
      ],
      nets: [{ ...T.net1, off: true }, { ...T.net2, off: true }],
      knots: [{ x: T.knot1.x, y: T.knot1.y, spot: { ...T.spot1 }, frees: 0 }, { x: T.knot2.x, y: T.knot2.y, spot: { ...T.spot2 }, frees: 1 }],
      flags: [{ x: T.flag, floor: T.ledge1.y }],
    }],
  };
}
