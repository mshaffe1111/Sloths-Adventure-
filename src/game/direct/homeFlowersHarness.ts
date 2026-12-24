/**
 * HOME BY THE FLOWERS HE DID NOT PICK, a gray toy (8-4's new half; DIRECT-68; homeFlowers.ts, pieces/homeFlowersPiece.ts, direct/lay.ts Beat.homeFlowers): `?fixture=home-flowers`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole' a dead end there and back, then the long road
 *   'road'  the long road alone
 *   'dark'  the way home alone, its second half as a level would have it: no light round him, only the flower under him and the next one
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { type Flower, HOME, type HomeRow, type Pad, type Place } from '../homeFlowers.ts';

export const HOME_TOY = '8-54';
export const HOME_WORDS = { name: 'Home by the Flowers', description: 'Seven lights in a jar.' } as const;
export type HomeWay = 'whole' | 'road' | 'dark';
const F = 1200, TALL = 290;
/** a road, everything as far from the door as it lies on the way out: its boughs [from, to, how much higher], its flowers, the tree, who sleeps on it */
interface Road { boughs: ReadonlyArray<readonly [number, number, number]>; flowers: ReadonlyArray<{ u: number; kind: Flower['kind']; up?: number; /** where the tall heads of its road home stand (a flower's own u: that one), and where it ends */ road?: readonly number[]; to?: number }>; bed: number; asleep?: readonly number[]; awake?: number; turns?: true; dark?: HomeRow['dark'] }
/** THE DEAD END, with half a jar (Matt's start: the first flower just ahead): a step, a flower he hardly needs, one at the end, and a trunk. He turns round, and what he took is dark (the lead, 12-24) */
const DEAD_END: Road = { boughs: [[440, 640, 0], [740, 940, -75], [1040, 1780, 0]], flowers: [{ u: 290, kind: 'low' }, { u: 1220, kind: 'low', road: [840], to: 480 }, { u: 1510, kind: 'low' }], bed: 1615, awake: 4, turns: true };
/** THE LONG ROAD: three hard stretches; after each a low flower and a high one in one picture, over each a light nobody can reach */
const LONG: Road = {
  // (each hard stretch goes down and up again: down is quick, up is two leaps from one bough's end to the next)
  boughs: [[540, 740, -70], [840, 1080, -140], [1180, 1380, -75], [1480, 1860, 0], [1970, 2170, -75], [2280, 2520, -150], [2630, 2830, -70], [2940, 3600, 0], [3710, 3910, -75], [4020, 4260, -150], [4370, 4570, -75], [4680, 5580, 0]],
  // (each road home is four beats, its heads 240 to 370 px apart: the next one is always in the picture; none of them is a flower he could take, but the one nobody reaches)
  // (the first high one hangs out over the end of a bough, where the leap he makes there anyway goes: a second flick, early or late, has it)
  flowers: [{ u: 960, kind: 'old' }, { u: 1570, kind: 'low', road: [1280, 960, 640, 330], to: 60 }, { u: 2030, kind: 'high', up: 260 }, { u: 2400, kind: 'old' }, { u: 3060, kind: 'low', road: [2730, 2400, 2130, 1810], to: 1570 }, { u: 3310, kind: 'high' }, { u: 4100, kind: 'old' }, { u: 4770, kind: 'low', road: [4440, 4100, 3760, 3410], to: 3060 }, { u: 5020, kind: 'high' }],
  // (somebody sleeps by the door, in its light)
  bed: 5270, asleep: [150],
};
const roadsOf = (way: HomeWay): ReadonlyArray<readonly [Road, 1 | -1]> => (way === 'dark' ? [[{ ...LONG, dark: { took: [2, 4, 5, 8] } }, -1]] : way === 'road' ? [[LONG, -1]] : [[DEAD_END, 1], [LONG, -1]]);
export function homeFlowersLayout(way: HomeWay = 'whole'): DirectLayout {
  const roads = roadsOf(way), end = (d: 1 | -1) => Math.max(500, ...roads.filter((q) => q[1] === d).flatMap((q) => q[0].boughs.map((b) => b[1]))), X = end(-1) + 40, width = X + end(1) + 40;
  const floors: Floor[] = [{ x0: X - 440, x1: X + 440, y: F, thin: 60, style: 'moss_stone' }], homeFlowers: HomeRow[] = [];
  roads.forEach(([r, d], k) => {
    const x = (u: number) => X + d * u, span = (a: number, b: number) => ({ x0: Math.min(x(a), x(b)), x1: Math.max(x(a), x(b)) }), own = 440;
    const at = (u: number): Place => { const b = r.boughs.find((q) => u >= q[0] && u <= q[1]); if (!b && u > own) throw new Error(`nothing under ${u}`); return { x: x(u), floor: F - (b?.[2] ?? 0) }; };
    floors.push(...r.boughs.map(([a, b, up]) => ({ ...span(a, b), y: F - up, thin: 60, style: 'moss_stone' as const })));
    // (behind the last flower, and behind the tree, stands a trunk: no edge to run off)
    floors.push({ ...span(r.bed + 60, r.bed + 260), y: F - 760, thin: 760, style: 'moss_stone' });
    homeFlowers.push({ id: `${way} ${k + 1}`, door: at(0), bed: at(r.bed), flowers: r.flowers.map((f) => ({ ...at(f.u), kind: f.kind, ...(f.up ? { up: f.up } : {}), ...(f.road ? { road: f.road.map((u, n): Pad => { const of = r.flowers.findIndex((q) => q.u === u), b = at(u), q = r.flowers[of]; return { x: b.x, under: b.floor, floor: b.floor - (q ? q.up ?? HOME.head[q.kind] : TALL), ...(q ? { of } : {}), ...(n === 2 && f.road!.length > 3 ? { twice: true as const } : {}) }; }), down: at(f.to!) } : {}) })), ...(r.asleep ? { asleep: r.asleep.map(at) } : {}), ...(r.awake ? { awake: r.awake } : {}), ...(r.turns ? { turns: true as const } : {}), ...(r.dark ? { dark: r.dark } : {}) });
  });
  return { width, height: F + 900, view: { land: 540, port: 380 }, spawn: way === 'dark' ? { x: X - LONG.bed - 10, floor: F } : { x: X + 20, floor: F }, exit: { x: width - 80, floor: F }, gray: 'night', endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: width, floors, homeFlowers }] };
}
export const homeFlowersToyLayout = (_s: Setting): DirectLayout => homeFlowersLayout();
