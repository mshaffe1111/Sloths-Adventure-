/**
 * THE HUNTED GROUND'S TOY ROW (3-5's pieces, ENG-35G): `?fixture=hush` or `window.__play('3-98')`, DEV only; in no world's list.
 * One long World 3 floor, each piece once or twice, on the real engine, for the tests, the draw check and the stills:
 *
 *   A 'the warm hollow'  a lantern (a checkpoint and a post the hunter will not enter), the glowworms lit, the grey thorns of the border
 *   B 'the hunted ground' past the border: dry leaves (every step a noise and a ring), a moss curtain to stand still in, an ocelot that
 *                        plays the TANGLE catch (catch: 'tangle' on this toy only), and the second lantern beyond it
 */
import type { DirectLayout, Setting } from './direct/lay.ts';

export const HUSH_FIXTURE_ID = '3-98';
/** where the toy's pieces stand (x) and its floor (y): the tests and the stills read them here */
export const HUSH_TOY = { y: 770, lanterns: [560, 3400], border: 1300, leaves: [1700, 2240] as const, curtain: 2560, prowl: { x: 2780, min: 2380, max: 3050 }, exit: 3900 } as const;

export function hushToyLayout(_setting: Setting): DirectLayout {
  const T = HUSH_TOY;
  const y = T.y;
  return {
    width: 4200, height: 1000, spawn: { x: 160, floor: y }, exit: { x: T.exit, floor: y }, border: { x: T.border },
    beats: [
      {
        name: 'A the warm hollow', x0: 0, x1: T.border,
        floors: [{ x0: 0, x1: 4200, y, style: 'moss_stone' }],
        dark: [{ x0: 0, x1: 4200, floor: y, glows: [{ x: 300, y: y - 140, awake: true }, { x: 1000, y: y - 140, awake: true }, { x: 1900, y: y - 160, awake: true }, { x: 2900, y: y - 160, awake: true }] }],
        lanterns: [{ x: T.lanterns[0], floor: y }],
      },
      {
        name: 'B the hunted ground', x0: T.border, x1: 4200,
        leaves: [{ x0: T.leaves[0], x1: T.leaves[1], floor: y }],
        curtains: [{ x: T.curtain, floor: y }],
        animals: [{ kind: 'ocelot', x: T.prowl.x, floor: y, min: T.prowl.min, max: T.prowl.max, facing: -1, tangle: true }],
        lanterns: [{ x: T.lanterns[1], floor: y }],
      },
    ],
  };
}
