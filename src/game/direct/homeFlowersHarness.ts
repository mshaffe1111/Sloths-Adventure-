/**
 * HOME BY THE FLOWERS HE DID NOT PICK, a gray toy (8-4's new half; DIRECT-68; homeFlowers.ts, pieces/homeFlowersPiece.ts, direct/lay.ts Beat.homeFlowers): `?fixture=home-flowers`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'six'   the one thing it stands on: six flowers, out and home
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { HomeRow, Place } from '../homeFlowers.ts';

export const HOME_TOY = '8-54';
export const HOME_WORDS = { name: 'Home by the Flowers', description: 'Seven lights in a jar.' } as const;
export type HomeWay = 'six';
const F = 1200;
/** a road of boughs, [from, to, how much higher], and the flowers on them */
interface Road { boughs: ReadonlyArray<readonly [number, number, number]>; flowers: readonly number[]; bed: number }
export const ROADS: Readonly<Record<HomeWay, Road>> = {
  six: { boughs: [[-300, 640, 0], [760, 1130, 0], [1240, 1560, 46], [1560, 2010, 0], [2130, 2430, 40], [2540, 3420, 0]], flowers: [500, 880, 1400, 1760, 2280, 2660], bed: 3080 },
};
const X = 420;
export function homeFlowersLayout(way: HomeWay = 'six'): DirectLayout {
  const road = ROADS[way], at = (x: number): Place => { const b = road.boughs.find((q) => x >= q[0] && x <= q[1])!; return { x: X + x, floor: F - b[2] }; };
  const floors: Floor[] = road.boughs.map(([a, b, up]) => ({ x0: X + a, x1: X + b, y: F - up, thin: 60, style: 'moss_stone' })), end = road.boughs.at(-1)![1];
  const row: HomeRow = { id: way, door: at(0), flowers: road.flowers.map(at), bed: at(road.bed) };
  return { width: X + end, height: F + 900, spawn: { x: X + 40, floor: F }, exit: { x: X + end - 40, floor: F }, gray: 'night', endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: X + end, floors, homeFlowers: [row] }] };
}
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
