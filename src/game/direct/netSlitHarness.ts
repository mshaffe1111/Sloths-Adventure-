/**
 * HOLD IT OPEN on one toy row (ENG-45A piece 3; 4-5 "Together": "Hold it open: a torn slit too tight for her; he hangs still and holds it
 * wide, she slips through to a far knot"; w4Net.ts, w4Play.ts): `window.__play('4-52')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   He climbs the net to the slit torn in it and hangs there still: it opens wide and Dot slips through to the knot beyond, which ties the
 *   next net up out of reach. She picks it, it unrolls, and he climbs across onto it and up onto the high ledge.
 * Read by netSlitRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_SLIT_TOY = '4-52';
export const NET_SLIT_ROW = {
  floor: 700, width: 2100, spawn: 200,
  net1: { x0: 500, x1: 1100, top: 200, bottom: 700 },
  /** the slit's patch box (128 x 160) on the net's cell lines: its left at x0 + 32 x 7, its top at top + 32 x 3 */
  slit: { x: 788, y: 376 }, side: -1 as const,
  /** where he holds it from: its left edge (w4Net.ts slitSpot: his middle 64 left of its middle, hands at its middle height) */
  spot: { x0: 704, x1: 744, feet: 446 },
  net2: { x0: 1100, x1: 1400, top: 150, bottom: 520 }, knot: { x: 1250, y: 172 },
  ledge: { x0: 1400, x1: 2100, y: 220 }, flag: 1550, exit: 1850,
} as const;

export function netSlitToyLayout(_setting: Setting): DirectLayout {
  const T = NET_SLIT_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge.y },
    beats: [{
      name: 'A the slit', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge.x0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge.x0, x1: T.ledge.x1, y: T.ledge.y, style: 'moss_stone' }],
      nets: [{ ...T.net1 }, { ...T.net2, off: true }],
      knots: [{ x: T.knot.x, y: T.knot.y, frees: 1, via: 0 }],
      slits: [{ x: T.slit.x, y: T.slit.y, side: T.side, knot: 0 }],
      flags: [{ x: T.flag, floor: T.ledge.y }],
    }],
  };
}
