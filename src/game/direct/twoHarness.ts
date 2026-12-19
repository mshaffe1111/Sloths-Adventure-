/**
 * TWO ON ONE LEDGE on one toy row (ENG-48A P4; 4-8 "Her Cliff, Floor by Floor" in World 4's mix, floor IV: "a lookout and a guard on one
 * ledge: the fruit for one, the gust for the other, in the right order"): `window.__play('4-63')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * One floor: chimes and a gust lane over the guard's beat, then the fruit tree, then the gatekeeper at the foot of the stair, the ledge
 * above with the shrine. The order is the floor's: the tree stands past the guard, so the gust comes first, then the fruit, then the stair
 * while it eats. Easy lays one gatekeeper (the mix: "one gatekeeper per floor where there are two"): the lookout, no guard.
 * Read by twoRow.test.ts (the real engine, both settings) and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const TWO_TOY = '4-63';
export const TWO_ROW = {
  floor: 700, width: 2600, spawn: 160, chime: 760, lane0: 720, lane1: 1080, period: 9, guard: 900, beat: [820, 1000] as const,
  tree: 1300, monkey: 1420, watch: [1340, 1450] as const, climb: 1450, ledge: 420, ledge0: 1480, exit: 2200,
} as const;

export function twoToyLayout(setting: Setting): DirectLayout {
  const T = TWO_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.ledge },
    beats: [{
      name: 'A two on one ledge', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.ledge0, y: T.floor, style: 'moss_stone' }, { x0: T.ledge0, x1: T.width, y: T.ledge, style: 'moss_stone' }],
      climbs: [{ x: T.climb, top: T.ledge, bottom: T.floor }],
      ...(setting === 'easy' ? {} : { gusts: [{ x0: T.lane0, x1: T.lane1, floor: T.floor, dir: 1 as const, chimes: [T.chime], period: T.period }] }),
      fruit: [{ x: T.tree, floor: T.floor }],
      monkeys: [
        ...(setting === 'easy' ? [] : [{ job: 'guard' as const, x: T.guard, floor: T.floor, x0: T.beat[0], x1: T.beat[1] }]),
        { job: 'lookout' as const, x: T.monkey, floor: T.floor, x0: T.watch[0], x1: T.watch[1], stair: T.climb },
      ],
      notches: [{ x: T.ledge0 + 60, floor: T.floor, n: 4 }],
    }],
  };
}
