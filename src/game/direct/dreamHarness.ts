/**
 * TWO WORLDS ON ONE TREE, GRAY (8-2; dream.ts, pieces/dreamPiece.ts): `window.__play('8-60')`, `?fixture=dream`, or its own page (tools/testlink/build.py --toy w82); in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts).
 *
 *   door    the one thing alone: he hangs over a drop he cannot cross, lets go, and stands on a bough that was a line; the next bloom wakes him on the far side
 *   road    all of it. THE TAPIR lies in the only way through a trunk. Asleep it is up, and he goes through; he wakes, and it lies under him: a step to a ledge too high. Then a gap with a stump
 *           in the middle, too low, and two flowers to wake at: under the first is a twig that leads nowhere, under the second the stump. The last flower is a beetle's
 *   hill    the beetle's dream alone
 */
import { DREAM, type Bough, type DreamRow } from '../dream.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const DREAM_TOY = '8-60';
export type DreamWay = 'door' | 'road' | 'hill';
const DOOR: DreamRow = {
  both: [[0, 0, 60, 2000]],
  awake: [[60, 700, 440], [1370, 690, 780]],
  dream: [[560, 740, 320], [940, 660, 330]],
  blooms: [{ x: 690, y: 560 }, { x: 1410, y: 530 }],
  opens: 0,
  mist: 1250,
};
/** the hill's place: his own picture, this many px to one of its own */
const K = 6.4, HX = 4730, HY = 740 - 160 * K, on = (x: number, y: number, w: number): Bough => [Math.round(HX + x * K - w / 2), Math.round(HY + y * K), w];
const ROAD: DreamRow = {
  both: [[0, -900, 60, 3000], /* the trunk with the way through it */ [2280, -900, 320, 1440], [2280, 690, 320, 1500]],
  awake: [
    [60, 700, 440], [1370, 690, 910],
    /* past the trunk: low ground, and a ledge too high */ [2600, 900, 900], [3500, 660, 420, 1500],
    /* the gap: a twig that leads nowhere, a stump, and the far side */ [4030, 900, 150], [4400, 860, 130, 1300], [4780, 640, 920, 1500],
  ],
  dream: [
    [560, 740, 320], [940, 660, 330], [2040, 690, 240],
    /* up through the crown, and down to its flower */ [2690, 610, 190], [2960, 520, 180], [3150, 660, 170], [3330, 830, 150],
    /* over the gap */ [3600, 690, 300], [3990, 610, 210], [4390, 810, 150],
  ],
  blooms: [{ x: 690, y: 560 }, { x: 1410, y: 530 }, { x: 2150, y: 500 }, { x: 3405, y: 610 }, { x: 3720, y: 470 }, { x: 4105, y: 420 }, { x: 4465, y: 630 }, { x: 5180, y: 450, beetle: true }],
  opens: 0,
  tapir: { x: 2440, floor: 690 },
  mist: 1450,
  hill: {
    x: HX, y: HY, k: K,
    boughs: [[4300, 740, 1500, 400], on(98, 143, 190), on(84, 131, 170), on(68, 119, 170), on(52, 107, 170), on(36, 95, 170), on(24, 83, 170), on(36, 71, 170), on(50, 59, 170), on(70, 45, 170)],
    lid: on(98, 31, 170), wakes: [5180, 640],
  },
};
const down = (r: DreamRow, dy: number): DreamRow => {
  const m = (q: Bough): Bough => (q[3] === undefined ? [q[0], q[1] + dy, q[2]] : [q[0], q[1] + dy, q[2], q[3]]);
  return { ...r, both: r.both.map(m), awake: r.awake.map(m), dream: r.dream.map(m), blooms: r.blooms.map((q) => ({ ...q, y: q.y + dy })), mist: r.mist + dy, ...(r.tapir ? { tapir: { ...r.tapir, floor: r.tapir.floor + dy } } : {}), ...(r.hill ? { hill: { ...r.hill, y: r.hill.y + dy, boughs: r.hill.boughs.map(m), lid: m(r.hill.lid), wakes: [r.hill.wakes[0], r.hill.wakes[1] + dy] } } : {}) };
};
export function dreamLayout(_s: Setting, way: DreamWay = 'road'): DirectLayout {
  const DY = 900, r = way === 'door' ? DOOR : down(way === 'hill' ? { ...ROAD, opens: ROAD.blooms.length - 1 } : ROAD, DY), y = way === 'door' ? 0 : DY;
  const width = way === 'door' ? 2300 : 5900, at = way === 'hill' ? { x: 4900, floor: 640 + y } : { x: 400, floor: 700 + y };
  return { width, height: 2000 + y, spawn: at, exit: way === 'door' ? { x: 2080, floor: 690 } : { x: 5580, floor: 640 + y }, gray: 'night', beats: [{ name: 'the dream', x0: 0, x1: width, floors: [], dreams: r }] };
}
export { DREAM };
