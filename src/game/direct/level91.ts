/**
 * 9-1, "PEPPER AIR" (ENG-W6LEAF; reference/design/v2/w9-picks.md, the lead's word of 12-26). "On my stick, nothing's hot!" The rules are stick.ts's and heatGround.ts's; nothing here is one.
 *
 *   bare feet      one small hot plate before he has a stick: now he knows what it is for
 *   the stand      sticks, FOR VISITORS. One hot stretch; a step only a stick pushed in gets up
 *   the bellies    three big ones on their backs; only a belly throws him as high as the rock behind them
 *   the sleepers   two who breathe: full they throw far, empty they give a little. HE WAITS, for the first time. The second must be full: a rock is behind him. Then two who breathe against each other: IN STEP he goes higher each time
 *   no shade       hot all the way, soft earth in four places: the stick is a tree. A CUB looks for shade at the first, its mother lies between the first and the second: whoever gets a tree beside him comes into it
 *   the rock       across the field: a pull gets a whole stick over it, a worn one wants a tree
 *   the wall       it wants a tall tree, and SOMEBODY LIES ON THE EARTH before it: he goes where there is shade
 *   the low roof   on a new stick he knocks his head; A WORN ONE goes under
 *   the gap        a pull for the distance; down in it soft earth
 *   under the rock two more who breathe, with a low rock over them: FULL they throw him against it. He goes while they are empty: what he learned, the other way round; and the third, in the open, must be full again
 *   his own stairs four storeys, each asks something else: a big one he has to fetch to the wall, rolling him on with each landing; a tree at the lip of a gorge, to be crossed off its crown, one more on a pillar in the middle of it, HIS OWN BRIDGE, and somebody breathing on the next pillar; then the two who breathe against each other, three times in step and back once; and one up to a shelf where somebody breathes. THE HARD PLACE
 *   the peak, and down   belly to belly, each fall longer; a rock in the middle of it that only a full throw gets him over; the cub he helped lies there by its mother; into the pool. The last stick stays beside it, small and burnt, with one green leaf (9-9)
 */
import { BELLY, type BellyRow } from '../stick.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

/** the ground, deep enough under the peak. (No rock that stands up out of lower ground is narrower than 270 px: a wall's picture is 230 wide and stands out behind a narrower one, protoArt.ts drawWallArt) */
const G = 2820;
/** the places, along the way (`up`: px over the ground) */
export const PEPPER = {
  y: G, spawn: 130, /** BARE FEET FIRST: a small hot plate before he has any stick, so he knows what the stick is for */ hot0: [400, 560], stand: 760,
  /** wider than a double jump (313) */
  hot1: [1230, 1570], stand2: 1860, /** only a deep bounce gets up here */ step: [1910, 2180, 180],
  /** three on their backs over hot ground; the first two are not where a plain bounce comes down: he steers to them, or burns stick. Only a belly throws him as high as the rock behind them */
  hot2: [2180, 3190], bellies: [2410, 2660, /** a step short of the rock: who only holds on is stopped by it and has to come back to him; who waits there has him come (`comes`) */ 3050], comes: 3120, rest: [3190, 3550, 250], stand3: 3370, /** and one at its foot: down there with none in his hands he could not get back up */ stand4: 3600,
  /** three who breathe: x, and how far on in their breath. The next is only reached from a full one; the last lies hard by the rock */
  hotS: [3650, 4330], breath: 2.6, sleepers: [[3920, 0], /** a rock behind him that only a full one gets him up on */ [4190, 1.1]], sleeperTo: 4260, restB: [4330, 4680, 250], standB: 4510, hotP: [4680, 5410], /** and two who breathe AGAINST each other: one is full when the other is empty. In step, from one to the other, he goes higher each time; the rock behind them wants two full ones in a row */ beat: 2.4, pair: [[5050, 0.3], [5280, 1.5]], pairTo: 5340, restS: [5410, 5680, 400], standS: 5560, standT: 5730,
  /** NO SHADE IN SIGHT: hot all the way, soft earth in three places (Easy: four), a wall at its end. Over the first hang petals: no plain bounce gets that high, a stick pushed in does, a half worn one too */
  hot3: [5780, 7730], beds: [[6030, 6170], [6560, 6690], [7120, 7250], [7460, 7730]], /** somebody lies on the earth before the wall, the only cool place there is: get him shade somewhere else (the bed before it) and he rolls over there; or he has had enough of being jumped on, and goes to `yields` */ inWay: 7605, yields: 7355, belly4: 6410, /** the first of them has a cub looking for shade: it rolls to its edge and waits there; nobody has to. Its mother lies on by herself */ cubHot: 6276, cubSeeks: 6218, /** a rock across the field: a whole stick pushed in gets him over it, a worn one does not, a tree does */ block: [6780, 7050, 172], petals: 6045, high: 150,
  /** the wall wants a tall tree */
  wall: 380, top: [7730, 8010], stand5: 7870,
  /** THE LOW ROOF: hot ground at the wall's height, and a rock over it; `lowRoof`: its underside over that ground */
  hotR: [8010, 8670], roof: [8170, 8600], lowRoof: 200, restR: [8670, 8910], standR: 8800, /** a gap a plain bounce does not cross: a pull for the DISTANCE. Down there soft earth */ gap: [8910, 9155], gapLow: [8920, 9145], gapDeep: 120, restQ: [9155, 9215],
  /** THE SLEEPERS UNDER THE ROCK: what he learned, the other way round. Full they throw him against it; he goes while they are EMPTY. `lowRoofU`: its underside */
  hotU: [9215, 10215], sleepersU: [[9425, 0.5], [9705, 1.6], /** the third lies in the open before a rock: he must be FULL again */ [10075, 0.2]], roofU: [9315, 9865], lowRoofU: 292, sleeperUTo: 10145, restU: [10215, 10485, 640], standU: 10305, /** and one at its foot */ standV: 10520,
  /** HIS OWN STAIRS. one: a wall only a belly gets him up, and the belly lies far from it: he has to be FETCHED, a bit further with each landing. two: a tree at the lip of a gorge, the way on is over it, as high as from its crown */
  one: { hot: [10550, 11315], up: 380, wall: 320, /** him: where he lies, and where he is rolled to: hard by the wall */ lies: 10665, to: 11245 },
  two: { rest: [11315, 11435], hot: [11435, 11775], bed: [11595, 11775], up: 700, gorge: [11775, 12025], /** soft earth down there too: whoever falls in grows a tree in it, and from its crown he gets up on either side */ low: [11785, 12015], deep: 120, stand: 11365 },
  /** HIS OWN BRIDGE goes on: a pillar with earth on it, where a pull only plants; so a tree there too, and from its crown over the second gorge */
  pillar: { bed: [12025, 12295], up: 790, gorge: [12295, 12545], low: [12305, 12535], deep: 120 },
  /** the next pillar is hot, and somebody lies on it, breathing: from him, full, over the third gorge */
  bed2: { top: [12545, 12815], up: 900, sleeper: [12680, 1.2], gorge: [12815, 13065], low: [12825, 13055], deep: 110 },
  /** ... and here the two who breathe against each other again, before a wall that wants four full ones in a row: to and fro, higher each time */ three: { rest: [13065, 13255], hot: [13255, 13935], up: 1150, wall: 560, pair: [[13485, 0.6], [13795, 1.8]], to: 13865, stand: 13195 },
  /** four: all of it at once. A tall tree, deep off its crown up to a shelf; on the shelf lies one who breathes; from him, full, up to the peak */
  four: { rest: [13935, 14115], hot: [14115, 14595], bed: [14365, 14595], up: 1710, shelf: [14595, 14845], sleeper: [14765, 0.9], wall: 2075, stand: 14055 },
  peak: [14845, 15195, 2370], stand6: 15015,
  /** and down: each belly lies lower than the last, each fall is longer, each bounce too, and each lies a little short of where he comes down who only holds on; the last one is into the basin */
  steps: [[15195, 15555, 2020, 15385], [15555, 15825, 1900, 15655], /** nearer: who only holds on flies over him, and the rock behind wants his full throw */ [15825, 16110, 1780, 15900], [16410, 16770, 1730, 16600], [16770, 17110, 1610, 16870], [17110, 17410, 1490, 17205]], /** where he comes to by himself for who waits at the rock */ third: 16025, rock: [16110, 16410, 2050], stand7: 16270, /** beside the third its cub, if he gave it shade: half the size, a small bounce, no difference in the way */ cub: 16052,
  /** the top of each of those flights, his feet: petals hang there */ tops: [[15544, 2433], [15823, 2355], [16115, 2260], [16749, 2115], [17031, 2042], [17384, 1961]], low: [17410, 18260, 1370], basin: 17600, /** a few steps from the pool: whoever walks straight on still sees who comes in after him */ exit: 17990,
} as const;
export function pepperLayout(_s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], up = 0) => ({ x0: q[0], x1: q[1], y: G - up }), /* (all of it in the sun: between two rocks lies no pit's shade, protoArt.ts pitsOf) */ g = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: G - up, style: 'moss_stone', lit: true });
  const W = T.low[1], beds = T.beds, stand = (x: number, up = 0) => ({ x, y: G - up }), flag = (x: number, up = 0) => ({ x, floor: G - up });
  const bellies: BellyRow[] = [
    ...T.bellies.map((x, i) => ({ x, y: G, ...(i === 2 ? { comes: T.comes } : {}) })), ...T.sleepers.map(([x, at], i) => ({ x, y: G, breath: { s: T.breath, at, joins: i > 0 }, ...(i ? { comes: T.sleeperTo } : {}) })), ...T.pair.map(([x, at], i) => ({ x, y: G, breath: { s: T.beat, at, joins: true }, ...(i ? { comes: T.pairTo } : {}) })), ...T.three.pair.map(([x, at], i) => ({ x, y: G - T.three.up, breath: { s: T.beat, at, joins: true }, ...(i ? { comes: T.three.to } : {}) })), { x: T.inWay, y: G, yields: T.yields }, { x: T.one.lies, y: G - T.one.up, rolls: [T.one.lies, T.one.to] }, ...T.sleepersU.map(([x, at], i) => ({ x, y: G - T.wall, breath: { s: T.breath, at, joins: i === 2 }, ...(i === 2 ? { comes: T.sleeperUTo } : {}) })),
    { x: T.belly4, y: G }, { x: T.cubHot, y: G, size: 0.5, seeks: T.cubSeeks }, { x: T.bed2.sleeper[0], y: G - T.bed2.up, breath: { s: T.breath, at: T.bed2.sleeper[1], joins: true } }, { x: T.four.sleeper[0], y: G - T.four.wall, breath: { s: T.breath, at: T.four.sleeper[1], joins: true } }, ...T.steps.slice(0, -1).map((q, i) => ({ x: q[3], y: G - q[2], ...(i === 2 ? { comes: T.third } : {}) })),
  ];
  bellies.push({ x: T.cub, y: G - T.steps[2][2], size: 0.5, helped: bellies.findIndex((q) => q.x === T.cubHot) }, ...T.steps.slice(-1).map((q) => ({ x: q[3], y: G - q[2] })));
  return {
    width: W, height: G + 300, spawn: { x: T.spawn, floor: G }, exit: { x: T.exit, floor: G - T.low[2] }, gray: true, uprightFeet: 0.7,
    stick: {
      soft: [...beds.map((q) => strip(q)), strip(T.gapLow, T.wall - T.gapDeep), strip(T.two.bed, T.two.up), strip(T.two.low, T.two.up - T.two.deep), strip(T.pillar.bed, T.pillar.up), strip(T.pillar.low, T.pillar.up - T.pillar.deep), strip(T.bed2.low, T.bed2.up - T.bed2.deep), strip(T.four.bed, T.four.up)], bellies, basin: { x: T.basin, y: G - T.low[2] },
      stands: [stand(T.stand), stand(T.stand2), stand(T.stand3, T.rest[2]), stand(T.stand4), stand(T.standS, T.restS[2]), stand(T.standT), stand(T.stand5, T.wall), stand(T.standR, T.wall), stand(T.standU, T.restU[2]), stand(T.standV, T.wall), stand(T.standB, T.restB[2]), stand(T.two.stand, T.two.up), stand(T.three.stand, T.three.up), stand(T.four.stand, T.four.up), stand(T.stand6, T.peak[2]), stand(T.stand7, T.rock[2])],
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[1][0], x1: T.beds[2][1] + 60, to: [T.top[0] - 90, G - T.wall / 2 - 20] },
      roofs: [{ x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof }, { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU }],
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [g(0, T.step[0]), g(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot0), strip(T.hot1)], petals: [{ x: 480, floor: G - 90, n: 1, apart: 0 }, { x: 890, floor: G - 100, n: 3, apart: 90 }, { x: 1290, floor: G - 110, n: 3, apart: 90 }, { x: 2020, floor: G - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.rest[1], floors: [g(T.hot2[0], T.rest[0]), g(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], petals: T.bellies.map((x) => ({ x: x + 150, floor: G - BELLY.h - 250, n: 2, apart: 50 })), flags: [flag(3260, T.rest[2])] },
      { name: 'the sleepers', x0: T.rest[1], x1: T.restS[1], floors: [g(T.rest[1], T.restB[0]), g(T.restB[0], T.restB[1], T.restB[2]), g(T.restB[1], T.restS[0]), g(T.restS[0], T.restS[1], T.restS[2])], hot: [strip(T.hotS), strip(T.hotP)], petals: [{ x: T.sleepers[0][0] + 90, floor: G - 300, n: 3, apart: 45 }, { x: T.pair[0][0] + 110, floor: G - 330, n: 3, apart: 45 }], flags: [flag(4400, T.restB[2]), flag(5480, T.restS[2])] },
      { name: 'no shade', x0: T.restS[1], x1: T.top[0], floors: [g(T.restS[1], T.block[0]), g(T.block[0], T.block[1], T.block[2]), g(T.block[1], T.top[0])], hot: [strip([T.hot3[0], T.block[0]]), strip(T.block, T.block[2]), strip([T.block[1], T.hot3[1]])], petals: [{ x: T.petals, floor: G - T.high, n: 3, apart: 45 }] },
      { name: 'the low roof', x0: T.top[0], x1: T.gap[1], floors: [g(T.top[0], T.restR[1], T.wall), g(T.gap[0], T.gap[1], T.wall - T.gapDeep), { x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotR, T.wall), strip(T.gap, T.wall - T.gapDeep)], petals: [{ x: 8250, floor: G - T.wall - 30, n: 5, apart: 70 }, { x: 8990, floor: G - T.wall - 200, n: 3, apart: 45 }], flags: [flag(7790, T.wall), flag(8720, T.wall)] },
      { name: 'the sleepers under the rock', x0: T.gap[1], x1: T.one.hot[0], floors: [g(T.gap[1], T.restU[0], T.wall), g(T.restU[0], T.restU[1], T.restU[2]), g(T.restU[1], T.one.hot[0], T.wall), { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotU, T.wall)], petals: [{ x: 9505, floor: G - T.wall - 130, n: 4, apart: 70 }, { x: 10080, floor: G - T.restU[2] - 40, n: 2, apart: 45 }], flags: [flag(10255, T.restU[2])] },
      {
        name: 'his own stairs', x0: T.one.hot[0], x1: T.peak[1],
        floors: [g(T.one.hot[0], T.one.hot[1], T.one.up), g(T.one.hot[1], T.two.bed[1], T.two.up), g(T.two.gorge[0], T.two.gorge[1], T.two.up - T.two.deep), g(T.pillar.bed[0], T.pillar.bed[1], T.pillar.up), g(T.pillar.gorge[0], T.pillar.gorge[1], T.pillar.up - T.pillar.deep), g(T.bed2.top[0], T.bed2.top[1], T.bed2.up), g(T.bed2.gorge[0], T.bed2.gorge[1], T.bed2.up - T.bed2.deep), g(T.bed2.gorge[1], T.three.hot[1], T.three.up), g(T.four.rest[0], T.four.bed[1], T.four.up), g(T.four.shelf[0], T.four.shelf[1], T.four.wall), g(T.peak[0], T.peak[1], T.peak[2])],
        hot: [strip(T.one.hot, T.one.up), strip(T.two.hot, T.two.up), strip(T.two.gorge, T.two.up - T.two.deep), strip(T.pillar.gorge, T.pillar.up - T.pillar.deep), strip(T.bed2.top, T.bed2.up), strip(T.bed2.gorge, T.bed2.up - T.bed2.deep), strip(T.three.hot, T.three.up), strip(T.four.hot, T.four.up), strip(T.four.shelf, T.four.wall)],
        petals: [{ x: 11865, floor: G - T.pillar.up - 150, n: 3, apart: 45 }, { x: 12385, floor: G - T.bed2.up - 150, n: 3, apart: 45 }], flags: [flag(11405, T.two.up), flag(13155, T.three.up), flag(14005, T.four.up), flag(14905, T.peak[2])],
      },
      { name: 'down', x0: T.peak[1], x1: W, floors: [...T.steps.map((q) => g(q[0], q[1], q[2])), g(T.rock[0], T.rock[1], T.rock[2]), g(T.low[0], W, T.low[2])], hot: T.steps.map((q) => strip(q, q[2])), petals: T.tops.map((q) => ({ x: q[0] - 45, floor: G - q[1], n: 3, apart: 45 })), flags: [flag(16165, T.rock[2])] },
    ],
  };
}
