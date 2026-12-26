/**
 * 9-1, "PEPPER AIR" (ENG-W6LEAF; reference/design/v2/w9-picks.md, the lead's word of 12-26). "On my stick, nothing's hot!" The rules are stick.ts's and heatGround.ts's; nothing here is one.
 *
 *   bare feet      one small hot plate before he has a stick: now he knows what it is for
 *   the stand      sticks, FOR VISITORS. One hot stretch; a step only a stick pushed in gets up
 *   the bellies    three big ones on their backs; only a belly throws him as high as the rock behind them
 *   the sleepers   three who breathe: full they throw far, empty they give a little. HE WAITS, for the first time
 *   no shade       hot all the way, soft earth in three places (Easy four): the stick is a tree. A CUB looks for shade at the first, its mother lies between the first and the second: whoever gets a tree beside him comes into it
 *   the wall       it wants a tall tree
 *   the low roof   on a new stick he knocks his head; A WORN ONE goes under
 *   under the rock three more who breathe, with a low rock over them: FULL they throw him against it. He goes while they are empty: what he learned, the other way round
 *   his own stairs four storeys, a tree for each: against the wall; at the lip of a gorge, to be crossed off its crown; one that must still be tall after hot ground; and one up to a shelf where somebody breathes. THE HARD PLACE
 *   the peak, and down   belly to belly, each fall longer; the cub he helped lies there by its mother; into the pool. The last stick stays beside it, small and burnt, with one green leaf (9-9)
 */
import { BELLY, type BellyRow } from '../stick.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

/** the ground, deep enough under the peak */
const G = 2500;
/** the places, along the way (`up`: px over the ground) */
export const PEPPER = {
  y: G, spawn: 130, /** BARE FEET FIRST: a small hot plate before he has any stick, so he knows what the stick is for */ hot0: [400, 560], stand: 760,
  /** wider than a double jump (313) */
  hot1: [1230, 1570], stand2: 1860, /** only a deep bounce gets up here */ step: [1910, 2130, 196],
  /** three on their backs over hot ground; the first two are not where a plain bounce comes down: he steers to them, or burns stick. Only a belly throws him as high as the rock behind them */
  hot2: [2130, 3190], bellies: [2410, 2660, /** hard by the rock: who is stopped by it comes down on this one */ 3120], rest: [3190, 3550, 250], stand3: 3370, /** and one at its foot: down there with none in his hands he could not get back up */ stand4: 3600,
  /** three who breathe: x, and how far on in their breath. The next is only reached from a full one; the last lies hard by the rock */
  hotS: [3650, 4810], breath: 2.6, sleepers: [[3920, 0], [4250, 1.1], [4740, 0.4]], restS: [4810, 5170, 250], standS: 4990, standT: 5220,
  /** NO SHADE IN SIGHT: hot all the way, soft earth in three places (Easy: four), a wall at its end. Past the second hang petals: no jump, no tree and no plain bounce gets that high, a stick pushed in does, a half worn one too */
  hot3: [5270, 7450], beds: [[5750, 5890], [6450, 6590], [7180, 7450]], easyBed: [6820, 6940], belly4: 6150, /** the first of them has a cub looking for shade: it rolls to its edge and waits there; nobody has to. Its mother lies on by herself */ cubHot: 5996, cubSeeks: 5938, petals: 6970, high: 150,
  /** the wall wants a tall tree */
  wall: 350, top: [7450, 7730], stand5: 7590,
  /** THE LOW ROOF: hot ground at the wall's height, and a rock over it; `lowRoof`: its underside over that ground */
  hotR: [7730, 8390], roof: [7890, 8320], lowRoof: 200, restR: [8390, 8630], standR: 8520,
  /** THE SLEEPERS UNDER THE ROCK: what he learned, the other way round. Full they throw him against it; he goes while they are EMPTY. `lowRoofU`: its underside */
  hotU: [8630, 9630], sleepersU: [[8840, 0.5], [9120, 1.6], [9400, 0.2]], roofU: [8730, 9550], lowRoofU: 292, restU: [9630, 9810], standU: 9720,
  /** HIS OWN STAIRS. one: soft earth at the foot of a wall. two: a tree at the lip of a gorge, the way on is over it, as high as from its crown. three: hot ground first, and a wall that wants a tall one */
  one: { hot: [9810, 10030], bed: [10030, 10290], up: 350, wall: 300 },
  two: { rest: [10290, 10410], hot: [10410, 10750], bed: [10570, 10750], up: 650, gorge: [10750, 11000], /** soft earth down there too: whoever falls in grows a tree in it, and from its crown he gets up on either side */ low: [10760, 10990], deep: 120, stand: 10340 },
  three: { rest: [11000, 11190], hot: [11190, 11870], bed: [11640, 11870], up: 880, wall: 365, stand: 11130 },
  /** four: all of it at once. A tall tree, deep off its crown up to a shelf; on the shelf lies one who breathes; from him, full, up to the peak */
  four: { rest: [11870, 12050], hot: [12050, 12530], bed: [12300, 12530], up: 1245, shelf: [12530, 12780], sleeper: [12700, 0.9], wall: 1610, stand: 11990 },
  peak: [12780, 13130, 1905], stand6: 12950,
  /** and down: each belly lies lower than the last, each fall is longer, each bounce too, and each lies a little short of where he comes down who only holds on; the last one is into the basin */
  steps: [[13130, 13490, 1555, 13320], [13490, 13830, 1435, 13590], [13830, 14210, 1315, 13925], [14210, 14600, 1195, 14300], [14600, 15010, 1075, 14695], [15010, 15450, 955, 15110]], /** beside the third its cub, if he gave it shade: half the size, a small bounce, no difference in the way */ cub: 14120,
  /** the top of each of those flights, his feet: petals hang there */ tops: [[13479, 1968], [13758, 1890], [14102, 1806], [14484, 1715], [14884, 1622], [15311, 1521]], low: [15450, 16300, 835], basin: 15640, /** a few steps from the pool: whoever walks straight on still sees who comes in after him */ exit: 16030,
} as const;
export function pepperLayout(s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], up = 0) => ({ x0: q[0], x1: q[1], y: G - up }), g = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: G - up, style: 'moss_stone' });
  const W = T.low[1], beds = s === 'easy' ? [T.beds[0], T.beds[1], T.easyBed, T.beds[2]] : T.beds, stand = (x: number, up = 0) => ({ x, y: G - up }), flag = (x: number, up = 0) => ({ x, floor: G - up });
  const bellies: BellyRow[] = [
    ...T.bellies.map((x) => ({ x, y: G })), ...T.sleepers.map(([x, at]) => ({ x, y: G, breath: { s: T.breath, at } })), ...T.sleepersU.map(([x, at]) => ({ x, y: G - T.wall, breath: { s: T.breath, at } })),
    { x: T.belly4, y: G }, { x: T.cubHot, y: G, size: 0.5, seeks: T.cubSeeks }, { x: T.four.sleeper[0], y: G - T.four.wall, breath: { s: T.breath, at: T.four.sleeper[1] } }, ...T.steps.slice(0, -1).map((q) => ({ x: q[3], y: G - q[2] })),
  ];
  bellies.push({ x: T.cub, y: G - T.steps[2][2], size: 0.5, helped: bellies.findIndex((q) => q.x === T.cubHot) }, ...T.steps.slice(-1).map((q) => ({ x: q[3], y: G - q[2] })));
  return {
    width: W, height: G + 300, spawn: { x: T.spawn, floor: G }, exit: { x: T.exit, floor: G - T.low[2] }, gray: true,
    stick: {
      soft: [...beds.map((q) => strip(q)), strip(T.one.bed, T.one.up), strip(T.two.bed, T.two.up), strip(T.two.low, T.two.up - T.two.deep), strip(T.three.bed, T.three.up), strip(T.four.bed, T.four.up)], bellies, basin: { x: T.basin, y: G - T.low[2] },
      stands: [stand(T.stand), stand(T.stand2), stand(T.stand3, T.rest[2]), stand(T.stand4), stand(T.standS, T.restS[2]), stand(T.standT), stand(T.stand5, T.wall), stand(T.standR, T.wall), stand(T.standU, T.wall), stand(T.two.stand, T.two.up), stand(T.three.stand, T.three.up), stand(T.four.stand, T.four.up), stand(T.stand6, T.peak[2])],
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[1][0], x1: T.easyBed[1] + 60, to: [T.top[0] - 90, G - T.wall / 2 - 20] },
      roofs: [{ x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof }, { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU }],
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [g(0, T.step[0]), g(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot0), strip(T.hot1)], petals: [{ x: 480, floor: G - 90, n: 1, apart: 0 }, { x: 890, floor: G - 100, n: 3, apart: 90 }, { x: 1290, floor: G - 110, n: 3, apart: 90 }, { x: 2020, floor: G - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.rest[1], floors: [g(T.hot2[0], T.rest[0]), g(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], petals: T.bellies.map((x) => ({ x: x + 150, floor: G - BELLY.h - 250, n: 2, apart: 50 })), flags: [flag(3260, T.rest[2])] },
      { name: 'the sleepers', x0: T.rest[1], x1: T.restS[1], floors: [g(T.rest[1], T.restS[0]), g(T.restS[0], T.restS[1], T.restS[2])], hot: [strip(T.hotS)], petals: [{ x: T.sleepers[0][0] + 120, floor: G - 300, n: 3, apart: 45 }, { x: T.sleepers[1][0] + 120, floor: G - 300, n: 3, apart: 45 }], flags: [flag(4880, T.restS[2])] },
      { name: 'no shade', x0: T.restS[1], x1: T.top[0], floors: [g(T.restS[1], T.top[0])], hot: [strip(T.hot3)], petals: [{ x: T.petals, floor: G - T.high, n: 3, apart: 45 }] },
      { name: 'the low roof', x0: T.top[0], x1: T.restR[1], floors: [g(T.top[0], T.restR[1], T.wall), { x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotR, T.wall)], petals: [{ x: 7970, floor: G - T.wall - 30, n: 5, apart: 70 }], flags: [flag(7510, T.wall), flag(8440, T.wall)] },
      { name: 'the sleepers under the rock', x0: T.restR[1], x1: T.one.hot[0], floors: [g(T.restR[1], T.one.hot[0], T.wall), { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotU, T.wall)], petals: [{ x: 8920, floor: G - T.wall - 130, n: 7, apart: 70 }], flags: [flag(9670, T.wall)] },
      {
        name: 'his own stairs', x0: T.one.hot[0], x1: T.peak[1],
        floors: [g(T.one.hot[0], T.one.bed[1], T.one.up), g(T.one.bed[1], T.two.bed[1], T.two.up), { ...g(T.two.gorge[0], T.two.gorge[1], T.two.up - T.two.deep), lit: true }, g(T.two.gorge[1], T.three.bed[1], T.three.up), g(T.four.rest[0], T.four.bed[1], T.four.up), g(T.four.shelf[0], T.four.shelf[1], T.four.wall), g(T.peak[0], T.peak[1], T.peak[2])],
        hot: [strip([T.one.hot[0], T.one.bed[1]], T.one.up), strip(T.two.hot, T.two.up), strip(T.two.gorge, T.two.up - T.two.deep), strip(T.three.hot, T.three.up), strip(T.four.hot, T.four.up), strip(T.four.shelf, T.four.wall)],
        petals: [{ x: 10830, floor: G - T.three.up - 90, n: 3, apart: 45 }], flags: [flag(10380, T.two.up), flag(11090, T.three.up), flag(11940, T.four.up), flag(12840, T.peak[2])],
      },
      { name: 'down', x0: T.peak[1], x1: W, floors: [...T.steps.map((q) => g(q[0], q[1], q[2])), g(T.low[0], W, T.low[2])], hot: T.steps.map((q) => strip(q, q[2])), petals: T.tops.map((q) => ({ x: q[0] - 45, floor: G - q[1], n: 3, apart: 45 })) },
    ],
  };
}
