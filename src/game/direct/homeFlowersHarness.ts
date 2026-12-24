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
interface Road { boughs: ReadonlyArray<readonly [number, number, number]>; high: ReadonlyArray<readonly [number, number]>; flowers: ReadonlyArray<readonly [number, Flower['kind'], /** which high road it hands him to */ number?]>; bed: number; asleep?: readonly number[]; awake?: number; turns?: true }
/** THE DEAD END, with half a jar (Matt's start: the first flower just ahead): a step, a flower he hardly needs, one at the end, and a trunk. He turns round, and what he took is dark (the lead, 12-24) */
const DEAD_END: Road = { boughs: [[440, 560, 0], [660, 860, -75], [960, 1580, 0]], high: [[440, 995]], flowers: [[290, 'low'], [1050, 'low', 0], [1340, 'low']], bed: 1445, awake: 4, turns: true };
/** THE LONG ROAD: three hard stretches; after each a low flower and a high one in one picture, over each a light nobody can reach */
const LONG: Road = {
  // (each hard stretch goes down and up again: down is quick, up is two leaps from one bough's end to the next)
  boughs: [[540, 740, -70], [840, 1080, -140], [1180, 1380, -75], [1480, 2140, 0], [2250, 2450, -75], [2560, 2800, -150], [2910, 3110, -70], [3220, 3880, 0], [3990, 4190, -75], [4355, 4595, -150], [4705, 4905, -75], [5015, 5915, 0]],
  high: [[460, 1515], [2290, 3255], [4030, 5050]],
  flowers: [[960, 'old'], [1570, 'low', 0], [1820, 'high'], [2680, 'old'], [3310, 'low', 1], [3560, 'high'], [4475, 'old'], [5105, 'low', 2], [5355, 'high']],
  // (somebody sleeps by the door, in its light; nobody on the high roads: they come too quick up there to see him in time)
  bed: 5605, asleep: [150],
};
const roadsOf = (way: HomeWay): ReadonlyArray<readonly [Road, 1 | -1]> => (way === 'road' ? [[LONG, -1]] : [[DEAD_END, 1], [LONG, -1]]);
export function homeFlowersLayout(way: HomeWay = 'whole'): DirectLayout {
  const roads = roadsOf(way), end = (d: 1 | -1) => Math.max(500, ...roads.filter((q) => q[1] === d).flatMap((q) => q[0].boughs.map((b) => b[1]))), X = end(-1) + 40, width = X + end(1) + 40;
  const floors: Floor[] = [{ x0: X - 440, x1: X + 440, y: F, thin: 60, style: 'moss_stone' }], homeFlowers: HomeRow[] = [];
  roads.forEach(([r, d], k) => {
    const x = (u: number) => X + d * u, span = (a: number, b: number) => ({ x0: Math.min(x(a), x(b)), x1: Math.max(x(a), x(b)) }), own = 440;
    const at = (u: number): Place => { const b = r.boughs.find((q) => u >= q[0] && u <= q[1]); if (!b && u > own) throw new Error(`nothing under ${u}`); return { x: x(u), floor: F - (b?.[2] ?? 0) }; };
    floors.push(...r.boughs.map(([a, b, up]) => ({ ...span(a, b), y: F - up, thin: 60, style: 'moss_stone' as const })), ...r.high.map(([a, b]) => ({ ...span(a, b), y: F - HIGH, thin: 24, style: 'moss_stone' as const })));
    // (behind the last flower, and behind the tree, stands a trunk: no edge to run off)
    floors.push({ ...span(r.bed + 60, r.bed + 130), y: F - 760, thin: 760, style: 'moss_stone' });
    homeFlowers.push({ id: `${way} ${k + 1}`, door: at(0), bed: at(r.bed), flowers: r.flowers.map(([u, kind, h]) => ({ ...at(u), kind, ...(h !== undefined ? { lift: { x: x(r.high[h][1] - 30), floor: F - HIGH } } : {}) })), ...(r.asleep ? { asleep: r.asleep.map(at) } : {}), ...(r.awake ? { awake: r.awake } : {}), ...(r.turns ? { turns: true as const } : {}) });
  });
  return { width, height: F + 900, view: { land: 540, port: 380 }, spawn: { x: X + 20, floor: F }, exit: { x: width - 80, floor: F }, gray: 'night', endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: width, floors, homeFlowers }] };
}
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
