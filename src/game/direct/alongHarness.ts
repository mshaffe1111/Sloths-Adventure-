/**
 * WHOEVER WAKES COMES ALONG, the first of Matt's three ideas for 7-5, as a gray toy (ENG-W7SENTRY; SCOUT-W7's plan w7-toys.md part 2; sentryMan.ts, heavyHall.ts): `window.__play('7-95')`
 * or `?fixture=along`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No hearts to lose, no way to be stuck.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { HEAVY, type HeavyRow } from '../heavyHall.ts';

export const ALONG_TOY = '7-95';
const F = 800;
/** one friend on one tile; a row of two with him; the third sleeper; a row of three with both of them: ONE AT A TIME (the lead, 12-23) */
export const ALONG = { floor: F, one: 480, dusty: 650, two: 1650, cracks: [[840, 950], [1130, 1240], [1360, 1470], [1850, 1960], [2080, 2190], [2310, 2420]] as const, plate: [2590, 2705] as const, door: 2720, width: 4100 } as const;
export const ALONG_ROW: HeavyRow = {
  cracks: ALONG.cracks.map(([x0, x1]) => ({ x0, x1, floor: F })), plate: { x0: ALONG.plate[0], x1: ALONG.plate[1], floor: F }, door: ALONG.door,
  words: { moss: 'Good afternoon. Don\'t get up.', two: 'It wants two of them.' },
};
export function alongToyLayout(_s: Setting): DirectLayout {
  const A = ALONG, style = 'moss_stone' as const, edges = [0, ...A.cracks.flat(), A.width], blocks = A.cracks.map((_, i) => i * 2).concat(A.cracks.length * 2).map((i) => ({ x0: edges[i], x1: edges[i + 1], y: F, style }));
  return {
    width: A.width, height: 1300, spawn: { x: 160, floor: F }, exit: { x: 3950, floor: F }, gray: true,
    beats: [{
      name: 'whoever wakes', x0: 0, x1: A.width, floors: [...blocks, ...A.cracks.map(([x0, x1]) => ({ x0, x1, y: F + HEAVY.deep, style }))], heavy: ALONG_ROW,
      sentries: [
        { x: A.one, floor: F, looks: 1, flower: true, comes: true, id: 'first' }, { x: A.dusty, floor: F, dust: 2, looks: 1, gift: 1, rolls: 50, byFriend: true, id: 'dusty' }, { x: A.two, floor: F, looks: 1, comes: true, byFriend: true, id: 'second' },
      ],
    }],
  };
}
