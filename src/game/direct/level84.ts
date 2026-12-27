/**
 * 8-4 LIGHTS OUT (DIRECT-68; reference/design/v2/w8-4-level.md): he takes seven lights in a jar home to bed, up in the great tree, and the flowers carry him home. One road out and the same road back:
 * in by Flicker's lights to a dead end and home over its steps by the flowers, on past the gate over five stretches, up the tree, and all of it home from flower to flower, the last half in the dark.
 *   what ends it    he is home at the gate, and the picture has gone back along his road (pieces/homeFlowersPiece.ts ends)
 *   the third star  he gave the cold flower by the road one of his lights: it lights his way home (HomeFlowersPiece.star). Nobody loses it by playing well
 *   what a fall costs  a splash, and he stands on the last bough again (never a heart: he has the jar to think of)
 */
import type { Climb, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { type Flower, HOME, type HomeRow, type Pad, type Place } from '../homeFlowers.ts';

/** where the road lies: a level with a tree to climb lies deep */
const DEEP = 2200, TALL = 290, /** the still water under its lowest bough */ WATER = 300;
/** a bough of the road: thick enough that a leap a little short is hoisted over its edge (a wall: physics.ts WALL_H; as thin planks the slow hand fell twice as often, 12-25). The piece paints it, double */
const BOUGH = { thin: 60, kit: true, style: 'branch' } as const;
/** a road, everything as far from the door as it lies on the way out: its boughs [from, to, how much higher], its flowers, the tree */
export interface Road { boughs: ReadonlyArray<readonly [number, number, number]>; flowers: ReadonlyArray<{ u: number; kind: Flower['kind']; up?: number; /** it stands on the tree's bough so high over the road */ on?: number; /** THE COLD ONE IN THE DARK, and how high over the road each head of its arch stands, out of the water beside the boughs; the highest keeps him so long (s) */ sits?: true; rise?: readonly number[]; holds?: number; /** where the tall heads of its road home stand (a flower's own u: that one), and where it ends */ road?: readonly number[]; to?: number; cold?: true; /** the boughs under its heads, where they are none of the road's: so high over it */ air?: readonly number[]; /** which of its heads throws him twice (unset: the third of more than three); the find at its end: which low ones he must have left, and where it lies */ twice?: number; find?: { left: readonly number[]; u: number; up: number } }>; bed: number; awake?: number; turns?: true; dark?: HomeRow['dark']; lamp?: number; leads?: readonly number[]; quiet?: number; afar?: number; /** its petals: how far, and how high over the ground there */ petals?: ReadonlyArray<readonly [number, number]>; /** HE CLIMBS THE TREE and puts them to bed up there: its trunk stands at `trunk`; up a creeper to a bough, along it, and up the next: [the creeper's x, the bough from, to, so high over the road] */ tree?: { trunk: number; storeys: ReadonlyArray<readonly [number, number, number, number]> } }
/** THE LONG ROAD: three hard stretches; after each a low flower and a high one in one picture, over each a light nobody can reach */
export const LONG: Road = {
  // (each hard stretch goes down and up again: down is quick, up is two leaps from one bough's end to the next)
  boughs: [[540, 740, -70], [840, 1080, -140], [1180, 1380, -75], [1480, 1860, 0], [1970, 2170, -75], [2280, 2520, -150], [2630, 2830, -70], [2940, 3600, 0], [3710, 3910, -75], [4020, 4260, -150], [4370, 4570, -75], [4680, 5580, 0]],
  // (each road home is four beats, its heads 240 to 370 px apart: the next one is always in the picture; none of them is a flower he could take, but the one nobody reaches)
  // (the first high one hangs out over the end of a bough, where the leap he makes there anyway goes: a second flick, early or late, has it)
  flowers: [{ u: 960, kind: 'old' }, { u: 1570, kind: 'low', road: [1280, 960, 640, 330], to: 60 }, { u: 2030, kind: 'high', up: 230 }, { u: 2400, kind: 'old' }, { u: 3060, kind: 'low', road: [2730, 2400, 2130, 1810], to: 1570 }, { u: 3310, kind: 'high' }, { u: 4100, kind: 'old' }, { u: 4770, kind: 'low', road: [4440, 4100, 3760, 3410], to: 3060 }, { u: 5020, kind: 'high' }],
  bed: 5270,
};
/** the level's way in and its dead end: up and down over five steps after Flicker, who has a light for him on every step; on the highest stands the first flower. Every step has its tall one, shut as he goes
 *  in: ON THE WAY BACK they are the ride over the rise, one low flower handing him to the next (READ-2, 12-25: in and back the steps were a corridor) */
const LEVEL_END: Road = { boughs: [[530, 700, 50], [800, 970, 110], [1060, 1290, 170], [1340, 1510, 110], [1610, 1780, 50], [1870, 2350, 0], [2450, 2650, -75], [2750, 3490, 0]], flowers: [{ u: 1180, kind: 'low', road: [885, 615, 330], to: 60 }, { u: 2020, kind: 'low', road: [1695, 1425], to: 1235 }, { u: 2930, kind: 'low', road: [2550], to: 2190 }, { u: 3220, kind: 'low' }], bed: 3325, awake: 4, turns: true, petals: [[615, 0], [1270, 0], [1695, 40], [2230, 0], [2550, 40], [3080, 0]], lamp: 960, leads: [300, 615, 885, 1155, 1425, 1695] };
/** PETALS: never two pictures without one, and in the dark one is seen only where a light falls on it: under the ones nobody reaches, in a flower's light, and on the long low bough in his own ([how far, how high over the ground]) */
const PETALS: Road['petals'] = [[640, 0], [960, 70], [1650, 0], [2130, 40], [2400, 70], [2990, 0], [3480, 0], [4050, 60], [4140, 100], [4230, 60], [4850, 0], [5200, 0], [5500, 40], [5805, 70], [6420, 0], [7020, 0], [7450, 0], [7560, 0], [7670, 0], [8128, 0], [8720, 0], [9030, 40], [9350, 70], [9912, 0], [10380, 0]];
/** the cold one in the dark, and its arch: up over the treetops and down to the gate, a head every so often, the highest a place to look from */
const ARCH: Road['flowers'][number] = { u: 1740, kind: 'low', sits: true, road: [1600, 1470, 1340, 1210, 1080, 950, 820, 690, 560, 430, 310, 190], rise: [330, 470, 610, 740, 850, 930, 930, 850, 740, 600, 450, 310], holds: 3, to: 60 };
/** the level's long road: the toy's three stretches and three more; every ride has three heads, the last but one before the quiet place a double. Behind the third stretch stands A COLD ONE, shut, and
 *  one that fills his jar again (a plain hop: here everybody needs it) behind it in the same picture: here he does not take, he gives. Then, on the way home, the quiet place, and two stretches to the tree; who has picked neither low one of these
 *  two himself is thrown on to a bough over the quiet place */
const LEVEL: Road = {
  // (SIX DIPS WERE ONE DIP SIX TIMES, SCOUT-W6 12-25: the third is a hill, up into the light of the one nobody reaches, and the wood lies open round him; the fifth is one long low bough in no light but his
  //  own, and there lie the petals)
  boughs: [...LONG.boughs.slice(0, 8), [3710, 3910, 80], [4020, 4260, 160], [4370, 4570, 80], [4680, 5300, 0], [5400, 5600, -75], [5700, 5910, -150], [6010, 6210, -75], [6320, 7110, 0], [7195, 7300, -75], [7365, 7755, -150], [7840, 8015, -75], [8090, 8830, 0], [8930, 9130, -75], [9230, 9470, -150], [9580, 9780, -75], [9890, 10840, 0]],
  // (THE LAST STRETCH, the first on the way out: no ride waits there. Beside where the last one lets him down stands the cold one in the dark, and its arch goes over the treetops to the gate)
  flowers: [...LONG.flowers.flatMap((f) => (f.u === 1570 ? [{ u: 1570, kind: 'low' as const }, ARCH] : [f.road ? { ...f, road: f.road.slice(0, 3), to: f.road[3] } : f.u === 5020 ? { ...f, u: 5060 } : f])),
    { u: 5870, kind: 'old' }, { u: 6520, kind: 'low', cold: true, road: [6190, 5870, 5550], to: 5200 }, { u: 6760, kind: 'low' },
    { u: 7925, kind: 'old' }, { u: 8215, kind: 'low', road: [7925, 7610, 7285], to: 6950, twice: 2, find: { left: [14, 17], u: 7190, up: 330 } }, { u: 8560, kind: 'high' }, { u: 9350, kind: 'old' }, 
    // (the first ride home begins in the crown: a cold one, which the light that flies back wakes; down it goes, over three boughs beside the tree)
    { u: 9980, kind: 'low' }, { u: 10280, kind: 'high' }, { u: 10490, kind: 'low', on: 400 }, { u: 10120, kind: 'low', cold: true, on: 1200, road: [9780, 9420, 9060], to: 8695, air: [660, 410, 170] }],
  bed: 10480, quiet: 6950, afar: 5290, tree: { trunk: 10640, /* (a bough goes on under every trunk he climbs next, on the side his thumb points: he lets go of it there after a moment, and fell 400 px; SCOUT-W6, 12-25) */ storeys: [[10590, 10335, 10560, 400], [10445, 10472, 10640, 800], [10588, 10060, 10560, 1200]] },
  petals: PETALS,
};
/** its roads laid out from one door in the middle, each its own way (1 right, -1 left), on a road at height `F`; he begins `from` px from the door */
// (its end is the gate he set out from)
export function roadsLayout(name: string, roads: ReadonlyArray<readonly [Road, 1 | -1]>, F: number, from?: number): DirectLayout {
  const end = (d: 1 | -1) => Math.max(500, ...roads.filter((q) => q[1] === d).flatMap((q) => q[0].boughs.map((b) => b[1]))), X = end(-1) + 40, width = X + end(1) + 40;
  const petals: Array<{ x: number; floor: number; n: number }> = [];
  const floors: Floor[] = [{ x0: X - 440, x1: X + 440, y: F, ...BOUGH }], homeFlowers: HomeRow[] = [], climbs: Climb[] = [];
  roads.forEach(([r, d], k) => {
    const x = (u: number) => X + d * u, span = (a: number, b: number) => ({ x0: Math.min(x(a), x(b)), x1: Math.max(x(a), x(b)) }), own = 440;
    const at = (u: number): Place => { const b = r.boughs.find((q) => u >= q[0] && u <= q[1]); if (!b && u > own) throw new Error(`nothing under ${u}`); return { x: x(u), floor: F - (b?.[2] ?? 0) }; };
    floors.push(...r.boughs.map(([a, b, up]) => ({ ...span(a, b), y: F - up, ...BOUGH })));
    for (const f of r.flowers) f.air?.forEach((up, n) => floors.push({ ...span(f.road![n] - 95, f.road![n] + 95), y: F - up, thin: 18, style: 'branch' }));
    for (const f of r.flowers) if (f.find) floors.push({ ...span(f.find.u - 112, f.find.u + 80), y: F - f.find.up, thin: 18, style: 'branch' });
    for (const [u, up] of r.petals ?? []) petals.push({ x: x(u), floor: at(u).floor - up, n: 1 });
    // (three petals in a small ring round his head as he comes down on it)
    for (const f of r.flowers) if (f.find) for (const [dx, up] of [[-34, 56], [0, 112], [34, 56]]) petals.push({ x: x(f.find.u) + dx, floor: F - f.find.up - up, n: 1 });
    // (behind the last flower, and behind the tree, stands a trunk: no edge to run off)
    const top = r.tree ? r.tree.storeys.at(-1)![3] + 420 : 760, foot = r.tree ? r.tree.trunk - 60 : r.bed;
    floors.push({ ...span(foot + 60, foot + 260), y: F - top, thin: top, kit: true });
    r.tree?.storeys.forEach(([v, a, b, up], n, all) => { floors.push({ ...span(a, b), y: F - up, thin: 18, style: 'branch' }); climbs.push({ x: x(v), top: F - up, bottom: F - (n ? all[n - 1][3] : 0) - 10, own: true }); });
    homeFlowers.push({ id: `${name} ${k + 1}`, door: at(0), bed: r.tree ? { x: x(r.bed), floor: F - r.tree.storeys.at(-1)![3] } : at(r.bed), ...(r.tree ? { foot: { x: x(foot), floor: F } } : {}), posts: r.flowers.flatMap((f) => [...(f.air ?? []).map((up, n) => ({ x: x(f.road![n]), top: F - up + 18 })), ...(f.find ? [{ x: x(f.find.u - 16), top: F - f.find.up + 18 }] : [])]), flowers: r.flowers.map((f) => ({ ...(f.on ? { x: x(f.u), floor: F - f.on } : at(f.u)), kind: f.kind, ...(f.up ? { up: f.up } : {}), ...(f.cold ? { cold: true as const } : {}), ...(f.sits ? { sits: true as const } : {}), ...(f.road ? { road: f.road.map((u, n): Pad => { if (f.rise) return { x: x(u), under: F + WATER, floor: F - f.rise[n], ...(f.holds && f.rise[n] === Math.max(...f.rise) && f.rise.indexOf(f.rise[n]) === n ? { holds: f.holds } : {}) }; const of = r.flowers.findIndex((q) => q.u === u), b = f.air ? { x: x(u), floor: F - f.air[n] } : at(u), q = r.flowers[of]; return { x: b.x, under: b.floor, floor: b.floor - (q ? q.up ?? HOME.head[q.kind] : TALL), ...(q ? { of } : {}), ...(f.twice === n || (n === 2 && f.road!.length > 3) ? { twice: true as const } : {}) }; }), down: at(f.to!) } : {}), ...(f.find ? { find: { left: f.find.left, to: { x: x(f.find.u), floor: F - f.find.up } } } : {}) })), ...(r.awake ? { awake: r.awake } : {}), ...(r.turns ? { turns: true as const } : {}), ...(r.dark ? { dark: r.dark } : {}), ...(r.lamp ? { lamp: r.lamp } : {}), ...(r.leads ? { leads: r.leads.map(at) } : {}), ...(r.quiet ? { quiet: at(r.quiet) } : {}), ...(r.afar ? { afar: at(r.afar) } : {}) });
  });
  return { width, height: F + 900, view: { land: 540, port: 380 }, spawn: { x: X + (from ?? 20), floor: F }, exit: { x: X, floor: F }, bareAir: true, endsSelf: true, beats: [{ name: 'out and home', x0: 0, x1: width, floors, homeFlowers, ...(petals.length ? { petals } : {}), ...(climbs.length ? { climbs } : {}) }] };
}
/** the way he goes in and comes back lies to the right of the gate, the long road to its left. (Easy: the same road; its lights nod off later, and every flower waits longer for him: homeFlowers.ts) */
export const layout84 = (_s: Setting): DirectLayout => roadsLayout('8-4', [[LEVEL_END, 1], [LEVEL, -1]], DEEP);
export const LEVEL_84: DirectLevel = { id: '8-4', layouts: [{ normal: layout84('normal'), easy: layout84('easy') }] };
