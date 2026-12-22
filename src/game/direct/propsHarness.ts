/**
 * HOP PROPS on one toy row (ENG-W5B; 5-1's walk-and-hop rhythm; w5Kit.ts HOP_PROP, laid by lay.ts Beat.props + propFaults, drawn by
 * w5Play.ts): `window.__play('5-85')` or `?fixture=props`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. On World 5's own config (5-1's look).
 *
 *   A 'a rhythm'  bare bark with a fallen orchid pot, a teacup on its side and a rolled rug (soft) to hop, in a walk-and-hop beat
 *   B 'up a step' a hop up, then a cup and a pot close together, and a moss bed (soft) on the path
 *   C 'home'      a bolster (soft) on the path, then bark to the exit
 *
 * Read by propsRow.test.ts (every bot, both settings; each prop hard or soft as it says; the maker's faults).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const PROPS_TOY = '5-85';
export const PROPS_ROW = {
  width: 3700, height: 1300, spawn: 160, exit: 3450,
  low: 900, high: 850,
  step: 1800,
  /** the soft beds (painted): a moss bed up the step, a bolster on the way home */
  beds: { moss: 2650, bolster: 3020 },
  /** the props, in order: the first rhythm on the low floor, then two up the step */
  props: [
    { kind: 'pot', x: 520 }, { kind: 'cup', x: 860 }, { kind: 'rug', x: 1240 }, { kind: 'cup', x: 1560 },
    { kind: 'cup', x: 2150 }, { kind: 'pot', x: 2420 },
  ] as const,
} as const;

export function propsToyLayout(_setting: Setting): DirectLayout {
  const T = PROPS_ROW;
  const low = T.props.filter((p) => p.x < T.step), high = T.props.filter((p) => p.x > T.step);
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A a rhythm', x0: 0, x1: T.step, floors: [{ x0: 0, x1: T.step, y: T.low, style: 'moss_stone' }], props: low.map((p) => ({ kind: p.kind, x: p.x, floor: T.low })) },
      {
        name: 'B up a step', x0: T.step, x1: 2800,
        floors: [{ x0: T.step, x1: 2800, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.step + 120, floor: T.high }],
        props: high.map((p) => ({ kind: p.kind, x: p.x, floor: T.high })),
        softBeds: [{ kind: 'mossBed', x: T.beds.moss, floor: T.high, take: 'B' }],
      },
      { name: 'C home', x0: 2800, x1: T.width, floors: [{ x0: 2800, x1: T.width, y: T.high, style: 'moss_stone' }], softBeds: [{ kind: 'bolster', x: T.beds.bolster, floor: T.high, take: 'A' }] },
    ],
  };
}
