/**
 * HOME BY THE FLOWERS HE DID NOT PICK, a gray toy (8-4's new half; DIRECT-68; homeFlowers.ts, pieces/homeFlowersPiece.ts, direct/lay.ts Beat.homeFlowers): `?fixture=home-flowers`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole' a dead end there and back, then the long road
 *   'six'   the one thing it stands on: six flowers, out and home
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { HomeRow, Place } from '../homeFlowers.ts';

export const HOME_TOY = '8-54';
export const HOME_WORDS = { name: 'Home by the Flowers', description: 'Seven lights in a jar.' } as const;
export type HomeWay = 'whole' | 'six';
const F = 1200;
/** boughs, [from, to, how much higher], and the roads on them, door at 0: a road goes the way its places lie */
interface Road { flowers: readonly number[]; bed: number; asleep?: readonly number[]; awake?: number }
interface Toy { boughs: ReadonlyArray<readonly [number, number, number]>; roads: readonly Road[] }
export const TOYS: Readonly<Record<HomeWay, Toy>> = {
  // THE WHOLE: a short dead end to the right with a half jar (Matt's start: the jar half full, the first flower just ahead), there and back; then the long road to the left. Three flowers close
  // together, a lonely one, three close together: whoever hops when his jar is low takes the lonely one, and the dark round it is longer than his breath
  whole: {
    boughs: [[-3620, -2500, 30], [-2380, -1620, 0], [-1620, -1000, 44], [-880, 600, 0], [720, 1720, 0]],
    roads: [{ flowers: [400, 900], bed: 1330, asleep: [212], awake: 3 }, { flowers: [-240, -480, -720, -1350, -1960, -2230, -2660], bed: -3130, asleep: [-360, -1180, -1790, -2095, -2800] }],
  },
  six: { boughs: [[-300, 640, 0], [760, 1130, 0], [1240, 1560, 46], [1560, 2010, 0], [2130, 2430, 40], [2540, 3420, 0]], roads: [{ flowers: [500, 880, 1400, 1760, 2280, 2660], bed: 3080 }] },
};
export function homeFlowersLayout(way: HomeWay = 'whole'): DirectLayout {
  const toy = TOYS[way], X = 40 - Math.min(...toy.boughs.map((q) => q[0])), end = Math.max(...toy.boughs.map((q) => q[1])), at = (x: number): Place => { const b = toy.boughs.find((q) => x >= q[0] && x <= q[1])!; return { x: X + x, floor: F - b[2] }; };
  const floors: Floor[] = toy.boughs.map(([a, b, up]) => ({ x0: X + a, x1: X + b, y: F - up, thin: 60, style: 'moss_stone' }));
  const homeFlowers: HomeRow[] = toy.roads.map((r, k) => ({ id: `${way} ${k + 1}`, door: at(0), flowers: r.flowers.map(at), bed: at(r.bed), ...(r.asleep ? { asleep: r.asleep.map(at) } : {}), ...(r.awake ? { awake: r.awake } : {}) }));
  return { width: X + end + 40, height: F + 900, spawn: { x: X + 20, floor: F }, exit: { x: X + end - 40, floor: F }, gray: 'night', endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: X + end + 40, floors, homeFlowers }] };
}
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
