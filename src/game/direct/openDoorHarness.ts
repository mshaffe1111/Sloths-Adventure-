/**
 * 7-1's BEATS 1 TO 7 IN GRAY on one toy row (ENG-STEPFOOT; DIRECT-62's plan, reference/design/v2/w7-1-plan.md, its numbers from w7-1-model/clock.mjs): `window.__play('7-79')`, DEV
 * only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts). Flat gray, no words, nothing that hurts. Beats 8 and 9: crackHarness.ts.
 *
 *   1 'the first door'       a doorstep that is a toe, a petal 200 back (he starts between the two: he would have it already, coming past it); what he trod on answers behind him
 *   2 'the first wait'       a face on a block, three broken pillars, its gate 300 on
 *   3 'a crack gives'        a cracked tile over a step 40 down, plain stone of the same size beside it
 *   4 'the third law, used'  cracked, cracked, plain, cracked over a shaft; its floor leads back and up through the road
 *   5 'along the light'      a face, one hop, its gate 700 on
 *   6 'which one first?'     two faces, two gates in a row, the FAR gate's face the first he comes to
 *   7 'by accident'          a cracked tile he must cross, a face under it, a shut gate 240 on
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { FaceRow } from '../faceStone.ts';

export const OPEN_DOOR_TOY = '7-79';
export const SEVEN = {
  floor: 900, spawn: 500, up: 40, tall: 200, lintel: 420,
  one: { petal: 410, toe: 610, door: 790 },
  two: { face: 1180, hops: [1284, 1354, 1424], hopW: 34, hopH: 58, gate: 1500 },
  three: { crack: [1760, 1880], step: 40 },
  four: { tiles: [2220, 2330, 2440, 2550, 2660], deep: 180, back: 2020, ledge: 95, home: 2180 },
  five: { face: 2900, hop: 3260, gate: 3600 },
  six: { /** the stone over the first gate */ over: 70, far: 3900, near: 4030, nearGate: 4300, out: [4420, 4490], hop: 4640, farGate: 4900 },
  seven: { crack: [5080, 5200], deep: 170, gate: 5440 },
  exit: 5640, width: 5760,
} as const;

export function openDoorLayout(_s: Setting): DirectLayout {
  const T = SEVEN, F = T.floor, w = 36, rise = T.tall - 26, foot = F + 58;
  const ground = (x0: number, x1: number): Floor => ({ x0, x1, y: F, style: 'moss_stone' });
  const block = (x: number, wide: number, up: number): Floor => ({ x0: x - wide / 2, x1: x + wide / 2, y: F - up, style: 'moss_stone', thin: up });
  // (over every gate plain stone, to where no jump gets)
  const lintel = (x: number): Floor => ({ x0: x - w / 2, x1: x + w / 2, y: F - T.tall - T.lintel, style: 'moss_stone', thin: T.lintel });
  const face = (x: number, gate: number, o: { up?: number; floor?: number; line?: number } = {}): FaceRow => {
    const fy = o.floor ?? F, y = (o.line ?? 0) + Math.max(foot, fy + 58);
    return { x, floor: fy, ...(o.up ? { up: o.up } : {}), rise, answer: { x: gate, floor: F, w, gate: T.tall }, groove: [{ x: x + 60, y: fy + 58 }, ...(y > fy + 58 ? [{ x: x + 60, y }] : []), { x: gate, y }, { x: gate, y: F + 4 }] };
  };
  const [k0, k1] = T.three.crack, [s0, s1] = T.seven.crack, four = T.four.tiles, end = four[4], back = T.four.back;
  return {
    width: T.width, height: F + 420, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [
      { name: '1 the first door', x0: 0, x1: 960, floors: [ground(0, k0)], greatDoor: { x: T.one.door, floor: F, toe: T.one.toe, back: 240 }, petals: [{ x: T.one.petal, floor: F, n: 1 }] },
      {
        name: '2 the first wait', x0: 960, x1: 1640, flags: [{ x: 1600, floor: F }],
        floors: [...T.two.hops.map((x) => block(x, T.two.hopW, T.two.hopH)), lintel(T.two.gate)], faces: [face(T.two.face, T.two.gate, { up: T.up })],
      },
      {
        name: '3 a crack gives', x0: 1640, x1: 2000,
        floors: [{ x0: k0, x1: k1, y: F + T.three.step, style: 'moss_stone' }, ground(k1, back)], cracks: [{ x0: k0, x1: k1, y: F, lands: F + T.three.step }],
      },
      {
        name: '4 the third law, used', x0: 2000, x1: 2760,
        floors: [
          // (the shaft, its way back under the road, a ledge, and up through the road, which is thin there)
          { x0: back, x1: end, y: F + T.four.deep, style: 'moss_stone' }, { x0: back, x1: back + 90, y: F + T.four.deep - T.four.ledge, style: 'moss_stone', thin: 24 }, { x0: back, x1: four[0], y: F, style: 'moss_stone', thin: 24 },
          { x0: four[2], x1: four[3], y: F, style: 'moss_stone', thin: 24 }, ground(end, s0),
        ],
        cracks: ([0, 1, 3] as const).map((k) => ({ x0: four[k], x1: four[k + 1], y: F, lands: F + T.four.deep, home: { x: T.four.home, y: F } })),
      },
      { name: '5 along the light', x0: 2760, x1: 3700, floors: [block(T.five.hop, 40, 56), lintel(T.five.gate)], faces: [face(T.five.face, T.five.gate)] },
      {
        name: '6 which one first?', x0: 3700, x1: 5000, flags: [{ x: 3740, floor: F }], petals: [{ x: 4370, floor: F, n: 1 }],
        // (between the two gates he can always get out: a step, and over the first gate's stone, which is low here; nothing on its other side to climb it by)
        floors: [
          { x0: T.six.nearGate - w / 2, x1: T.six.nearGate + w / 2, y: F - T.tall - T.six.over, style: 'moss_stone', thin: T.six.over }, block((T.six.out[0] + T.six.out[1]) / 2, T.six.out[1] - T.six.out[0], 100),
          block(T.six.hop, 40, 56), lintel(T.six.farGate),
        ],
        faces: [face(T.six.far, T.six.farGate, { up: T.up, line: 30 }), face(T.six.near, T.six.nearGate, { up: T.up })],
      },
      {
        name: '7 by accident', x0: 5000, x1: T.width, floors: [{ x0: s0, x1: s1, y: F + T.seven.deep, style: 'moss_stone' }, ground(s1, T.width), lintel(T.seven.gate)],
        faces: [{ ...face((s0 + s1) / 2, T.seven.gate, { floor: F + T.seven.deep }), w: 110 }], cracks: [{ x0: s0, x1: s1, y: F, lands: F + T.seven.deep }],
      },
    ],
  };
}
