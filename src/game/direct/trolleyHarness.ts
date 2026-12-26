/**
 * THE POLITE TEA TROLLEY on one toy row (ENG-W5B; w5-plan piece 3; w5Kit.ts Trolley/stepTrolley, run by w5Play.ts, laid by lay.ts
 * Beat.trolleys): `window.__play('5-83')` or `?fixture=trolley`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. On World 5's own config (5-1's look).
 *
 *   A 'bark'            bare ground to the first trolley
 *   B 'one on the flat' a trolley rolling to and fro on the flat, its home (a hedge gap) at its right end: hop it, or wait on the bark
 *                       till it offers its seat, folds it and goes home, then walk past its mouth
 *   C 'bark again'      a flag
 *   D 'two on a slope'  two trolleys on two flat stretches stepping down (30 px a step: the lead's ruling 12-21, no sloped floor kind)
 *   E 'home'            bark to the exit
 *
 * Read by trolleyRow.test.ts (every bot, both settings; the skill planted off: RED) and w5Trolley.test.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const TROLLEY_TOY = '5-83';
export const TROLLEY_ROW = {
  width: 5300, height: 1300, spawn: 160, exit: 5050,
  /** the floors: the flat, then two steps down */
  y: [900, 930, 960] as const,
  /** the steps down (x) */
  steps: [2700, 3600] as const,
  /** the trolleys' stretches (their bodies between x0 and x1; homes at the right ends, away from the spawn) */
  stretches: [{ x0: 1200, x1: 1800 }, { x0: 2900, x1: 3400 }, { x0: 3800, x1: 4300 }] as const,
} as const;

export function trolleyToyLayout(_setting: Setting): DirectLayout {
  const T = TROLLEY_ROW;
  const [a, b, c] = T.stretches;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.y[0] }, exit: { x: T.exit, floor: T.y[2] },
    beats: [
      { name: 'A bark', x0: 0, x1: 1000, floors: [{ x0: 0, x1: 1000, y: T.y[0], style: 'moss_stone' }] },
      {
        name: 'B one on the flat', x0: 1000, x1: 2000,
        floors: [{ x0: 1000, x1: 2000, y: T.y[0], style: 'moss_stone' }],
        trolleys: [{ x0: a.x0, x1: a.x1, floor: T.y[0], id: 'flat' }],
      },
      { name: 'C bark again', x0: 2000, x1: T.steps[0], floors: [{ x0: 2000, x1: T.steps[0], y: T.y[0], style: 'moss_stone' }], flags: [{ x: 2300, floor: T.y[0] }] },
      {
        name: 'D two on a slope', x0: T.steps[0], x1: 4500,
        floors: [{ x0: T.steps[0], x1: T.steps[1], y: T.y[1], style: 'moss_stone' }, { x0: T.steps[1], x1: 4500, y: T.y[2], style: 'moss_stone' }],
        trolleys: [{ x0: b.x0, x1: b.x1, floor: T.y[1], id: 'slope1' }, { x0: c.x0, x1: c.x1, floor: T.y[2], id: 'slope2', start: 1.5 }],
      },
      { name: 'E home', x0: 4500, x1: T.width, floors: [{ x0: 4500, x1: T.width, y: T.y[2], style: 'moss_stone' }], flags: [{ x: 4650, floor: T.y[2] }] },
    ],
  };
}
