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

/** THREE ROOMS OF IT, as 7-5 lays them (DIRECT-63's asks, 12-23): a door for one friend, who comes on through it; their own way round a hole he has to leap, and a door for two; a door for three,
 *  and there they stay */
export const ROOMS = { floor: F, one: 480, two: 1200, three: 2500, hole: [1490, 1690], way: { x0: 1420, x1: 1790, floor: F }, crack: [2700, 2810], doors: [775, 2125, 3170], width: 4200 } as const;
export function alongRoomsLayout(_s: Setting): DirectLayout {
  const A = ROOMS, style = 'moss_stone' as const, words = ALONG_ROW.words, at = (x: number, w: number) => ({ x0: x, x1: x + w, y: F, style }), plate = (door: number, w: number) => ({ x0: door - 15 - w, x1: door - 15, floor: F });
  return {
    width: A.width, height: 1300, spawn: { x: 160, floor: F }, exit: { x: 4050, floor: F }, gray: true,
    beats: [
      { name: 'one friend', x0: 0, x1: 1000, floors: [at(0, 1000)], heavy: { cracks: [], plate: plate(A.doors[0], 60), door: A.doors[0], wants: 1, goOn: true, words }, sentries: [{ x: A.one, floor: F, flower: true, comes: true, id: 'first' }] },
      { name: 'two, and a hole', x0: 1000, x1: 2300, floors: [at(1000, 490), at(1690, 610), { x0: 1490, x1: 1690, y: F + 160, style }], ways: [A.way], heavy: { cracks: [], plate: plate(A.doors[1], 110), door: A.doors[1], goOn: true, words }, sentries: [{ x: A.two, floor: F, comes: true, byFriend: true, id: 'second' }] },
      { name: 'three', x0: 2300, x1: A.width, floors: [at(2300, 400), { x0: 2700, x1: 2810, y: F + HEAVY.deep, style }, at(2810, A.width - 2810)], heavy: { cracks: [{ x0: 2700, x1: 2810, floor: F }], plate: plate(A.doors[2], 155), door: A.doors[2], wants: 3, words }, sentries: [{ x: A.three, floor: F, comes: true, byFriend: true, id: 'third' }] },
    ],
  };
}
