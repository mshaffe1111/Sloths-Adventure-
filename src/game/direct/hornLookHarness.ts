/**
 * THE HORN LOOKOUT on one toy row (ENG-48A P5; 4-8 "Her Cliff, Floor by Floor" in World 4's mix, floor V: "the horn lookout. If it sees him
 * it blows, and rocks come down; he hides behind a fall. At the top it fumbles the horn and the horn falls into the mist, gone"):
 * `window.__play('4-64')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World
 * 4's own config (4-1's look).
 * The floor (the lookout's stretch) with three falling veils across it, the climb up the rock to the top ledge, and on the ledge's far lip
 * over the mist the horn lookout, watching the floor on its look clock. Reaching the top he makes it fumble the horn into the mist. The
 * shrine on the top ledge. Read by hornLookRow.test.ts and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const HORN_LOOK_TOY = '4-64';
export const HORN_LOOK_ROW = {
  floor: 700, top: 420, width: 3000, spawn: 200, stretch: [700, 1860] as const, veils: [1000, 1500] as const, veilW: 120, veilTop: 200,
  climb: 1880, ledge0: 1900, ledge1: 2600, monkey: 2450, fumble: 1960, exit: 2250,
} as const;

export function hornLookToyLayout(_setting: Setting): DirectLayout {
  const T = HORN_LOOK_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.top },
    beats: [{
      name: 'A the horn lookout', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge0, x1: T.ledge1, y: T.top, style: 'moss_stone' }],
      climbs: [{ x: T.climb, top: T.top, bottom: T.floor }],
      veils: T.veils.map((x) => ({ x, width: T.veilW, top: T.veilTop, floor: T.floor })),
      monkeys: [{ job: 'horn', x: T.monkey, floor: T.top, x0: T.stretch[0], x1: T.stretch[1], ground: T.floor, fumble: T.fumble }],
      notches: [{ x: T.ledge0 + 60, floor: T.floor, n: 5 }],
    }],
  };
}
