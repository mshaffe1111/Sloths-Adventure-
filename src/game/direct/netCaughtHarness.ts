/**
 * DOT CAUGHT on one toy row (ENG-45A piece 5; 4-5 "Together": "The tangle, once: picking a high knot she catches in old netting. He climbs
 * to her and stands still beside her until she is free"; w4Kit.ts DotKnot.snag, w4Play.ts): `window.__play('4-54')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   He waits on the glowing spot at the net's foot; Dot flies up to the high knot and is caught in its old netting. He climbs the net to
 *   her and keeps still beside her; she is out, the knot gives, the net beside unrolls, and he climbs across onto the high ledge.
 * Read by netCaughtRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_CAUGHT_TOY = '4-54';
export const NET_CAUGHT_ROW = {
  floor: 700, width: 2100, spawn: 200,
  net1: { x0: 600, x1: 1000, top: 150, bottom: 700 },
  net2: { x0: 1000, x1: 1300, top: 120, bottom: 500 },
  knot: { x: 960, y: 190 }, spot: { x0: 900, x1: 980, feet: 700 },
  ledge: { x0: 1300, x1: 2100, y: 190 }, flag: 1450, exit: 1800,
} as const;

export function netCaughtToyLayout(_setting: Setting): DirectLayout {
  const T = NET_CAUGHT_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge.y },
    beats: [{
      name: 'A the snag', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge.x0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge.x0, x1: T.ledge.x1, y: T.ledge.y, style: 'moss_stone' }],
      nets: [{ ...T.net1 }, { ...T.net2, off: true }],
      knots: [{ x: T.knot.x, y: T.knot.y, spot: { ...T.spot }, frees: 1, snag: true }],
      flags: [{ x: T.flag, floor: T.ledge.y }],
    }],
  };
}
