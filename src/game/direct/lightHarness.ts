/**
 * THE LIGHT OF WORLD 5 BY HIS X on toy rows (ENG-LIGHT; lay.ts DirectLayout.light, w5LightRow.ts), DEV only, in no world's list. Toy
 * HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-80 (`window.__play('5-80')` or `?fixture=dusk`), GOLD TO DUSK:
 *   A 'the gold road'  bark, a moss bed (soft) and a pot, in the afternoon
 *   B 'the light goes' the passage: bark, petals and a step, the sun gone, then the sky, the trees, the near leaves
 *   C 'dusk'           dusk: a bolster (soft), a cup, the firefly's pass (it waits for 'light:dusk'), the way out
 *
 * 5-90 (`?fixture=lamplight`), DUSK WITH LAMPS TO EVENING WITH ONE LANTERN; 5-91 (`?fixture=hall`), THE HALL; 5-92 (`?fixture=moonlight`),
 * MOONLIGHT; 5-94 (`?fixture=candles`), CANDLES (5-93 and 5-95 are ids gen2's own tests use). Each on one shape (moodToy): bark, a moss bed,
 * a pot, a gap to look down into, a step up, a bolster, a cup, its lights.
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

export const LAMPS_TOY = '5-90', HALL_TOY = '5-91', MOON_TOY = '5-92', CANDLES_TOY = '5-94';
type Lights = NonNullable<DirectLayout['beats'][number]['lights']>;
export const MOOD_ROW = { width: 5000, height: 1300, spawn: 160, exit: 4750, floor: 900, high: 850, step: 2400, gap: [2130, 2330], bed: 700, pot: 1150, bolster: 3000, cup: 3450, flags: [1500, 2600] } as const;

/** the mood toys' one shape, in the light and with the lights given (x's; each on the floor it is over) */
function moodToy(light: DirectLayout['light'], lights: Array<{ kind: Lights[number]['kind']; x: number; up?: number }>): DirectLayout {
  const T = MOOD_ROW;
  const at = (x0: number, x1: number, floor: number): Lights => lights.filter((q) => q.x >= x0 && q.x < x1).map((q) => ({ ...q, floor }));
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.high }, light,
    beats: [
      {
        name: 'A the low road', x0: 0, x1: T.step, floors: [{ x0: 0, x1: T.gap[0], y: T.floor, style: 'moss_stone' }, { x0: T.gap[1], x1: T.step, y: T.floor, style: 'moss_stone' }], lights: at(0, T.step, T.floor),
        softBeds: [{ kind: 'mossBed', x: T.bed, floor: T.floor, take: 'A' }], props: [{ kind: 'pot', x: T.pot, floor: T.floor }], flags: [{ x: T.flags[0], floor: T.floor }], petals: [{ x: 1800, floor: T.floor, n: 4 }],
      },
      {
        name: 'B up the step', x0: T.step, x1: T.width, floors: [{ x0: T.step, x1: T.width, y: T.high, style: 'moss_stone' }], lights: at(T.step, T.width, T.high),
        softBeds: [{ kind: 'bolster', x: T.bolster, floor: T.high, take: 'A' }], props: [{ kind: 'cup', x: T.cup, floor: T.high }], flags: [{ x: T.flags[1], floor: T.high }],
      },
    ],
  };
}
export const lampsToyLayout = (_s: Setting): DirectLayout => moodToy([{ x: 0, mood: 'lamps' }, { x: 2600, mood: 'evening' }], [420, 940, 1380, 1760, 2360].map((x) => ({ kind: 'lamp' as const, x })).concat([{ kind: 'lantern' as never, x: 3700 }]));
export const hallToyLayout = (_s: Setting): DirectLayout => moodToy([{ x: 0, mood: 'hall' }], [420, 1000, 1700, 2360, 2850, 3600, 4300].map((x) => ({ kind: 'lamp', x })));
export const moonToyLayout = (_s: Setting): DirectLayout => moodToy([{ x: 0, mood: 'moon' }], []);
export const candlesToyLayout = (_s: Setting): DirectLayout => moodToy([{ x: 0, mood: 'candles' }], [380, 500, 900, 1300, 1700, 1820, 2360, 2700, 2820, 3300, 3700, 4200, 4320].map((x) => ({ kind: 'candle', x })));
