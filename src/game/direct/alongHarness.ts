/**
 * WHOEVER WAKES COMES ALONG, the first of Matt's three ideas for 7-5, as a gray toy (ENG-W7SENTRY; SCOUT-W7's plan w7-toys.md part 2; sentryMan.ts, heavyHall.ts): `window.__play('7-95')`
 * or `?fixture=along`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No hearts to lose, no way to be stuck.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { HEAVY, type HeavyRow } from '../heavyHall.ts';

export const ALONG_TOY = '7-95';
const F = 800;
export const ALONG = { floor: F, one: 480, dusty: 650, two: 1130, cracks: [[840, 950], [1330, 1440], [1560, 1670]] as const, plate: [1850, 1965] as const, door: 1980, width: 3300 } as const;
export const ALONG_ROW: HeavyRow = {
  cracks: ALONG.cracks.map(([x0, x1]) => ({ x0, x1, floor: F })), plate: { x0: ALONG.plate[0], x1: ALONG.plate[1], floor: F }, door: ALONG.door,
  words: { moss: 'Good afternoon. Don\'t get up.', keep: 'Keep going. They\'re right behind me.', two: 'It wants two of them.' },
};
export function alongToyLayout(_s: Setting): DirectLayout {
  const A = ALONG, style = 'moss_stone' as const, edges = [0, ...A.cracks.flat(), A.width], blocks = [0, 2, 4, 6].map((i) => ({ x0: edges[i], x1: edges[i + 1], y: F, style }));
  return {
    width: A.width, height: 1300, spawn: { x: 160, floor: F }, exit: { x: 3150, floor: F }, gray: true,
    beats: [{
      name: 'whoever wakes', x0: 0, x1: A.width, floors: [...blocks, ...A.cracks.map(([x0, x1]) => ({ x0, x1, y: F + HEAVY.deep, style }))], heavy: ALONG_ROW,
      sentries: [
        { x: A.one, floor: F, looks: 1, flower: true, comes: true, id: 'first' }, { x: A.dusty, floor: F, dust: 2, looks: 1, gift: 1, rolls: 50, byFriend: true, id: 'dusty' }, { x: A.two, floor: F, looks: 1, comes: true, byFriend: true, id: 'second' },
      ],
    }],
  };
}
