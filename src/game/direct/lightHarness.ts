/**
 * THE LIGHT OF WORLD 5 BY HIS X on toy rows (ENG-LIGHT; lay.ts DirectLayout.light, w5LightRow.ts), DEV only, in no world's list. Toy
 * HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-80 (`window.__play('5-80')` or `?fixture=dusk`), GOLD TO DUSK:
 *   A 'the gold road'  bark, a moss bed (soft) and a pot, in the afternoon
 *   B 'the light goes' the passage: bark, petals and a step, the sun gone, then the sky, the trees, the near leaves
 *   C 'dusk'           dusk: a bolster (soft), a cup, the firefly's pass (it waits for 'light:dusk'), the way out
 *
 * Read by lightRow.test.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const DUSK_TOY = '5-80';
export const DUSK_ROW = {
  width: 5200, height: 1300, spawn: 160, exit: 4950, floor: 900, high: 850,
  /** dusk by here, over the 1600 px before it */
  dusk: 3300,
  step: 2500,
  bed: 700, pot: 1150, bolster: 3800, cup: 4250, flags: [1500, 3500],
} as const;

export function duskToyLayout(_setting: Setting): DirectLayout {
  const T = DUSK_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.high },
    light: [{ x: 0, mood: 'gold' }, { x: T.dusk, mood: 'dusk' }],
    beats: [
      {
        name: 'A the gold road', x0: 0, x1: 1700, floors: [{ x0: 0, x1: 1700, y: T.floor, style: 'moss_stone' }],
        softBeds: [{ kind: 'mossBed', x: T.bed, floor: T.floor, take: 'A' }], props: [{ kind: 'pot', x: T.pot, floor: T.floor }], flags: [{ x: T.flags[0], floor: T.floor }],
      },
      {
        name: 'B the light goes', x0: 1700, x1: T.dusk,
        floors: [{ x0: 1700, x1: T.step, y: T.floor, style: 'moss_stone' }, { x0: T.step, x1: T.dusk, y: T.high, style: 'moss_stone' }],
        petals: [{ x: 1950, floor: T.floor, n: 4 }, { x: 2800, floor: T.high, n: 4 }],
      },
      {
        name: 'C dusk', x0: T.dusk, x1: T.width, floors: [{ x0: T.dusk, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.flags[1], floor: T.high }], softBeds: [{ kind: 'bolster', x: T.bolster, floor: T.high, take: 'A' }], props: [{ kind: 'cup', x: T.cup, floor: T.high }],
        firefly: { x: T.dusk - 200, when: 'light:dusk' },
      },
    ],
  };
}
