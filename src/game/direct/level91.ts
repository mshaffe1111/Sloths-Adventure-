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
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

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
  hot3: [5780, 7730], beds: [[6030, 6170], [6560, 6690], /** (as far as where he comes down off the rock) */ [7120, 7460], [7460, 7730]], /** at the rock's foot fresh sticks, as many tries as he likes (with a stick half burnt it was the one unfair wall; READ-1, 12-28); on Easy the stone there is cool as well (from `foot` on), on Normal it burns (the lead, 12-28) */ foot: 6690, standF: 6736, /** somebody lies on the earth before the wall, the only cool place there is: get him shade somewhere else (the bed before it) and he rolls over there; or he has had enough of being jumped on, and goes to `yields` */ inWay: 7605, yields: 7355, belly4: 6410, /** the first of them has a cub looking for shade: it rolls to its edge and waits there; nobody has to. Its mother lies on by herself */ cubHot: 6276, cubSeeks: 6218, /** a rock across the field: a whole stick pushed in gets him over it, a worn one does not, a tree does */ block: [6780, 7050, 172], petals: 6045, high: 150,
  /** the wall wants a tall tree */
  wall: 380, top: [7730, 8010], stand5: 7870,
  /** THE LOW ROOF: hot ground at the wall's height, and a rock over it; `lowRoof`: its underside over that ground */
  hotR: [8010, 8670], roof: [8170, 8600], lowRoof: 200, restR: [8670, 8910], /** (Easy) fresh sticks right after it. On Normal none stand there: under the roof he needs a worn one, and with a worn one he stands before the gap; the soft earth right there gives him a whole one, as in the field before. Who only holds on goes by it, into the gap, and a stump does not get him out of there (the lead, 12-28: one place where it runs out for who does not think ahead) */ standR: 8800, bedR: [8748, 8892], /** a gap a plain bounce does not cross: a pull for the DISTANCE. Down there soft earth */ gap: [8910, 9155], gapLow: [8920, 9145], gapDeep: 120, restQ: [9155, 9215],
  /** THE SLEEPERS UNDER THE ROCK: what he learned, the other way round. Full they throw him against it; he goes while they are EMPTY. `lowRoofU`: its underside */
  hotU: [9215, 10605], sleepersU: [[9425, 0.5], [9705, 1.6], /** the third lies in the open before a rock: he must be FULL again */ [10465, 0.2]], roofU: [9315, 9865], lowRoofU: 292, /** between them and the third, on Normal, a gap a plain bounce does not cross, as before the rock: who only holds on lies in it (soft earth there too). On Easy it is whole ground, and cool */ gapU: [10090, 10335], gapULow: [10100, 10325], sleeperUTo: 10535, restU: [10605, 10875, 640], standU: 10695, /** and one at its foot */ standV: 10910,
  /** HIS OWN STAIRS. one: a wall only a belly gets him up, and the belly lies far from it: he has to be FETCHED, a bit further with each landing. two: a tree at the lip of a gorge, the way on is over it, as high as from its crown */
  one: { hot: [10940, 11705], up: 380, wall: 320, /** him: where he lies, and where he is rolled to: hard by the wall */ lies: 11055, to: 11635, /** from here to the wall the stone is cool: whoever waits there for her loses no stick over it (the stranger lost his only try there, twice; 12-28) */ cool: 11545 },
  two: { rest: [11705, 11825], hot: [11825, 12165], bed: [11985, 12165], up: 700, gorge: [12165, 12415], /** soft earth down there too: whoever falls in grows a tree in it, and from its crown he gets up on either side */ low: [12175, 12405], deep: 120, stand: 11755 },
  /** THE NEXT ASKS FOR SOMETHING ELSE (earth, tree, wall came four times running; READ-1): cool stone, sticks, and a gap as at the low roof: a push at its lip, for the distance and up. It is a shallow one: whoever falls in finds sticks there, and pushes himself up */
  pillar: { top: [12415, 12735], up: 790, stand: 12520, gorge: [12735, 12935], deep: 60, stand2: 12830 },
  /** the next pillar is hot, and somebody lies on it, breathing: from him, full, over the third gorge */
  bed2: { top: [12935, 13205], up: 900, sleeper: [13070, 1.2], gorge: [13205, 13455], low: [13215, 13445], deep: 110 },
  /** ... and here the two who breathe against each other again, before a high wall: two full ones in a row, and who comes down on an empty one has them draw a deep breath (it wanted four, and half of the landings are on an empty one: 17 s there on average, 94 at worst; ENG-BOTS2, 12-27) */ three: { gives: 1.8, rest: [13455, 13645], hot: [13645, 14325], up: 1150, wall: 560, pair: [[13875, 0.6], [14185, 1.8]], to: 14255, stand: 13585 },
  /** four: all of it at once. A tall tree, deep off its crown up to a shelf; on the shelf lies one who breathes; from him, full, up to the peak */
  four: { rest: [14325, 14505], hot: [14505, 14985], bed: [14755, 14985], up: 1710, shelf: [14985, 15235], sleeper: [15155, 0.9], wall: 2075, stand: 14445 },
  peak: [15235, 15585, 2370], stand6: 15405,
  /** and down: each belly lies lower than the last, each fall is longer, each bounce too, and each lies a little short of where he comes down who only holds on; the last one is into the basin */
  steps: [[15585, 15945, 2020, 15775], [15945, 16215, 1900, 16045], /** nearer: who only holds on flies over him, and the rock behind wants his full throw */ [16215, 16500, 1780, 16290], [17050, 17410, 1730, 17240], [17410, 17750, 1610, 17510], [17750, 18050, 1490, 17845]], /** where he comes to by himself for who waits at the rock */ third: 16415, rock: [16500, 17050, 2050], /** on Normal a step on top of it as high as the one in the field: a whole stick pushed in gets him over, and he begins the last ride out of his own push */ crest: [16800, 17050, 2222], stand7: 16660, /** beside the third its cub, if he gave it shade: half the size, a small bounce, no difference in the way */ cub: 16442,
  /** the top of each of those flights, his feet: petals hang there */ tops: [[15934, 2433], [16213, 2355], [16505, 2260], [17389, 2115], [17671, 2042], [18024, 1961]], low: [18050, 18900, 1370], basin: 18240, /** a few steps from the pool: whoever walks straight on still sees who comes in after him */ exit: 18630,
} as const;
export function pepperLayout(set: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], up = 0) => ({ x0: q[0], x1: q[1], y: G - up }), g = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: G - up, style: 'moss_stone' });
  const W = T.low[1], more = set !== 'easy', beds = T.beds, stand = (x: number, up = 0) => ({ x, y: G - up }), flag = (x: number, up = 0) => ({ x, floor: G - up });
  const bellies: BellyRow[] = [
    ...T.bellies.map((x, i) => ({ x, y: G, ...(i === 2 ? { comes: T.comes } : {}) })), ...T.sleepers.map(([x, at], i) => ({ x, y: G, breath: { s: T.breath, at, joins: i > 0 }, ...(i ? { comes: T.sleeperTo } : {}) })), ...T.pair.map(([x, at], i) => ({ x, y: G, breath: { s: T.beat, at, joins: true }, ...(i ? { comes: T.pairTo } : {}) })), ...T.three.pair.map(([x, at], i) => ({ x, y: G - T.three.up, breath: { s: T.beat, at, joins: true, gives: T.three.gives, again: true }, ...(i ? { comes: T.three.to } : {}) })), { x: T.inWay, y: G, yields: T.yields }, { x: T.one.lies, y: G - T.one.up, rolls: [T.one.lies, T.one.to] }, ...T.sleepersU.map(([x, at], i) => ({ x, y: G - T.wall, breath: { s: T.breath, at, joins: i === 2 }, ...(i === 2 ? { comes: T.sleeperUTo } : {}) })),
    { x: T.belly4, y: G }, { x: T.cubHot, y: G, size: 0.5, seeks: T.cubSeeks }, { x: T.bed2.sleeper[0], y: G - T.bed2.up, breath: { s: T.breath, at: T.bed2.sleeper[1], joins: true } }, { x: T.four.sleeper[0], y: G - T.four.wall, breath: { s: T.breath, at: T.four.sleeper[1], joins: true } }, ...T.steps.slice(0, -1).map((q, i) => ({ x: q[3], y: G - q[2], ...(i === 2 ? { comes: T.third } : {}) })),
  ];
  bellies.push({ x: T.cub, y: G - T.steps[2][2], size: 0.5, helped: bellies.findIndex((q) => q.x === T.cubHot) }, ...T.steps.slice(-1).map((q) => ({ x: q[3], y: G - q[2] })));
  return {
    width: W, height: G + 300, spawn: { x: T.spawn, floor: G }, exit: { x: T.exit, floor: G - T.low[2] }, gray: true, uprightFeet: 0.7, doorSays: 'Cool feet at last.',
    // (sideways, at the foot of each wall the picture looks up, as far as he stays whole in it: bare rock filled half of it, and nothing said how far up it goes; READ-2 and the stranger)
    landUp: [T.step[0], T.rest[0], T.restB[0], T.restS[0], T.block[0], T.top[0], T.restU[0], T.one.hot[1], T.four.rest[0], T.four.shelf[0], T.peak[0], T.rock[0]].map((x) => ({ x0: x - 640, x1: x + 60, up: 170 })),
    stick: {
      soft: [...beds.map((q) => strip(q)), more ? strip(T.bedR, T.wall) : strip(T.gapLow, T.wall - T.gapDeep), ...(more ? [strip(T.gapULow, T.wall - T.gapDeep)] : []), strip(T.two.bed, T.two.up), strip(T.two.low, T.two.up - T.two.deep), strip(T.bed2.low, T.bed2.up - T.bed2.deep), strip(T.four.bed, T.four.up)], bellies, basin: { x: T.basin, y: G - T.low[2] },
      stands: [stand(T.stand), stand(T.stand2), stand(T.stand3, T.rest[2]), stand(T.stand4), stand(T.standS, T.restS[2]), stand(T.standT), stand(T.stand5, T.wall), ...(more ? [] : [stand(T.standR, T.wall)]), stand(T.standU, T.restU[2]), stand(T.standV, T.wall), stand(T.standB, T.restB[2]), stand(T.standF), stand(T.two.stand, T.two.up), stand(T.pillar.stand, T.pillar.up), stand(T.pillar.stand2, T.pillar.up - T.pillar.deep), stand(T.three.stand, T.three.up), stand(T.four.stand, T.four.up), stand(T.stand6, T.peak[2]), stand(T.stand7, T.rock[2])],
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[1][0], x1: T.beds[2][1] + 60, to: [T.top[0] - 90, G - T.wall / 2 - 20] },
      roofs: [{ x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof }, { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU }],
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [g(0, T.step[0]), g(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot0), strip(T.hot1)], petals: [{ x: 480, floor: G - 90, n: 1, apart: 0 }, { x: 890, floor: G - 100, n: 3, apart: 90 }, { x: 1290, floor: G - 110, n: 3, apart: 90 }, { x: 2020, floor: G - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.rest[1], floors: [g(T.hot2[0], T.rest[0]), g(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], petals: T.bellies.map((x) => ({ x: x + 150, floor: G - BELLY.h - 250, n: 2, apart: 50 })), flags: [flag(3260, T.rest[2])] },
      { name: 'the sleepers', x0: T.rest[1], x1: T.restS[1], floors: [g(T.rest[1], T.restB[0]), g(T.restB[0], T.restB[1], T.restB[2]), g(T.restB[1], T.restS[0]), g(T.restS[0], T.restS[1], T.restS[2])], hot: [strip(T.hotS), strip(T.hotP)], petals: [{ x: T.sleepers[0][0] + 90, floor: G - 300, n: 3, apart: 45 }, { x: T.pair[0][0] + 110, floor: G - 330, n: 3, apart: 45 }], flags: [flag(4400, T.restB[2]), flag(5480, T.restS[2])] },
      { name: 'no shade', x0: T.restS[1], x1: T.top[0], floors: [g(T.restS[1], T.block[0]), g(T.block[0], T.block[1], T.block[2]), g(T.block[1], T.top[0])], hot: [strip([T.hot3[0], more ? T.block[0] : T.foot]), strip(T.block, T.block[2]), strip([T.block[1], T.hot3[1]])], petals: [{ x: T.petals, floor: G - T.high, n: 3, apart: 45 }] },
      { name: 'the low roof', x0: T.top[0], x1: T.gap[1], floors: [g(T.top[0], T.restR[1], T.wall), g(T.gap[0], T.gap[1], T.wall - T.gapDeep), { x0: T.roof[0], x1: T.roof[1], y: G - T.wall - T.lowRoof - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip(T.hotR, T.wall), strip(T.gap, T.wall - T.gapDeep)], petals: [{ x: 8250, floor: G - T.wall - 30, n: 5, apart: 70 }, { x: 8990, floor: G - T.wall - 200, n: 3, apart: 45 }], flags: [flag(7790, T.wall), flag(8720, T.wall)] },
      { name: 'the sleepers under the rock', x0: T.gap[1], x1: T.one.hot[0], floors: [g(T.gap[1], T.gapU[0], T.wall), g(T.gapU[0], T.gapU[1], T.wall - (more ? T.gapDeep : 0)), g(T.gapU[1], T.restU[0], T.wall), g(T.restU[0], T.restU[1], T.restU[2]), g(T.restU[1], T.one.hot[0], T.wall), { x0: T.roofU[0], x1: T.roofU[1], y: G - T.wall - T.lowRoofU - 330, thin: 330, roof: true, style: 'moss_stone' }], hot: [strip([T.hotU[0], T.gapU[0]], T.wall), ...(more ? [strip(T.gapU, T.wall - T.gapDeep)] : []), strip([T.gapU[1], T.hotU[1]], T.wall)], petals: [{ x: T.gapU[0] + 80, floor: G - T.wall - 200, n: 3, apart: 45 }, { x: 9505, floor: G - T.wall - 130, n: 4, apart: 70 }, { x: 10470, floor: G - T.restU[2] - 40, n: 2, apart: 45 }], flags: [flag(10645, T.restU[2])] },
      {
        name: 'his own stairs', x0: T.one.hot[0], x1: T.peak[1],
        floors: [g(T.one.hot[0], T.one.hot[1], T.one.up), g(T.one.hot[1], T.two.bed[1], T.two.up), g(T.two.gorge[0], T.two.gorge[1], T.two.up - T.two.deep), g(T.pillar.top[0], T.pillar.top[1], T.pillar.up), g(T.pillar.gorge[0], T.pillar.gorge[1], T.pillar.up - T.pillar.deep), g(T.bed2.top[0], T.bed2.top[1], T.bed2.up), g(T.bed2.gorge[0], T.bed2.gorge[1], T.bed2.up - T.bed2.deep), g(T.bed2.gorge[1], T.three.hot[1], T.three.up), g(T.four.rest[0], T.four.bed[1], T.four.up), g(T.four.shelf[0], T.four.shelf[1], T.four.wall), g(T.peak[0], T.peak[1], T.peak[2])],
        hot: [strip([T.one.hot[0], T.one.cool], T.one.up), strip(T.two.hot, T.two.up), strip(T.two.gorge, T.two.up - T.two.deep), strip(T.bed2.top, T.bed2.up), strip(T.bed2.gorge, T.bed2.up - T.bed2.deep), strip(T.three.hot, T.three.up), strip(T.four.hot, T.four.up), strip(T.four.shelf, T.four.wall)],
        petals: [{ x: 12255, floor: G - T.pillar.up - 150, n: 3, apart: 45 }, { x: 12775, floor: G - T.bed2.up - 150, n: 3, apart: 45 }], flags: [flag(11795, T.two.up), flag(13545, T.three.up), flag(14395, T.four.up), flag(15295, T.peak[2])],
      },
      { name: 'down', x0: T.peak[1], x1: W, floors: [...T.steps.map((q) => g(q[0], q[1], q[2])), g(T.rock[0], T.crest[0], T.rock[2]), g(T.crest[0], T.crest[1], more ? T.crest[2] : T.rock[2]), g(T.low[0], W, T.low[2])], hot: T.steps.map((q) => strip(q, q[2])), petals: T.tops.map((q) => ({ x: q[0] - 45, floor: G - q[1], n: 3, apart: 45 })), flags: [flag(16555, T.rock[2])] },
    ],
  };
}
/** a rock he flies under goes on up out of the picture, so far (px): its top in sight, with flowers on it, it hung in the air (a rock does not float: Matt's rule) */
const SKYWARD = 900;
/** ... and in World 9's paint: the pink dawn, its black columns, ART-W6's stick, trees and hot plates (w9Paint.ts) */
export const pepperPaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = pepperLayout(s); return { ...l, lean: true as const, beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((q) => (q.roof ? { ...q, y: q.y - SKYWARD, thin: q.thin! + SKYWARD } : q)) })) }; };
/** 9-1 in its place (world9.ts): the painted one */
export const LEVEL_91: DirectLevel = { id: '9-1', layouts: [{ normal: pepperPaintLayout('normal'), easy: pepperPaintLayout('easy') }] };
