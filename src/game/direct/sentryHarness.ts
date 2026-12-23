/**
 * STONE SENTRIES, beats 3 and 6 of DIRECT-63's plan as a gray toy (ENG-W7SENTRY; sentryWalk.ts, pieces/sentryPiece.ts, direct/lay.ts Beat.sentries): `window.__play('7-88')`
 * or `?fixture=sentry`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Three in a row, light in stripes 110 px apart:
 *   1  THE LANE   1,000 px, a face in the floor, one of them at the far end, the way on behind him. A knock as he arrives may win: it is the lesson
 *   2  LET HIM COME  the same, the stone near the door he comes in by: knock too early and it has shut again; the way back to the flag is short
 *   3  THE HALL   560 by 790, four floors, three of them, two faces, three pieces of a picture: two under hats, one where the third stands. Whole on an upright phone
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { SENTRY, type SentryRow } from '../sentryWalk.ts';

export const SENTRY_TOY = '7-88';
const F = 1300, STEP = SENTRY.high + SENTRY.slab, H0 = 2640, up = (n: number) => F - n * STEP;
export const LANE = { x0: 300, x1: 1300, floor: F, face: 720, sentry: 1200, spawn: 350, exit: 1262, width: 3600, height: 1700 } as const;
export const LANE2 = { x0: 1420, x1: 2520, floor: F, face: 1640, sentry: 2410, spawn: 1470 } as const;
export const HALL = {
  x0: H0, x1: H0 + 560, floors: [0, 1, 2, 3].map(up), spawn: H0 + 60, top: F - 3 * STEP - 300,
  row: {
    x0: H0, x1: H0 + 560, floors: [0, 1, 2, 3].map(up), looks: true, shuts: true,
    ladders: [[0, 40], [0, 400], [1, 160], [1, 400], [2, 160], [2, 400]].map(([on, x]) => ({ on, x: H0 + x })),
    faces: [{ x: H0 + 280, on: 1 }, { x: H0 + 280, on: 3 }],
    sentries: [{ x: H0 + 470, on: 1, piece: true }, { x: H0 + 90, on: 2, looks: 1, hat: true }, { x: H0 + 470, on: 3, piece: true }],
    pieces: [{ x: H0 + 530, on: 3 }],
    frame: { x: H0 + 190, y: F - 3 * STEP - SENTRY.high - 70, has: 1 },
    out: { x: H0 + 440, top: F - 3 * STEP - 300 },
    back: { x: H0 + 60 },
  } as SentryRow,
} as const;
/** he starts at this one of the three (the door stands at the hall's right: the engine ends the run just past it) */
export type SentryPart = 0 | 1 | 2;
export function sentryToyLayout(_s: Setting, part: SentryPart = 0): DirectLayout {
  const T = LANE, U = LANE2, h = HALL, style = 'moss_stone' as const, roof = F - SENTRY.high, sky = 60;
  const flat = (x0: number, x1: number, face: number): Floor[] => [{ x0, x1: face - 60, y: F, style }, { x0: face + 60, x1, y: F, style }];
  const over = (x0: number, x1: number): Floor => ({ x0, x1, y: roof - 500, thin: 500, style }), wall = (x0: number, x1: number): Floor => ({ x0, x1, y: sky, thin: T.height - sky, style });
  // (a floor of the hall, in two where it has a face)
  const level = (n: number): Floor[] => { const f = h.row.faces.find((q) => q.on === n)?.x, one = (x0: number, x1: number): Floor => ({ x0, x1, y: h.floors[n], thin: SENTRY.slab, style }); return f === undefined ? [one(h.x0, h.x1)] : [one(h.x0, f - 60), one(f + 60, h.x1)]; };
  return {
    width: T.width, height: T.height, spawn: { x: [T.spawn, U.spawn, h.spawn][part], floor: F }, exit: { x: h.x0 + 525, floor: h.top }, gray: true,
    beats: [
      { name: 'over his hat', x0: 0, x1: T.x1, floors: [wall(0, T.x0), ...flat(T.x0, T.x1, T.face), over(T.x0, T.x1)],
        sentries: [{ x0: T.x0, x1: T.x1, floors: [F], faces: [{ x: T.face }], sentries: [{ x: T.sentry, hat: true }], back: { x: T.spawn } }] },
      { name: 'let him come', x0: T.x1, x1: U.x1, floors: [{ x0: T.x1, x1: U.x0, y: F, style }, over(T.x1, U.x0), ...flat(U.x0, U.x1, U.face), over(U.x0, U.x1)], flags: [{ x: U.spawn, floor: F }],
        sentries: [{ x0: U.x0, x1: U.x1, floors: [F], faces: [{ x: U.face }], sentries: [{ x: U.sentry }], back: { x: U.spawn } }] },
      { name: 'the hall', x0: U.x1, x1: T.width, flags: [{ x: h.spawn, floor: F }],
        floors: [{ x0: U.x1, x1: h.x0, y: F, style }, over(U.x1, h.x0), { x0: h.x0, x1: h.x1, y: F, style }, ...level(1), ...level(2), ...level(3), { x0: h.x0 + 370, x1: h.x1, y: h.top, thin: SENTRY.slab, style }, wall(h.x1, T.width)],
        sentries: [h.row as SentryRow] },
    ],
  };
}
