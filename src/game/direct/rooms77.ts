/**
 * 7-7's six rooms, DRAWN AND SOLVED BY DIRECT-54 (t-direct-54 80923b4cd, reference/qa-reports/DIRECT-77/rooms.json; the solver is models/edges.py there), copied as they stand by a
 * script: x from the room's left end, heights over its floor. `keeps`: every arrangement the room can still be done from. `way`: the right rows, for the tests. The vines are
 * ENG-W6HERD's, one or more a ledge. Laid by brinkHarness.ts.
 */
import type { BrinkRoom } from './brinkHarness.ts';

export interface Way77 { stone: string; mid: number; up: number; to: 1 | -1 }
export const ROOMS_77: ReadonlyArray<BrinkRoom & { way: readonly Way77[] }> = [
  {
    n: '1', w: 640, floors: [[0, 640, 0], [160, 560, 240, 40]],
    stones: [{ id: 'little', mid: 360, up: 240, size: 52, little: true }], hollow: [40, 0], vines: [[584, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'little', mid: 360, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 0, to: -1 }],
    keeps: ['L120,0', 'L200,0', 'L200,240', 'L280,0', 'L280,240', 'L360,0', 'L360,240', 'L40,0', 'L440,0', 'L440,240', 'L520,0'],
  }, // 1 two edges
  {
    n: '2', w: 640, floors: [[0, 320, 0], [400, 640, 0], [0, 320, 240, 40], [320, 400, -80]],
    stones: [{ id: 'little', mid: 120, up: 240, size: 52, little: true }, { id: 'big1', mid: 440, up: 0, size: 80 }], hollow: [600, 0], vines: [[-24, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'little', mid: 120, up: 240, to: 1 }, { stone: 'little', mid: 360, up: 0, to: 1 }],
    keeps: ['L120,0 S360,-80', 'L120,240 S360,-80', 'L120,240 S440,0', 'L200,0 S360,-80', 'L200,240 S360,-80', 'L200,240 S440,0', 'L280,0 S360,-80', 'L280,240 S360,-80', 'L280,240 S440,0', 'L360,0 S360,-80', 'L440,0 S360,-80', 'L520,0 S360,-80', 'L600,0 S360,-80'],
  }, // 2 a floor
  {
    n: '3', w: 640, floors: [[80, 160, -80], [400, 480, -80], [0, 80, 0], [160, 400, 0], [480, 640, 0], [240, 640, 240, 40]],
    stones: [{ id: 'little', mid: 520, up: 240, size: 52, little: true }, { id: 'big1', mid: 360, up: 240, size: 80 }], hollow: [440, -80], vines: [[216, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 360, up: 240, to: -1 }, { stone: 'big', mid: 200, up: 0, to: -1 }, { stone: 'little', mid: 520, up: 240, to: -1 }, { stone: 'little', mid: 200, up: 0, to: 1 }],
    keeps: ['L120,0 S120,-80', 'L200,0 S120,-80', 'L280,0 S120,-80', 'L280,240 S120,-80', 'L280,240 S200,0', 'L360,0 S120,-80', 'L360,240 S120,-80', 'L360,240 S200,0', 'L440,-80 S120,-80', 'L440,240 S120,-80', 'L440,240 S200,0', 'L440,240 S280,240', 'L520,240 S120,-80', 'L520,240 S200,0', 'L520,240 S280,240', 'L520,240 S360,240'],
  }, // 3 on his back
  {
    n: '4', w: 640, floors: [[560, 640, -80], [0, 560, 0], [80, 320, 240, 40], [320, 560, 480, 40]],
    stones: [{ id: 'little', mid: 440, up: 480, size: 52, little: true }], hollow: [200, 0], vines: [[56, 240, 0], [296, 480, 240]], enter: 0, out: 0,
    way: [{ stone: 'little', mid: 440, up: 480, to: -1 }, { stone: 'little', mid: 280, up: 240, to: 1 }, { stone: 'little', mid: 360, up: 0, to: -1 }],
    keeps: ['L200,0', 'L280,0', 'L280,240', 'L360,0', 'L360,480', 'L440,0', 'L440,480'],
  }, // 4 he goes alone
  {
    n: '5', w: 640, floors: [[80, 160, -80], [240, 320, -80], [0, 80, 0], [160, 240, 0], [320, 640, 0], [160, 400, 240, 40]],
    stones: [{ id: 'little', mid: 200, up: 240, size: 52, little: true }, { id: 'big1', mid: 360, up: 240, size: 80 }, { id: 'big2', mid: 440, up: 0, size: 80 }], hollow: [40, 0], vines: [[424, 240, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'big', mid: 360, up: 240, to: 1 }, { stone: 'big', mid: 440, up: 0, to: -1 }, { stone: 'little', mid: 200, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 0, to: -1 }],
    keeps: ['L120,0 S120,-80 S280,-80', 'L200,0 S120,-80 S280,-80', 'L200,240 S120,-80 S280,-80', 'L200,240 S200,0 S280,-80', 'L200,240 S280,-80 S280,0', 'L200,240 S280,-80 S360,0', 'L200,240 S280,-80 S360,240', 'L200,240 S280,-80 S440,0', 'L200,240 S280,-80 S520,0', 'L200,240 S360,0 S360,240', 'L200,240 S360,240 S440,0', 'L200,240 S360,240 S520,0', 'L280,0 S120,-80 S280,-80', 'L360,0 S120,-80 S280,-80', 'L40,0 S120,-80 S280,-80', 'L440,0 S120,-80 S280,-80', 'L520,0 S120,-80 S280,-80'],
  }, // 5 the other way
  {
    n: '6', w: 640, floors: [[80, 160, -80], [320, 400, -80], [0, 80, 0], [160, 320, 0], [400, 640, 0], [400, 640, 240, 40], [0, 400, 480, 40]],
    stones: [{ id: 'little', mid: 120, up: 480, size: 52, little: true }, { id: 'big1', mid: 280, up: 480, size: 80 }, { id: 'big2', mid: 520, up: 240, size: 80 }], hollow: [40, 0], vines: [[376, 240, -80], [-24, 480, 0]], enter: 0, out: 0,
    way: [{ stone: 'big', mid: 520, up: 240, to: -1 }, { stone: 'big', mid: 280, up: 480, to: 1 }, { stone: 'big', mid: 440, up: 240, to: -1 }, { stone: 'little', mid: 120, up: 480, to: 1 }, { stone: 'big', mid: 360, up: 0, to: -1 }, { stone: 'little', mid: 440, up: 240, to: -1 }, { stone: 'little', mid: 360, up: 0, to: -1 }],
    keeps: ['L120,0 S120,-80 S360,-80', 'L120,480 S120,-80 S360,-80', 'L120,480 S200,0 S360,-80', 'L120,480 S280,0 S360,-80', 'L120,480 S280,480 S360,-80', 'L120,480 S280,480 S440,240', 'L120,480 S280,480 S520,240', 'L120,480 S360,-80 S360,0', 'L120,480 S360,-80 S360,480', 'L120,480 S360,-80 S440,0', 'L120,480 S360,-80 S440,240', 'L120,480 S360,-80 S520,0', 'L120,480 S360,480 S440,240', 'L120,480 S360,480 S520,240', 'L200,0 S120,-80 S360,-80', 'L200,480 S120,-80 S360,-80', 'L200,480 S200,0 S360,-80', 'L200,480 S280,0 S360,-80', 'L200,480 S360,-80 S360,0', 'L200,480 S360,-80 S360,480', 'L200,480 S360,-80 S440,0', 'L200,480 S360,-80 S440,240', 'L200,480 S360,-80 S520,0', 'L200,480 S360,480 S440,240', 'L200,480 S360,480 S520,240', 'L280,0 S120,-80 S360,-80', 'L280,480 S120,-80 S360,-80', 'L280,480 S200,0 S360,-80', 'L280,480 S280,0 S360,-80', 'L280,480 S360,-80 S360,0', 'L280,480 S360,-80 S440,0', 'L280,480 S360,-80 S440,240', 'L280,480 S360,-80 S520,0', 'L360,0 S120,-80 S360,-80', 'L360,0 S200,0 S360,-80', 'L360,480 S120,-80 S360,-80', 'L360,480 S200,0 S360,-80', 'L360,480 S280,0 S360,-80', 'L360,480 S360,-80 S360,0', 'L360,480 S360,-80 S440,0', 'L360,480 S360,-80 S440,240', 'L360,480 S360,-80 S520,0', 'L40,0 S120,-80 S360,-80', 'L440,0 S120,-80 S360,-80', 'L440,0 S200,0 S360,-80', 'L440,240 S120,-80 S360,-80', 'L440,240 S200,0 S360,-80', 'L440,240 S280,0 S360,-80', 'L440,240 S360,-80 S360,0', 'L440,240 S360,-80 S440,0', 'L440,240 S360,-80 S520,0', 'L520,0 S120,-80 S360,-80', 'L520,0 S200,0 S360,-80'],
  }, // 6 the whole road
];
