/**
 * ONE-SCREEN ROOMS on toy rows (ENG-W5H; 5-9's pieces: w5Rooms.ts, laid by lay.ts Beat.rooms and Beat.crowd, run by w5Play.ts), DEV only, in
 * no world's list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-58 (`window.__play('5-58')` or `?fixture=rooms`): four rooms, one after the other, each a fall if missed
 *   1 'soft'     a soft floor, a lip of bark, then a gap
 *   2 'crumble'  two crumbling steps up
 *   3 'moon'     a moonflower: a rest, a light-only step, the door
 *   4 'the climb' the tallest a room may be: up and round, a crumbling step, two ledges, the moon steps, the door at the top
 * 5-59 (`?fixture=crowd`): the same rooms, and after them every try at once
 *
 * Read by w5Rooms.test.ts, roomsRow.test.ts, tools/engine/w5hshoot.mjs, tools/engine/w5htoybar.ts.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const ROOMS_TOY = '5-58';
export const CROWD_TOY = '5-59';

const moss = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
const shelf = (x0: number, x1: number, y: number, o: Partial<Floor> = {}): Floor => ({ x0, x1, y, style: 'branch', thin: 26, ...o });

export const ROOMS_ROW = { width: 3500, height: 1400, spawn: 160, exit: 3250, floor: 900, top: 245, crowd: 2760 } as const;
const R1 = { x0: 600, x1: 1040, top: 520, bottom: 940 }, R2 = { x0: 1040, x1: 1480, top: 440, bottom: 900 }, R3 = { x0: 1480, x1: 1920, top: 330, bottom: 790 }, R4 = { x0: 1920, x1: 2360, top: 100, bottom: 700 };

export function roomsToyLayout(_s: Setting, crowd = false): DirectLayout {
  const T = ROOMS_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.top },
    beats: [
      { name: 'A the foot', x0: 0, x1: R1.x0, floors: [moss(0, R1.x0, T.floor)], flags: [{ x: 420, floor: T.floor }] },
      {
        name: '1 soft', ...{ x0: R1.x0, x1: R1.x1 },
        floors: [moss(R1.x0, 745, 900), { ...moss(745, 845, 900), soft: true }, moss(845, 885, 900), moss(955, R1.x1, 860)],
        rooms: [{ id: 'soft', ...R1, door: { x: 660, floor: 900 }, out: { x: 1000, floor: 860 } }],
      },
      {
        name: '2 crumble', x0: R2.x0, x1: R2.x1,
        floors: [moss(R2.x0, 1185, 860), shelf(1225, 1300, 815, { crumble: true }), shelf(1335, 1400, 770, { crumble: true }), moss(1425, R2.x1, 730)],
        rooms: [{ id: 'crumble', ...R2, door: { x: 1100, floor: 860 }, out: { x: 1452, floor: 730 } }],
      },
      {
        name: '3 moon', x0: R3.x0, x1: R3.x1,
        floors: [moss(R3.x0, 1600, 730), moss(1850, R3.x1, 660)],
        moons: [{ x: 1580, floor: 730, pool: { x0: 1490, x1: 1910 }, steps: [{ x: 1660, y: 725, w: 84 }, { x: 1770, y: 695, w: 84, only: 'light' }] }],
        rooms: [{ id: 'moon', ...R3, door: { x: 1525, floor: 730 }, out: { x: 1885, floor: 660 } }],
      },
      {
        name: '4 the climb', x0: R4.x0, x1: R4.x1,
        floors: [
          moss(R4.x0, 2070, 660), shelf(2100, 2200, 605, { crumble: true }), shelf(2235, 2345, 550), shelf(2095, 2190, 495),
          shelf(2280, R4.x1, T.top),
        ],
        moons: [{ x: 2040, floor: 660, pool: { x0: 1925, x1: 2355 }, steps: [{ x: 2020, y: 450, w: 84 }, { x: 2130, y: 393, w: 84 }, { x: 2225, y: 335, w: 84, only: 'light' }] }],
        rooms: [{ id: 'climb', ...R4, door: { x: 1980, floor: 660 }, out: { x: 2320, floor: T.top } }],
      },
      { name: 'B the top', x0: R4.x1, x1: T.width, floors: [moss(R4.x1, T.width, T.top)], flags: [{ x: 2500, floor: T.top }], ...(crowd ? { crowd: { x: T.crowd, floor: T.top, say: 'Look at them all. Look at you.' } } : {}) },
    ],
  };
}
export const crowdToyLayout = (s: Setting): DirectLayout => roomsToyLayout(s, true);
