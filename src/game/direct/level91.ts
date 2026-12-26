/**
 * 9-1, "PEPPER AIR" (ENG-W6LEAF; reference/design/v2/w9-picks.md, the lead's word of 12-26). "On my stick, nothing's hot!" The rules are stick.ts's and heatGround.ts's; nothing here is one.
 *
 *   bare feet      one small hot plate before he has a stick: now he knows what it is for
 *   the stand      sticks, FOR VISITORS. One hot stretch; a step only a stick pushed in gets up
 *   the bellies    three big ones on their backs; only a belly throws him as high as the rock behind them
 *   the sleepers   two who breathe: full they throw far, empty they give a little. HE WAITS, for the first time. Then two who breathe against each other: IN STEP he goes higher each time
 *   no shade       hot all the way, soft earth in four places: the stick is a tree. A CUB looks for shade at the first, its mother lies between the first and the second: whoever gets a tree beside him comes into it
 *   the wall       it wants a tall tree, and SOMEBODY LIES ON THE EARTH before it: he goes where there is shade
 *   the low roof   on a new stick he knocks his head; A WORN ONE goes under
 *   under the rock three more who breathe, with a low rock over them: FULL they throw him against it. He goes while they are empty: what he learned, the other way round
 *   his own stairs four storeys, each asks something else: a big one he has to fetch to the wall, rolling him on with each landing; a tree at the lip of a gorge, to be crossed off its crown, and one more on a pillar in the middle of it, HIS OWN BRIDGE; then the two who breathe against each other, three times in step and back once; and one up to a shelf where somebody breathes. THE HARD PLACE
 *   the peak, and down   belly to belly, each fall longer; the cub he helped lies there by its mother; into the pool. The last stick stays beside it, small and burnt, with one green leaf (9-9)
 */
import { BELLY, type BellyRow } from '../stick.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

/** the ground, deep enough under the peak */
const G = 2610;
/** the places, along the way (`up`: px over the ground) */
export const PEPPER = {
  y: G, spawn: 130, /** BARE FEET FIRST: a small hot plate before he has any stick, so he knows what the stick is for */ hot0: [400, 560], stand: 760,
  /** wider than a double jump (313) */
  hot1: [1230, 1570], stand2: 1860, /** only a deep bounce gets up here */ step: [1910, 2130, 196],
  /** three on their backs over hot ground; the first two are not where a plain bounce comes down: he steers to them, or burns stick. Only a belly throws him as high as the rock behind them */
  hot2: [2130, 3190], bellies: [2410, 2660, /** hard by the rock: who is stopped by it comes down on this one */ 3120], rest: [3190, 3550, 250], stand3: 3370, /** and one at its foot: down there with none in his hands he could not get back up */ stand4: 3600,
  /** three who breathe: x, and how far on in their breath. The next is only reached from a full one; the last lies hard by the rock */
  hotS: [3650, 4930], breath: 2.6, sleepers: [[3920, 0], [4250, 1.1]], /** and two who breathe AGAINST each other: one is full when the other is empty. In step, from one to the other, he goes higher each time; the rock behind them wants two full ones in a row */ beat: 2.4, pair: [[4560, 0.3], [4860, 1.5]], restS: [4930, 5290, 400], standS: 5110, standT: 5340,
  /** NO SHADE IN SIGHT: hot all the way, soft earth in three places (Easy: four), a wall at its end. Past the second hang petals: no jump, no tree and no plain bounce gets that high, a stick pushed in does, a half worn one too */
  hot3: [5390, 7570], beds: [[5870, 6010], [6450, 6590], [6960, 7090], [7300, 7570]], /** somebody lies on the earth before the wall, the only cool place there is: get him shade somewhere else (the bed before it) and he rolls over there; or he has had enough of being jumped on, and goes to `yields` */ inWay: 7445, yields: 7195, belly4: 6270, /** the first of them has a cub looking for shade: it rolls to its edge and waits there; nobody has to. Its mother lies on by herself */ cubHot: 6116, cubSeeks: 6058, petals: 6830, high: 150,
  /** the wall wants a tall tree */
  wall: 380, top: [7570, 7850], stand5: 7710,
  /** THE LOW ROOF: hot ground at the wall's height, and a rock over it; `lowRoof`: its underside over that ground */
  hotR: [7850, 8510], roof: [8010, 8440], lowRoof: 200, restR: [8510, 8750], standR: 8640,
  /** THE SLEEPERS UNDER THE ROCK: what he learned, the other way round. Full they throw him against it; he goes while they are EMPTY. `lowRoofU`: its underside */
  hotU: [8750, 9750], sleepersU: [[8960, 0.5], [9240, 1.6], [9520, 0.2]], roofU: [8850, 9670], lowRoofU: 292, restU: [9750, 9930], standU: 9840,
  /** HIS OWN STAIRS. one: a wall only a belly gets him up, and the belly lies far from it: he has to be FETCHED, a bit further with each landing. two: a tree at the lip of a gorge, the way on is over it, as high as from its crown */
  one: { hot: [9930, 10850], up: 380, wall: 320, /** him: where he lies, and where he is rolled to: hard by the wall */ lies: 10200, to: 10780 },
  two: { rest: [10850, 10970], hot: [10970, 11310], bed: [11130, 11310], up: 700, gorge: [11310, 11560], /** soft earth down there too: whoever falls in grows a tree in it, and from its crown he gets up on either side */ low: [11320, 11550], deep: 120, stand: 10900 },
  /** HIS OWN BRIDGE goes on: a pillar with earth on it, where a pull only plants; so a tree there too, and from its crown over the second gorge */
  pillar: { bed: [11560, 11760], up: 790, gorge: [11760, 12010], low: [11770, 12000], deep: 120 },
  /** ... and here the two who breathe against each other again, before a wall that wants three full ones in a row: he has to go back once */ three: { rest: [12010, 12200], hot: [12200, 12880], up: 1020, wall: 480, pair: [[12490, 0.6], [12805, 1.8]], stand: 12140 },
  /** four: all of it at once. A tall tree, deep off its crown up to a shelf; on the shelf lies one who breathes; from him, full, up to the peak */
  four: { rest: [12880, 13060], hot: [13060, 13540], bed: [13310, 13540], up: 1500, shelf: [13540, 13790], sleeper: [13710, 0.9], wall: 1865, stand: 13000 },
  peak: [13790, 14140, 2160], stand6: 13960,
  /** and down: each belly lies lower than the last, each fall is longer, each bounce too, and each lies a little short of where he comes down who only holds on; the last one is into the basin */
  steps: [[14140, 14500, 1810, 14330], [14500, 14840, 1690, 14600], [14840, 15220, 1570, 14935], [15220, 15610, 1450, 15310], [15610, 16020, 1330, 15705], [16020, 16460, 1210, 16120]], /** beside the third its cub, if he gave it shade: half the size, a small bounce, no difference in the way */ cub: 15130,
  /** the top of each of those flights, his feet: petals hang there */ tops: [[14489, 2223], [14768, 2145], [15112, 2061], [15494, 1970], [15894, 1877], [16321, 1776]], low: [16460, 17310, 1090], basin: 16650, /** a few steps from the pool: whoever walks straight on still sees who comes in after him */ exit: 17040,
} as const;
export function pepperLayout(_s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], up = 0) => ({ x0: q[0], x1: q[1], y: G - up }), g = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: G - up, style: 'moss_stone' });
  const W = T.low[1], beds = T.beds, stand = (x: number, up = 0) => ({ x, y: G - up }), flag = (x: number, up = 0) => ({ x, floor: G - up });
  const bellies: BellyRow[] = [
    ...T.bellies.map((x) => ({ x, y: G })), ...T.sleepers.map(([x, at]) => ({ x, y: G, breath: { s: T.breath, at } })), ...T.pair.map(([x, at]) => ({ x, y: G, breath: { s: T.beat, at, joins: true } })), ...T.three.pair.map(([x, at]) => ({ x, y: G - T.three.up, breath: { s: T.beat, at, joins: true } })), { x: T.inWay, y: G, yields: T.yields }, { x: T.one.lies, y: G - T.one.up, rolls: [T.one.lies, T.one.to] }, ...T.sleepersU.map(([x, at]) => ({ x, y: G - T.wall, breath: { s: T.breath, at } })),
    { x: T.belly4, y: G }, { x: T.cubHot, y: G, size: 0.5, seeks: T.cubSeeks }, { x: T.four.sleeper[0], y: G - T.four.wall, breath: { s: T.breath, at: T.four.sleeper[1], joins: true } }, ...T.steps.slice(0, -1).map((q) => ({ x: q[3], y: G - q[2] })),
  ];
  bellies.push({ x: T.cub, y: G - T.steps[2][2], size: 0.5, helped: bellies.findIndex((q) => q.x === T.cubHot) }, ...T.steps.slice(-1).map((q) => ({ x: q[3], y: G - q[2] })));
  return {
    width: W, height: G + 300, spawn: { x: T.spawn, floor: G }, exit: { x: T.exit, floor: G - T.low[2] }, gray: true,
    stick: {
      soft: [...beds.map((q) => strip(q)), strip(T.two.bed, T.two.up), strip(T.two.low, T.two.up - T.two.deep), strip(T.pillar.bed, T.pillar.up), strip(T.pillar.low, T.pillar.up - T.pillar.deep), strip(T.four.bed, T.four.up)], bellies, basin: { x: T.basin, y: G - T.low[2] },
      stands: [stand(T.stand), stand(T.stand2), stand(T.stand3, T.rest[2]), stand(T.stand4), stand(T.standS, T.restS[2]), stand(T.standT), stand(T.stand5, T.wall), stand(T.standR, T.wall), stand(T.standU, T.wall), stand(T.two.stand, T.two.up), stand(T.three.stand, T.three.up), stand(T.four.stand, T.four.up), stand(T.stand6, T.peak[2])],
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[1][0], x1: T.beds[2][1] + 60, to: [T.top[0] - 90, G - T.wall / 2 - 20] },
      roofs: [{ x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof }, { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU }],
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [g(0, T.step[0]), g(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot0), strip(T.hot1)], petals: [{ x: 480, floor: G - 90, n: 1, apart: 0 }, { x: 890, floor: G - 100, n: 3, apart: 90 }, { x: 1290, floor: G - 110, n: 3, apart: 90 }, { x: 2020, floor: G - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.rest[1], floors: [g(T.hot2[0], T.rest[0]), g(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], petals: T.bellies.map((x) => ({ x: x + 150, floor: G - BELLY.h - 250, n: 2, apart: 50 })), flags: [flag(3260, T.rest[2])] },
      { name: 'the sleepers', x0: T.rest[1], x1: T.restS[1], floors: [g(T.rest[1], T.restS[0]), g(T.restS[0], T.restS[1], T.restS[2])], hot: [strip(T.hotS)], petals: [{ x: T.sleepers[0][0] + 120, floor: G - 300, n: 3, apart: 45 }, { x: T.sleepers[1][0] + 120, floor: G - 300, n: 3, apart: 45 }], flags: [flag(5000, T.restS[2])] },
      { name: 'no shade', x0: T.restS[1], x1: T.top[0], floors: [g(T.restS[1], T.top[0])], hot: [strip(T.hot3)], petals: [{ x: T.petals, floor: G - T.high, n: 3, apart: 45 }] },
      { name: 'the low roof', x0: T.top[0], x1: T.restR[1], floors: [g(T.top[0], T.restR[1], T.wall), { x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotR, T.wall)], petals: [{ x: 8090, floor: G - T.wall - 30, n: 5, apart: 70 }], flags: [flag(7630, T.wall), flag(8560, T.wall)] },
      { name: 'the sleepers under the rock', x0: T.restR[1], x1: T.one.hot[0], floors: [g(T.restR[1], T.one.hot[0], T.wall), { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotU, T.wall)], petals: [{ x: 9040, floor: G - T.wall - 130, n: 7, apart: 70 }], flags: [flag(9790, T.wall)] },
      {
        name: 'his own stairs', x0: T.one.hot[0], x1: T.peak[1],
        floors: [g(T.one.hot[0], T.one.hot[1], T.one.up), g(T.one.hot[1], T.two.bed[1], T.two.up), { ...g(T.two.gorge[0], T.two.gorge[1], T.two.up - T.two.deep), lit: true }, g(T.pillar.bed[0], T.pillar.bed[1], T.pillar.up), { ...g(T.pillar.gorge[0], T.pillar.gorge[1], T.pillar.up - T.pillar.deep), lit: true }, g(T.pillar.gorge[1], T.three.hot[1], T.three.up), g(T.four.rest[0], T.four.bed[1], T.four.up), g(T.four.shelf[0], T.four.shelf[1], T.four.wall), g(T.peak[0], T.peak[1], T.peak[2])],
        hot: [strip(T.one.hot, T.one.up), strip(T.two.hot, T.two.up), strip(T.two.gorge, T.two.up - T.two.deep), strip(T.pillar.gorge, T.pillar.up - T.pillar.deep), strip(T.three.hot, T.three.up), strip(T.four.hot, T.four.up), strip(T.four.shelf, T.four.wall)],
        petals: [{ x: 11400, floor: G - T.pillar.up - 150, n: 3, apart: 45 }, { x: 11850, floor: G - T.three.up - 80, n: 3, apart: 45 }], flags: [flag(10940, T.two.up), flag(12100, T.three.up), flag(12950, T.four.up), flag(13850, T.peak[2])],
      },
      { name: 'down', x0: T.peak[1], x1: W, floors: [...T.steps.map((q) => g(q[0], q[1], q[2])), g(T.low[0], W, T.low[2])], hot: T.steps.map((q) => strip(q, q[2])), petals: T.tops.map((q) => ({ x: q[0] - 45, floor: G - q[1], n: 3, apart: 45 })) },
    ],
  };
}
