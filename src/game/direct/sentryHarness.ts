/**
 * STONE SENTRIES, beat 3 of DIRECT-63's plan as a gray toy (ENG-W7SENTRY; sentryWalk.ts, pieces/sentryPiece.ts, direct/lay.ts Beat.sentries): `window.__play('7-85')` or
 * `?fixture=sentry`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. One lane of 1,000 px, light in stripes 110 apart,
 * a face in the floor, one of them at the far end, and the way out behind him.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { SENTRY } from '../sentryWalk.ts';

export const SENTRY_TOY = '7-85';
const F = 1000;
export const LANE = { x0: 300, x1: 1300, floor: F, face: 720, sentry: 1200, spawn: 350, exit: 1262, width: 1600, height: 1400 } as const;
export function sentryToyLayout(_s: Setting): DirectLayout {
  const T = LANE, wall = (x0: number, x1: number) => ({ x0, x1, y: F - SENTRY.high - 500, thin: SENTRY.high + 900, style: 'moss_stone' as const });
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [{
      name: 'over his hat', x0: 0, x1: T.width,
      floors: [{ x0: T.x0, x1: T.face - 60, y: F, style: 'moss_stone' }, { x0: T.face + 60, x1: T.x1, y: F, style: 'moss_stone' }, wall(0, T.x0), wall(T.x1, T.width), { x0: T.x0, x1: T.x1, y: F - SENTRY.high - 500, thin: 500, style: 'moss_stone' }],
      sentries: [{ x0: T.x0, x1: T.x1, floors: [F], faces: [{ x: T.face }], sentries: [{ x: T.sentry, hat: true }], back: { x: T.spawn } }],
    }],
  };
}
