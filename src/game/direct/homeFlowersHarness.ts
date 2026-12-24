/**
 * HOME BY THE FLOWERS HE DID NOT PICK, a gray toy (8-4's new half; DIRECT-68; homeFlowers.ts, pieces/homeFlowersPiece.ts, direct/lay.ts Beat.homeFlowers): `?fixture=home-flowers`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole' a dead end there and back, then the long road
 *   'road'  the long road alone
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { Flower, HomeRow, Place } from '../homeFlowers.ts';

export const HOME_TOY = '8-54';
export const HOME_WORDS = { name: 'Home by the Flowers', description: 'Seven lights in a jar.' } as const;
export type HomeWay = 'whole' | 'road';
const F = 1200, HIGH = 270;
/** a road, everything as far from the door as it lies on the way out: its boughs [from, to, how much higher], the high roads over its hard stretches, its flowers, the tree, who sleeps on it */
interface Road { boughs: ReadonlyArray<readonly [number, number, number]>; high: ReadonlyArray<readonly [number, number]>; flowers: ReadonlyArray<readonly [number, Flower['kind'], /** which high road it hands him to */ number?]>; bed: number; asleep?: readonly number[]; awake?: number }
/** THE DEAD END, with half a jar (Matt's start: the first flower just ahead): a flower he needs, a hard bit, and one he does not need. He takes it, or not, and a minute later he knows what it was */
const DEAD_END: Road = { boughs: [[550, 670, -80], [780, 960, -160], [1050, 1170, -80], [1260, 1900, 0]], high: [[470, 1290]], flowers: [[300, 'low'], [870, 'old'], [1400, 'low', 0]], bed: 1680, awake: 4 };
/** THE LONG ROAD: three hard stretches; after each a low flower and a high one in one picture, over each a light nobody can reach */
const LONG: Road = {
  // (each hard stretch goes down and up again: down is quick, up is two leaps from one bough's end to the next)
  boughs: [[620, 760, -80], [880, 1040, -170], [1140, 1260, -85], [1360, 1900, 0], [2010, 2120, -90], [2230, 2430, -180], [2530, 2650, -95], [2750, 3300, 0], [3410, 3520, -85], [3630, 3800, -175], [3900, 4010, -90], [4110, 4880, 0]],
  high: [[400, 1420], [1830, 2810], [3230, 4170]],
  flowers: [[960, 'old'], [1500, 'low', 0], [1660, 'high'], [2330, 'old'], [2890, 'low', 1], [3050, 'high'], [3715, 'old'], [4250, 'low', 2], [4410, 'high']],
  bed: 4700, asleep: [300, 1790, 3190, 4545],
};
const roadsOf = (way: HomeWay): ReadonlyArray<readonly [Road, 1 | -1]> => (way === 'road' ? [[LONG, -1]] : [[DEAD_END, 1], [LONG, -1]]);
export function homeFlowersLayout(way: HomeWay = 'whole'): DirectLayout {
  const roads = roadsOf(way), end = (d: 1 | -1) => Math.max(500, ...roads.filter((q) => q[1] === d).flatMap((q) => q[0].boughs.map((b) => b[1]))), X = end(-1) + 40, width = X + end(1) + 40;
  const floors: Floor[] = [{ x0: X - 500, x1: X + 440 + (way === 'road' ? 60 : 0), y: F, thin: 60, style: 'moss_stone' }], homeFlowers: HomeRow[] = [];
  roads.forEach(([r, d], k) => {
    const x = (u: number) => X + d * u, span = (a: number, b: number) => ({ x0: Math.min(x(a), x(b)), x1: Math.max(x(a), x(b)) }), own = d > 0 ? 440 : 500;
    const at = (u: number): Place => { const b = r.boughs.find((q) => u >= q[0] && u <= q[1]); if (!b && u > own) throw new Error(`nothing under ${u}`); return { x: x(u), floor: F - (b?.[2] ?? 0) }; };
    floors.push(...r.boughs.map(([a, b, up]) => ({ ...span(a, b), y: F - up, thin: 60, style: 'moss_stone' as const })), ...r.high.map(([a, b]) => ({ ...span(a, b), y: F - HIGH, thin: 24, style: 'moss_stone' as const })));
    homeFlowers.push({ id: `${way} ${k + 1}`, door: at(0), bed: at(r.bed), flowers: r.flowers.map(([u, kind, h]) => ({ ...at(u), kind, ...(h !== undefined ? { lift: { x: x(r.high[h][1] - 30), floor: F - HIGH } } : {}) })), ...(r.asleep ? { asleep: r.asleep.map(at) } : {}), ...(r.awake ? { awake: r.awake } : {}) });
  });
  return { width, height: F + 900, view: { land: 540, port: 380 }, spawn: { x: X + 20, floor: F }, exit: { x: width - 80, floor: F }, gray: 'night', endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: width, floors, homeFlowers }] };
}
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
