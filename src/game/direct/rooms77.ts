/**
 * 7-7's six rooms, DRAWN AND SOLVED BY DIRECT-54 (t-direct-54 af15ed1b6, reference/qa-reports/DIRECT-77/rooms.json; the solver is models/edges.py there), copied as they stand by a
 * script: x from the room's left end, heights over its floor. `keeps`: every arrangement the room can still be done from. `way`: the right rows, for the tests. `next`: from each of them, the stone
 * that is next and which way (his next.json, 06ee3ceb6). The vines are
 * ENG-W6HERD's, one or more a ledge. Room 1's hangs at the left end by DIRECT-62: he comes up beside the
 * stone's wrong side first, and hears the laugh. Room 4 is the little one's run now (the lead, 12-23; SCOUT-W7's numbers, ENG-W6HERD's `runs`): one lean a floor, no pit, every
 * edge leads home; DIRECT-54's own room 4 is in his file. Laid by brinkLay.ts layRoom.
 */
import type { BrinkRoom } from './brinkLay.ts';

export interface Way77 { stone: string; mid: number; up: number; to: 1 | -1 }
export const ROOMS_77: ReadonlyArray<BrinkRoom & { way: readonly Way77[] }> = [
  {
    n: '1', w: 640, floors: [[0, 640, 0], [160, 560, 240, 40]],
    stones: [{ id: 'little', mid: 360, up: 240, size: 52, little: true }], hollow: [40, 0], vines: [[136, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'little', mid: 360, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 0, to: -1 }],
    keeps: ['L120,0', 'L200,0', 'L200,240', 'L280,0', 'L280,240', 'L360,0', 'L360,240', 'L40,0', 'L440,0', 'L440,240', 'L520,0'],
    next: { 'L120,0': ['L120,0', -1], 'L200,0': ['L200,0', -1], 'L280,0': ['L280,0', -1], 'L360,0': ['L360,0', -1], 'L440,0': ['L440,0', -1], 'L520,0': ['L520,0', -1], 'L360,240': ['L360,240', -1], 'L440,240': ['L440,240', -1], 'L280,240': ['L280,240', -1], 'L200,240': ['L200,240', -1] },
  }, // 1 two edges
  {
    n: '2', w: 640, floors: [[0, 320, 0], [400, 640, 0], [0, 320, 240, 40], [320, 400, -80]],
    stones: [{ id: 'little', mid: 120, up: 240, size: 52, little: true }, { id: 'big1', mid: 440, up: 0, size: 80 }], hollow: [600, 0], vines: [[-24, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'little', mid: 120, up: 240, to: 1 }, { stone: 'little', mid: 360, up: 0, to: 1 }],
    keeps: ['L120,0 S360,-80', 'L120,240 S360,-80', 'L120,240 S440,0', 'L200,0 S360,-80', 'L200,240 S360,-80', 'L200,240 S440,0', 'L280,0 S360,-80', 'L280,240 S360,-80', 'L280,240 S440,0', 'L360,0 S360,-80', 'L440,0 S360,-80', 'L520,0 S360,-80', 'L600,0 S360,-80'],
    next: { 'L360,0 S360,-80': ['L360,0', 1], 'L440,0 S360,-80': ['L440,0', 1], 'L520,0 S360,-80': ['L520,0', 1], 'L280,0 S360,-80': ['L280,0', 1], 'L200,0 S360,-80': ['L200,0', 1], 'L120,0 S360,-80': ['L120,0', 1], 'L120,240 S360,-80': ['L120,240', 1], 'L200,240 S360,-80': ['L200,240', 1], 'L280,240 S360,-80': ['L280,240', 1], 'L120,240 S440,0': ['S440,0', -1], 'L200,240 S440,0': ['S440,0', -1], 'L280,240 S440,0': ['S440,0', -1] },
  }, // 2 a floor
  {
    n: '3', w: 640, floors: [[80, 160, -80], [400, 480, -80], [0, 80, 0], [160, 400, 0], [480, 640, 0], [240, 640, 240, 40]],
    stones: [{ id: 'little', mid: 520, up: 240, size: 52, little: true }, { id: 'big1', mid: 360, up: 240, size: 80 }], hollow: [440, -80], vines: [[216, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 360, up: 240, to: -1 }, { stone: 'big', mid: 200, up: 0, to: -1 }, { stone: 'little', mid: 520, up: 240, to: -1 }, { stone: 'little', mid: 200, up: 0, to: 1 }],
    keeps: ['L120,0 S120,-80', 'L200,0 S120,-80', 'L280,0 S120,-80', 'L280,240 S120,-80', 'L280,240 S200,0', 'L360,0 S120,-80', 'L360,240 S120,-80', 'L360,240 S200,0', 'L440,-80 S120,-80', 'L440,240 S120,-80', 'L440,240 S200,0', 'L440,240 S280,240', 'L520,240 S120,-80', 'L520,240 S200,0', 'L520,240 S280,240', 'L520,240 S360,240'],
    next: { 'L200,0 S120,-80': ['L200,0', 1], 'L280,0 S120,-80': ['L280,0', 1], 'L360,0 S120,-80': ['L360,0', 1], 'L120,0 S120,-80': ['L120,0', 1], 'L520,240 S120,-80': ['L520,240', -1], 'L440,240 S120,-80': ['L440,240', -1], 'L360,240 S120,-80': ['L360,240', -1], 'L280,240 S120,-80': ['L280,240', -1], 'L520,240 S200,0': ['S200,0', -1], 'L440,240 S200,0': ['S200,0', -1], 'L360,240 S200,0': ['S200,0', -1], 'L280,240 S200,0': ['S200,0', -1], 'L520,240 S360,240': ['S360,240', -1], 'L520,240 S280,240': ['S280,240', -1], 'L440,240 S280,240': ['S280,240', -1] },
  }, // 3 on his back
  {
    n: '4', w: 720, runs: true, floors: [[0, 720, 0], [160, 320, 240, 40], [320, 560, 480, 40]],
    stones: [{ id: 'little', mid: 440, up: 480, size: 52, little: true }], hollow: [40, 0], vines: [[136, 240, 0], [296, 480, 240]], enter: 0, out: 0,
    way: [{ stone: 'little', mid: 440, up: 480, to: -1 }, { stone: 'little', mid: 280, up: 240, to: 1 }, { stone: 'little', mid: 360, up: 0, to: -1 }],
    keeps: ['L120,0', 'L280,240', 'L360,0', 'L40,0', 'L440,480', 'L600,0'],
    next: { 'L440,480': ['L440,480', -1], 'L280,240': ['L280,240', 1], 'L360,0': ['L360,0', -1], 'L120,0': ['L120,0', -1], 'L600,0': ['L600,0', -1] },
  }, // 4 he goes alone
  {
    n: '5', w: 640, floors: [[320, 400, -80], [0, 320, 0], [400, 640, 0], [400, 640, 240, 40], [0, 400, 480, 40]],
    stones: [{ id: 'little', mid: 120, up: 480, size: 52, little: true }, { id: 'big1', mid: 280, up: 480, size: 80 }], hollow: [40, 0], vines: [[424, 480, 240], [376, 240, -80], [-24, 480, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 280, up: 480, to: 1 }, { stone: 'big', mid: 440, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 480, to: 1 }, { stone: 'little', mid: 440, up: 240, to: -1 }, { stone: 'little', mid: 360, up: 0, to: -1 }],
    keeps: ['L120,0 S360,-80', 'L120,480 S280,480', 'L120,480 S360,-80', 'L120,480 S360,480', 'L120,480 S440,240', 'L200,0 S360,-80', 'L200,480 S360,-80', 'L200,480 S360,480', 'L200,480 S440,240', 'L280,0 S360,-80', 'L280,480 S360,-80', 'L280,480 S440,240', 'L360,0 S360,-80', 'L360,480 S360,-80', 'L360,480 S440,240', 'L40,0 S360,-80', 'L440,0 S360,-80', 'L440,240 S360,-80', 'L520,0 S360,-80'],
    next: { 'L360,0 S360,-80': ['L360,0', -1], 'L440,0 S360,-80': ['L440,0', -1], 'L520,0 S360,-80': ['L520,0', -1], 'L280,0 S360,-80': ['L280,0', -1], 'L200,0 S360,-80': ['L200,0', -1], 'L120,0 S360,-80': ['L120,0', -1], 'L440,240 S360,-80': ['L440,240', -1], 'L120,480 S360,-80': ['L120,480', 1], 'L200,480 S360,-80': ['L200,480', 1], 'L280,480 S360,-80': ['L280,480', 1], 'L360,480 S360,-80': ['L360,480', 1], 'L120,480 S440,240': ['S440,240', -1], 'L200,480 S440,240': ['S440,240', -1], 'L280,480 S440,240': ['S440,240', -1], 'L360,480 S440,240': ['S440,240', -1], 'L120,480 S280,480': ['S280,480', 1], 'L120,480 S360,480': ['S360,480', 1], 'L200,480 S360,480': ['S360,480', 1] },
  }, // 5 the whole road
  {
    n: '6', w: 640, floors: [[80, 160, -80], [240, 320, -80], [0, 80, 0], [160, 240, 0], [320, 640, 0], [160, 400, 240, 40]],
    stones: [{ id: 'little', mid: 200, up: 240, size: 52, little: true }, { id: 'big1', mid: 360, up: 240, size: 80 }, { id: 'big2', mid: 440, up: 0, size: 80 }], hollow: [40, 0], vines: [[424, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'big', mid: 360, up: 240, to: 1 }, { stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'little', mid: 200, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 0, to: -1 }],
    keeps: ['L120,0 S120,-80 S280,-80', 'L200,0 S120,-80 S280,-80', 'L200,240 S120,-80 S280,-80', 'L200,240 S200,0 S280,-80', 'L200,240 S280,-80 S280,0', 'L200,240 S280,-80 S360,0', 'L200,240 S280,-80 S360,240', 'L200,240 S280,-80 S440,0', 'L200,240 S280,-80 S520,0', 'L200,240 S360,0 S360,240', 'L200,240 S360,240 S440,0', 'L200,240 S360,240 S520,0', 'L280,0 S120,-80 S280,-80', 'L360,0 S120,-80 S280,-80', 'L40,0 S120,-80 S280,-80', 'L440,0 S120,-80 S280,-80', 'L520,0 S120,-80 S280,-80'],
    next: { 'L120,0 S120,-80 S280,-80': ['L120,0', -1], 'L200,0 S120,-80 S280,-80': ['L200,0', -1], 'L280,0 S120,-80 S280,-80': ['L280,0', -1], 'L360,0 S120,-80 S280,-80': ['L360,0', -1], 'L440,0 S120,-80 S280,-80': ['L440,0', -1], 'L520,0 S120,-80 S280,-80': ['L520,0', -1], 'L200,240 S120,-80 S280,-80': ['L200,240', -1], 'L200,240 S280,-80 S440,0': ['S440,0', -1], 'L200,240 S280,-80 S520,0': ['S520,0', -1], 'L200,240 S280,-80 S360,0': ['S360,0', -1], 'L200,240 S280,-80 S280,0': ['S280,0', -1], 'L200,240 S200,0 S280,-80': ['S200,0', -1], 'L200,240 S280,-80 S360,240': ['S360,240', 1], 'L200,240 S360,240 S440,0': ['S440,0', -1], 'L200,240 S360,240 S520,0': ['S520,0', -1], 'L200,240 S360,0 S360,240': ['S360,0', -1] },
  }, // 6 the other way
];
/** THE SLOPE, the level's one catch: it gets away from his hands, and he has to be ahead of it */
export const SLOPE_77: BrinkRoom = { n: 'slope', w: 960, floors: [[0, 240, 160], [720, 960, 0]], slope: [240, 720, 160, 0], stones: [{ id: 'little', mid: 120, up: 160, size: 52, little: true }], hollow: [760, 0], enter: 160, out: 0 };
/** the slope, and behind its wall the long way down to THE ARMS (SCOUT-W7's w7-7-arms): the level's end */
export const ARMS_77: BrinkRoom = { ...SLOPE_77, n: 'arms', arms: { long: 960, down: 120, flat: 260, word: 'NOT' }, out: 0 };
