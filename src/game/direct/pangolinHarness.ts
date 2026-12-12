/**
 * THE PANGOLIN'S LANE, 3-9's pangolin mum on one toy row (ENG-39B B1; predators/world3.ts PANGOLIN_MUM, predators/core.ts sparedPass):
 * `window.__play('3-79')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   A 'the ledge'   the flag, then the floor runs on into her lane
 *   B 'the lane'    she stands at her lane's near end, laid free: as he comes within her engage (far off) she curls and rolls her lane
 *                   to its far end, slow and harmless the first time (it shows him the lane), and is winded there; then she rolls back,
 *                   end to end (PredatorDef.lane), and every roll after hurts: he meets her ball in the lane and jumps it
 *   C 'the bank'    past her lane's far end, out of her reach, a hop up: her PUP lies there (B2, Beat.gives). He picks it up and carries it
 *                   back DOWN to her (his hands full: no jump; while he carries it in her lane she holds, the want kit), and gives it to her
 *                   (a tap by her): she curls round it, calmed, and her wall on the bank lifts; then on up the bank to the exit
 *
 * Read by pangolinLane.test.ts (the real engine, both settings) and tools/inspect/helpBots.ts (castBots' bots on it).
 */
import { WANT_WALL, type DirectLayout, type Setting } from './lay.ts';

export const PANGOLIN_TOY = '3-79';
/** where everything stands: the tests, the bots and the stills read them here */
export const PANGOLIN_ROW = {
  floor: 580, width: 3700, spawn: 140, flag: 400, mum: 1900, lane: [1800, 2800] as const, exit: 3500,
  /** the raised bank past her lane (a hop up), her pup lying on it, and the room the pup is carried in */
  bank: { x: 2950, y: 520 }, pup: 3200, room: [1700, 3400] as const,
  /** her want's wall on the bank (it lifts when she is calmed), under the rock that meets its top */
  wall: 3380, wallH: 110,
} as const;

export function pangolinToyLayout(_setting: Setting): DirectLayout {
  const T = PANGOLIN_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.bank.y },
    beats: [
      { name: 'A the ledge', x0: 0, x1: T.lane[0], floors: [{ x0: 0, x1: T.bank.x, y: T.floor }], flags: [{ x: T.flag, floor: T.floor }] },
      {
        name: 'B the lane', x0: T.lane[0], x1: T.lane[1],
        // (her want (wants/kinds.ts PANGOLIN_MUM_WANT): her body rolls her lane; her pup carried into it, she holds; given, she is calmed
        //  and the wall on the bank lifts)
        wants: [{ id: 'mum', kind: 'pangolinMum', x: T.mum, floor: T.floor, facing: 1, lane: { x0: T.lane[0], x1: T.lane[1] }, opens: { x: T.wall, floor: T.bank.y, h: T.wallH } }],
      },
      {
        name: 'C the bank', x0: T.lane[1], x1: T.width,
        floors: [
          { x0: T.bank.x, x1: T.width, y: T.bank.y },
          // (the rock over her wall: its face flush with the wall's near side, its foot meeting the wall's top)
          { x0: T.wall - WANT_WALL.w / 2, x1: T.width, y: 0, thin: T.bank.y - T.wallH, style: 'moss_stone' },
        ],
        gives: [{ id: 'mum', item: 'pup', at: { x: T.pup, floor: T.bank.y }, to: { x: T.mum, floor: T.floor }, x0: T.room[0], x1: T.room[1] }],
      },
    ],
  };
}
