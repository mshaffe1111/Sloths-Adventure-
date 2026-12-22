/**
 * THE BREATHING VALLEY on toy rows (ENG-W5H; 5-8's pieces: w5Moon.ts, laid by lay.ts Beat.moons, run by w5Play.ts), DEV only, in no world's
 * list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-55 (`window.__play('5-55')` or `?fixture=moon`)
 *   A 'the first breath'  one moonflower over solid ground: four steps, petal over bark; Dot's line
 *   B 'one flower'        the same over a real gap: a shade-only step off the bank (he waits on bark), then two rests either side of a light-only one
 * 5-56 (`?fixture=wave`)
 *   A 'the first breath'  as above, short
 *   B 'the wave'          two flowers half a breath apart over a real drop: the light walks across and he walks with it
 *   C 'the stare'         a long lit stretch over the ground
 * 5-57 (`?fixture=walkon`)
 *   A 'the dark flower'   it will not open; the firefly comes, once, and lights three steps
 *   B 'he walks on'       the great flower; ahead is dark; walking away from it the steps open ahead of him, all the way
 *
 * Read by w5Moon.test.ts, moonRow.test.ts, tools/engine/w5hshoot.mjs, tools/engine/w5htoybar.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MoonStepRow } from '../w5Moon.ts';

export const MOON_TOY = '5-55';
export const WAVE_TOY = '5-56';
export const WALKON_TOY = '5-57';

const F = 900;
const moss = (x0: number, x1: number, y = F) => ({ x0, x1, y, style: 'moss_stone' as const });
/** steps `apart` px middle to middle from x, one a letter: b both, l light only, s shade only */
const row = (x: number, y: number, kinds: string, apart = 170): MoonStepRow[] =>
  [...kinds].map((k, i) => ({ x: x + i * apart, y, ...(k === 'l' ? { only: 'light' as const } : k === 's' ? { only: 'shade' as const } : {}) }));

export const MOON_ROW = { width: 3100, height: 1300, spawn: 160, exit: 2900, floor: F, first: { x: 620, y: 842, kinds: 'bbbb' }, gap: { x0: 1500, x1: 2330 }, over: { x: 1590, y: 895, kinds: 'sblbb' } } as const;
export function moonToyLayout(_s: Setting): DirectLayout {
  const T = MOON_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      { name: 'A the first breath', x0: 0, x1: T.gap.x0, floors: [moss(0, T.gap.x0)], moons: [{ x: 875, floor: F, steps: row(T.first.x, T.first.y, T.first.kinds) }], flags: [{ x: 1300, floor: F }] },
      { name: 'B one flower', x0: T.gap.x0, x1: T.gap.x1, moons: [{ x: 1440, floor: F, pool: { x0: 1380, x1: 2400 }, steps: row(T.over.x, T.over.y, T.over.kinds) }] },
      { name: 'C home', x0: T.gap.x1, x1: T.width, floors: [moss(T.gap.x1, T.width)], flags: [{ x: T.gap.x1 + 200, floor: F }] },
    ],
  };
}

export const WAVE_ROW = { width: 4300, height: 1300, spawn: 160, exit: 4100, gap: { x0: 1000, x1: 2340 } } as const;
export function waveToyLayout(_s: Setting): DirectLayout {
  const T = WAVE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      { name: 'A the first breath', x0: 0, x1: T.gap.x0, floors: [moss(0, T.gap.x0)], moons: [{ x: 480, floor: F, steps: row(460, 842, 'bb') }], flags: [{ x: 780, floor: F }] },
      {
        name: 'B the wave', x0: T.gap.x0, x1: T.gap.x1, floors: [{ ...moss(1630, 1730), style: 'branch', thin: 26 }],
        moons: [
          { x: 930, floor: F, pool: { x0: 860, x1: 1670 }, steps: row(1085, 895, 'bllb', 160) },
          { x: 2420, floor: F, phase: 0.5, pool: { x0: 1670, x1: 2480 }, steps: row(1795, 895, 'sblb', 160) },
        ],
      },
      { name: 'C the stare', x0: T.gap.x1, x1: 3700, floors: [moss(T.gap.x1, 3700)], flags: [{ x: 2560, floor: F }], moons: [{ x: 3130, floor: F, size: 1.4, pool: { x0: 2700, x1: 3560 }, steps: row(2790, 842, 'bbbbb') }] },
      { name: 'D home', x0: 3700, x1: T.width, floors: [moss(3700, T.width)] },
    ],
  };
}

export const WALKON_ROW = { width: 4500, height: 1300, spawn: 160, exit: 4300, dark: { flower: 760, x: 1090, y: 895, far: 1520 }, great: 2050, lip: 2420, step: { w: 100, n: 13, up: 7 } } as const;
export function walkOnToyLayout(_s: Setting): DirectLayout {
  const T = WALKON_ROW, D = T.dark, S = T.step;
  const steps = Array.from({ length: S.n }, (_, i): MoonStepRow => ({ x: T.lip + S.w / 2 + i * S.w, y: F - S.up * i, w: S.w }));
  const far = T.lip + S.n * S.w, high = F - S.up * (S.n - 1);
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: high },
    beats: [
      { name: 'A the dark flower', x0: 0, x1: D.far, floors: [moss(0, 1000)], flags: [{ x: 520, floor: F }], moons: [{ x: D.flower, floor: F, dark: true, steps: row(D.x, D.y, 'sss') }] },
      { name: 'B he walks on', x0: D.far, x1: far, floors: [moss(D.far, T.lip)], flags: [{ x: D.far + 130, floor: F }], moons: [{ x: T.great, floor: F, follow: true, waited: { worn: T.great + 120, strand: T.great - 210 }, steps }] },
      { name: 'C the stairs', x0: far, x1: T.width, floors: [moss(far, T.width, high)], flags: [{ x: far + 160, floor: high }] },
    ],
  };
}
