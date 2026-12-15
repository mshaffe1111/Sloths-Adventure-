/**
 * DOT PICKS A KNOT FROM THE NET on one toy row (ENG-45A piece 2; 4-5 "Together": "The first knot: he stands still under it and Dot flies
 * up and picks it; the way opens"; w4Kit.ts DotKnot, net.ts stillOnNet, w4Play.ts): `window.__play('4-51')`, DEV only; in no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   He climbs the first net to its top corner. Beside it, the next net hangs tied up in a bundle out of his reach, its knot above him.
 *   Hanging still on the glowing patch of mesh sends Dot up; she picks the knot, the net unrolls, and he climbs across onto it and up
 *   onto the high ledge (too high to jump to).
 * Read by netKnotRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_KNOT_TOY = '4-51';
export const NET_KNOT_ROW = {
  floor: 700, width: 2000, spawn: 200,
  net1: { x0: 600, x1: 900, top: 230, bottom: 700 },
  net2: { x0: 900, x1: 1240, top: 150, bottom: 520 },
  knot: { x: 1070, y: 172 }, spot: { x0: 820, x1: 900, feet: 300 },
  ledge: { x0: 1240, x1: 2000, y: 220 }, flag: 1400, exit: 1700,
} as const;

export function netKnotToyLayout(_setting: Setting): DirectLayout {
  const T = NET_KNOT_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge.y },
    beats: [{
      name: 'A the knot over the net', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge.x0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge.x0, x1: T.ledge.x1, y: T.ledge.y, style: 'moss_stone' }],
      nets: [{ ...T.net1 }, { ...T.net2, off: true }],
      knots: [{ x: T.knot.x, y: T.knot.y, spot: { ...T.spot }, frees: 1, mesh: true }],
      flags: [{ x: T.flag, floor: T.ledge.y }],
    }],
  };
}
