/**
 * SHY ORCHIDS on one toy row (ENG-W5B; 5-1's roadside: orchids close as he passes and open again behind him; w5Kit.ts SHY/stepShy, laid
 * by lay.ts Beat.shyOrchids, run and drawn by w5Play.ts): `window.__play('5-86')` or `?fixture=orchids`, DEV only; in no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 5's own config (5-1's look).
 *
 *   A 'the roadside'  bare bark with shy orchids along it, singly and in a pair
 *   B 'up a step'     a hop up, two more, then the exit
 *
 * Read by shyRow.test.ts (open, closing as he passes, shut, open again behind him; never a floor; every bot, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SHY_TOY = '5-86';
export const SHY_ROW = {
  width: 3200, height: 1300, spawn: 160, exit: 2950,
  low: 900, high: 850, step: 1700,
  orchids: [520, 860, 960, 1350, 2000, 2280] as const,
  /** the last one carries its own number (ENG-W5T): it opens again this far behind him */
  own: { x: 2280, opens: 100 },
} as const;

export function shyToyLayout(_setting: Setting): DirectLayout {
  const T = SHY_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the roadside', x0: 0, x1: T.step, floors: [{ x0: 0, x1: T.step, y: T.low, style: 'moss_stone' }], shyOrchids: T.orchids.filter((x) => x < T.step).map((x) => ({ x, floor: T.low })) },
      {
        name: 'B up a step', x0: T.step, x1: T.width,
        floors: [{ x0: T.step, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.step + 120, floor: T.high }],
        shyOrchids: T.orchids.filter((x) => x > T.step).map((x) => ({ x, floor: T.high, ...(x === T.own.x ? { opens: T.own.opens } : {}) })),
      },
    ],
  };
}
