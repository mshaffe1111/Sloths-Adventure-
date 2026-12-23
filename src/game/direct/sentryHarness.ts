/**
 * THE STONE SENTRIES as a toy (ENG-W7SENTRY; sentryMan.ts, pieces/sentryPiece.ts, direct/lay.ts Beat.sentries): `window.__play('7-88')` or `?fixture=sentry`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. What 7-5, 7-8 and 7-9 share: one deep asleep with a present; two side by side, dust and
 * none; three who come along; a sill they stop at, and the goodbye.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SENTRY_TOY = '7-88';
const F = 800;
export const HALL = { floor: F, sleeper: 700, dusty: 1080, first: 1190, second: 1560, third: 1690, light: 1330, sill: 2300, over: 2420, width: 3200 } as const;
export function sentryToyLayout(_s: Setting): DirectLayout {
  const T = HALL, style = 'moss_stone' as const;
  return {
    width: T.width, height: 1300, spawn: { x: 260, floor: F }, exit: { x: 3000, floor: F }, gray: true,
    beats: [{
      name: 'who is awake', x0: 0, x1: T.width, floors: [{ x0: 0, x1: T.sill, y: F, style }, { x0: T.over, x1: T.width, y: F, style }], flags: [{ x: 420, floor: F }, { x: 2560, floor: F }],
      sentries: [
        { x: T.sleeper, floor: F, dust: 3, gift: 1, looks: -1, id: 'sleeper' }, { x: T.dusty, floor: F, dust: 2, looks: -1, gift: -1, id: 'dusty' }, { x: T.first, floor: F, looks: -1, flower: true, comes: true, id: 'first' },
        { x: T.light, floor: F, dust: 1, looks: -1, id: 'light' }, { x: T.second, floor: F, looks: -1, comes: true, id: 'second' }, { x: T.third, floor: F, looks: 1, comes: true, id: 'third' },
      ],
    }],
  };
}
