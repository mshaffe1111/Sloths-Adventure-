/**
 * TIMING HER TRIPS on one toy row (ENG-45A piece 6; 4-5 "Together": "Timing her trips: send her between rocks, or after the chimes go
 * quiet"; w4Kit.ts DotKnot.timed, w4Net.ts tripHazard): `window.__play('4-53')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   As 4-51 (a knot over the net that unties the next one), but her way up to it crosses a gust lane (its chimes on the ground before
 *   it) and a rock's fall line. Sent while the gust blows, or as the rock's shadow shows, she flaps back to him unhurt and the knot stays
 *   tied; sent in the quiet she picks it.
 * Read by netTimeRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_TIME_TOY = '4-53';
export const NET_TIME_ROW = {
  floor: 700, width: 2000, spawn: 200,
  net1: { x0: 600, x1: 900, top: 230, bottom: 700 },
  net2: { x0: 900, x1: 1240, top: 150, bottom: 520 },
  knot: { x: 1070, y: 172 }, spot: { x0: 820, x1: 900, feet: 300 },
  lane: { x0: 860, x1: 1240, chime: 520 }, rock: { x: 1000, top: 110, every: 7.6, warn: 1.2, offset: 3.1 },
  ledge: { x0: 1240, x1: 2000, y: 220 }, flag: 1400, exit: 1700,
} as const;

export function netTimeToyLayout(_setting: Setting): DirectLayout {
  const T = NET_TIME_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge.y },
    beats: [{
      name: 'A the timed knot', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge.x0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge.x0, x1: T.ledge.x1, y: T.ledge.y, style: 'moss_stone' }],
      nets: [{ ...T.net1 }, { ...T.net2, off: true }],
      knots: [{ x: T.knot.x, y: T.knot.y, spot: { ...T.spot }, frees: 1, mesh: true, timed: true }],
      gusts: [{ x0: T.lane.x0, x1: T.lane.x1, floor: T.floor, dir: 1, chimes: [T.lane.chime] }],
      rocks: [{ x: T.rock.x, floor: T.floor, top: T.rock.top, every: T.rock.every, warn: T.rock.warn, offset: T.rock.offset }],
      flags: [{ x: T.flag, floor: T.ledge.y }],
    }],
  };
}
