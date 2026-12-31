/**
 * 9-8, PELL'S THREAD (World 9; the lead's choice 12-25, w9-picks.md; ENG-W5D): "It does what I did." A loose thread leads him to a tower that folds upward, one question a storey, all of them asked
 * of the one rule (behindHim.ts): what he only passes stays as it was, what follows him lights it. Then out under the sky, where the thread of his whole way is a picture. Nobody says a word.
 *   plain  a lamp hangs on his way            turn   it hangs behind him: he goes back      hop    it hangs high, and he has passed it: he goes back, hops for nothing, and it comes at him
 *   cords  one he hops into, two he hops over row    two lamps, and a ring to hold          throw  a seesaw: it comes down where he did   (rest: a window, and nothing to do)
 *   shaft  three vines, a lamp left, right, left, right, left: it climbs after him
 *   slide  a lamp that rides to and fro: he hops where it is not   (look: a window, and far up in it a corner of the cloth)
 *   round  one lamp, three wicks: laps        under  a dead end: he runs out under his hop  stair  two buds: what he hopped he climbs
 *   run    three storeys, a lamp on each, and three more        all    a lamp over the seesaw, a lamp where it throws him                last   the ring, and the way out
 */
import type { BehindRow } from '../behindHim.ts';
import { CLIMB_CLEAR as C } from '../vineTop.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

/** a storey of it to begin at (the toy's) */
export type Way98 = 'whole' | 'turn' | 'hop' | 'cords' | 'row' | 'throw' | 'shaft' | 'slide' | 'round' | 'under' | 'stair' | 'run' | 'all' | 'last';
/** the way through it, step by step, for the hands (tools/testlink/w98hand.mjs): where he stands; he takes off this near; a knot; a gate he waits for; a vine up to there; the last ring */
export interface Step98 { x: number; y: number; from?: number; knot?: number; gate?: number; near?: number; climb?: true; /** vines side by side: on the one at x, up to y (at a floor's height: he stands there) */ on?: true; /** a hop on the spot, and a second in the air */ high?: true | 'low'; /** the same as he runs that way, from here to where he lands */ leap?: 1 | -1; /** off the edge of this floor, whichever way he lands */ once?: true; off?: number; /** too high for one hop: a second in the air */ twice?: true; hold?: 1 | -1; /** he stands on this seesaw's other end till it throws him, and comes down here */ board?: number; /** he goes on round till this gate is open */ again?: { gate: number; back: number }; /** he waits till this lantern burns */ lit?: number; /** he stands at this knot till that lantern comes to the end at x */ till?: { lamp: number; x: number } }
const style = 'moss_stone' as const;
/** a low step: just high enough to be a wall from the side (engine.ts WALL_H; at 44 he walked into its stone) */
const LOW = 50;
/** a step he cannot hop over by mistake: a hop is 95 */
const POST = 100;
/** a lantern that hangs 172 over the floor: his one hop (95 px) brings his head to its foot */
const HEAD = 60;
/** a vine's end under its ledge: more than the 12 px it is still taken from above it, less than he is swung up over (vineTop.ts) */
export const TOP = 14;
/** the tower's inside is 500 wide: all of it is seen upright. A storey is 176 high with a step half way up, 290 with a vine, 345 where he is carried up */
const X0 = 960, X1 = X0 + 500, F = 6800, H = 176, UP = 88, T = 24, HIGH = 290, TOSS = 345;
/** sideways the view is this tall: what it shows of the tower, and of what follows him */
const LAND = 560;
/** past the last gate the tower ends, and he walks out under the sky: so far to the door, about a second and a half of it, with what followed him at his side */
const WIDE = X1 + 640, DOOR = X1 + 376;
const BACK = F - H, FIRST = BACK - H, TURN = FIRST - H, HOP = TURN - H, CORDS = HOP - HIGH, ROW = CORDS - HIGH, THROW = ROW - HIGH, REST = THROW - TOSS, SHAFT = REST - HIGH, OVER = SHAFT - 710, SLIDE = OVER - HIGH, LOOK = SLIDE - HIGH, ROUND = LOOK - HIGH, UNDER = ROUND - HIGH, DEEP = UNDER - H, STAIR = DEEP - HIGH;
const RUN = STAIR - HIGH, RUN2 = RUN - H, RUN3 = RUN2 - H, RUN4 = RUN3 - H, RUN5 = RUN4 - H, RUN6 = RUN5 - H, ALL = RUN6 - H, LAST = ALL - TOSS;
export const S98 = { x0: X0, plain: F, back: BACK, first: FIRST, turn: TURN, hop: HOP, cords: CORDS, row: ROW, throw: THROW, rest: REST, shaft: SHAFT, over: OVER, slide: SLIDE, look: LOOK, round: ROUND, under: UNDER, deep: DEEP, stair: STAIR, run: RUN, all: ALL, last: LAST } as const;
/** everything inside is told by how far it is from the tower's left wall */
const at = <Q extends { x: number }>(q: Q): Q => ({ ...q, x: q.x + X0 });
const KNOTS = [
  { x: 50, floor: F }, { x: 210, floor: TURN, shy: true as const }, { x: 345, floor: HOP, shy: true as const }, { x: 296, floor: CORDS }, { x: 140, floor: ROW }, { x: 365, floor: THROW }, { x: 210, floor: REST }, { x: 350, floor: SHAFT }, { x: 315, floor: SLIDE }, { x: 185, floor: LOOK }, { x: 350, floor: ROUND },
  { x: 150, floor: UNDER, nearer: 0.3 }, { x: 180, floor: STAIR }, { x: 215, floor: RUN }, { x: 340, floor: RUN4 }, { x: 300, floor: ALL }, { x: 304, floor: LAST },
].map(at);
/** a knot lies at least so far from the hole a vine comes up by (px): he comes back to it, and a finger felt a quarter of a second late runs on 70 px (the lead, 12-30; directLevel98.test.ts) */
export const KNOT_CLEAR = 80;
/** (which knot a storey begins at) */
const FROM: Record<Way98, number> = { whole: 0, turn: 1, hop: 2, cords: 3, row: 4, throw: 5, shaft: 7, slide: 8, round: 10, under: 11, stair: 12, run: 13, all: 15, last: 16 };
/** its lanterns, by name: a gate says which it wants */
const LAMPS = {
  /* (the first gates are lessons: what lights their lamps stays by them, and he has two seconds) */ way: { x: 80, y: FIRST - 60, keeps: true as const, looks: 0.9, holds: { x: 160, floor: FIRST } }, behind: { x: 358, y: TURN - 40, /* (who waited under it sees his gate go up, and has time to go) */ looks: 1.8 }, /* (one hop puts his head into it, and that counts: reach) */ high: { x: 84, y: HOP - 172, near: 52, reach: HEAD, looks: 0.7 },
  pull: { x: 392, y: CORDS - 128, near: 54, cord: 46 }, low1: { x: 232, y: CORDS - 18, near: 14, cord: 20 }, low2: { x: 156, y: CORDS - 18, near: 14, cord: 20 },
  one: { x: 196, y: ROW - 172, near: 52, reach: HEAD }, other: { x: 336, y: ROW - 172, near: 52, reach: HEAD },
  climb1: { x: 104, y: SHAFT - 150, near: 72, burns: 12 }, climb2: { x: 396, y: SHAFT - 252, near: 72, burns: 12 }, climb3: { x: 104, y: SHAFT - 354, near: 72, burns: 12 }, climb4: { x: 396, y: SHAFT - 456, near: 72, burns: 12 }, climb5: { x: 104, y: SHAFT - 558, near: 72, burns: 12 },
  rides: { x: 262, y: SLIDE - 134, near: 54, rides: { x1: 412 }, burns: 5, looks: 0.5 },
  wicks: { x: 260, y: ROUND - 160, near: 34, wicks: 3, burns: 5 }, dead: { x: 300, y: DEEP - 150, near: 56, burns: 5 },
  low: { x: 276, y: STAIR - 90, near: 46, bud: 100, burns: 6 }, /* (one hop under it wakes it: with two he came down with the light a step behind him, and had to go back over it at once) */ up: { x: 366, y: STAIR - 182, near: 44, reach: 112, bud: 100, burns: 6, looks: 0.7 },
  run1: { x: 140, y: RUN - 40, burns: 9 }, /* (each a storey's end: what burns there holds his thread) */ run2: { x: 300, y: RUN2 - 120, near: 40, burns: 9, holds: { x: 356, floor: RUN2 } }, run3: { x: 130, y: RUN3 - 40, burns: 9, holds: { x: 134, floor: RUN3 } }, run4: { x: 455, y: RUN4 - UP - 40, burns: 9 }, run5: { x: 190, y: RUN5 - 120, near: 40, burns: 9, holds: { x: 136, floor: RUN5 } }, run6: { x: 330, y: RUN6 - 40, burns: 9, holds: { x: 356, floor: RUN6 } },
  first: { x: 236, y: ALL - 172, near: 52, reach: HEAD, burns: 5 }, flown: { x: 62, y: LAST + 92, near: 54, burns: 5 },
};
const NAMES = Object.keys(LAMPS) as Array<keyof typeof LAMPS>;
/** lanterns by name: their places in the list */
export const by = (...n: Array<keyof typeof LAMPS>) => n.map((k) => NAMES.indexOf(k));
export function level98(_s: Setting, way: Way98 = 'whole'): DirectLayout {
  const top = LAST - 240, k = KNOTS[FROM[way]];
  const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0: X0 + x0, x1: X0 + x1, y, style, thin });
  /** a storey: stone from below too. And one a vine comes up by, at its left or its right: it ends CLIMB_CLEAR beside the vine at `v`, the way up is open, and he vaults onto it */
  const storey = (x0: number, x1: number, y: number): Floor => ({ ...solid(x0, x1, y, T), roof: true });
  const vineL = (y: number, v = 34): Floor => storey(v + C, 500, y), vineR = (y: number, v = 466): Floor => storey(0, v - C, y);
  const right = (y: number) => solid(410, 500, y - UP, UP), left = (y: number) => solid(0, 90, y - UP, UP), /** up to the ledge at `ledge`: it ends a little under it, so that who stands up there and flicks for a hop never takes hold of it again */ vine = (x: number, ledge: number, bottom: number) => at({ x, top: ledge + TOP, bottom });
  return {
    flagsMet: true, width: WIDE, height: F + 200, spawn: way === 'whole' ? { x: 110, floor: F } : { x: k.x, floor: k.floor }, exit: { x: DOOR, floor: LAST }, gray: 'night',
    room: { x0: X0, x1: X1, land: LAND, in: { to: X0 + 30, floor: F, x0: 0, over: 420 }, out: { from: X0 + 464, floor: LAST, x1: DOOR + 134 } },
    beats: [{
      name: 'the thread', x0: 0, x1: WIDE,
      // (World 9's album, on the floor with the window, before its knot: nothing follows him up here till he has come by that, so he may look as long as he likes)
      finds: [at({ x: 112, floor: LOOK, id: 'w9_book' })],
      climbs: [vine(34, HOP, TURN), vine(466, CORDS, HOP), vine(34, ROW, CORDS), vine(462, THROW - LOW, ROW), vine(466, SHAFT, REST), /* (the two at the sides end under the floor over them, his head just clear of it, and the climb with them) */ ...[162, 250, 338].map((x) => ({ ...(x === 250 ? vine(x, OVER - LOW, SHAFT) : { ...vine(x, SHAFT - 604 - TOP, SHAFT), ends: true as const }), field: { again: 0.24 } })), vine(466, SLIDE, OVER), vine(34, LOOK, SLIDE), vine(466, ROUND, LOOK), vine(38, UNDER - LOW, ROUND), vine(462, STAIR - POST, UNDER)],
      floors: [
        // (a way in at its foot; at its right the mountain)
        { x0: 0, x1: WIDE, y: F, style }, solid(-60, 0, top, F - 170 - top), { x0: X1, x1: WIDE, y: LAST, style, thin: F - LAST },
        right(F), storey(0, 380, BACK), solid(210, 250, BACK - 60, 60),
        left(BACK), storey(120, 500, FIRST),
        right(FIRST), storey(0, 380, TURN),
        // (it hangs high, and behind him: he has come by under it. He goes back for it, hops for nothing, and turns; there it comes at him for the first time, stops, and he goes over it)
        vineL(HOP),
        // (one cord holds a gate down, two hold another up: into, over, over)
        vineR(CORDS),
        // (two lamps, and stone hangs down between: no one hop does for both. At the gate a ring)
        vineL(ROW), solid(246, 262, THROW + T, HIGH - T - 106),
        // (he comes up at the right and crosses it; its far end lies under a hole)
        vineR(THROW, 462), /* (a step at its edge: his knot lies near it, for the seesaw wants the room) */ solid(396, 462 - C, THROW - LOW, LOW),
        storey(120, 430, REST), solid(430, 500, REST, 14),
        // (a shaft, three vines side by side, a lamp by the left one, the right one, and so on, five of them: it climbs after him)
        vineR(SHAFT), /* (out of the shaft to the right only, onto a step that keeps him from walking back into it) */ storey(0, 190, OVER), storey(250 + C, 430, OVER), solid(250 + C, 316, OVER - LOW, LOW), solid(430, 500, OVER, 14),
        // (a lamp that rides to and fro; then a window, and nothing to do)
        vineR(SLIDE), vineL(LOOK),
        // (a stone he runs round: under it, up the step, over it, down)
        vineR(ROUND), solid(180, 340, ROUND - 120, 22), solid(110, 162, ROUND - LOW, LOW),
        // (a lantern in a dead end: what follows him comes in as he lands. He hops through and turns: it is in the air as he was, and he runs out under it)
        vineL(UNDER, 38), /* (the step he comes up onto stands before the way he came by, and the shelf is straight over it: he hops up through it, well clear of the vine, or his flick would take hold of that) */ solid(38 + C, 116, UNDER - LOW, LOW), solid(36, 100, UNDER - 2 * LOW, 14), storey(130, 410, DEEP), solid(398, 410, STAIR + T, DEEP - STAIR - T),
        // (two buds, and no other way up)
        vineR(STAIR, 462), /* (and here too a step at its edge: who hops under the second bud a little late came down in the hole, and stood a storey below; the lead, 12-30) */ solid(396, 462 - C, STAIR - POST, POST),
        // (three storeys at a run: every lamp he passes burns behind him, and the gate over them wants them all; a knot, and three more. All six in one go cost a child too much for one catch)
        /* (its end a little back from over the upper flower: a lean to the left met it from below; READ-2, 12-28) */ storey(0, 300, RUN), left(RUN), storey(120, 500, RUN2), solid(282, 318, RUN2 - 56, 56), right(RUN2), storey(0, 380, RUN3), solid(262, 298, RUN3 - 56, 56), solid(178, 214, RUN3 - 56, 56), left(RUN3), storey(120, 500, RUN4), right(RUN4),
        storey(0, 380, RUN5), solid(172, 208, RUN5 - 56, 56), left(RUN5), storey(120, 500, RUN6), solid(456, 500, RUN6 - UP, UP),
        // (its end well clear of the step under it, or he is in the stone as he jumps, and through it, by the shut gate)
        storey(0, 410, ALL),
        // (the last floor: he comes up at the left; a hop for it to do, the ring, and the way out behind it)
        storey(114, 500, LAST), solid(346, 370, LAST - 56, 56), solid(440, 500, top, LAST - 170 - top),
      ],
      // (at most six on any screen, the tallest phone's too, which shows seven storeys; Matt's rule, and it showed ten: 12-30)
      // (on his way, behind the gates he has opened, up the vines; never by a lamp that hangs high: his hop there has no other reason, and that is the question)
      petals: [
        { x: 380, floor: F, n: 3, apart: 180 },
        ...([[320, BACK], [230, FIRST], [300, TURN], [360, REST], [400, LOOK], [330, OVER], [420, UNDER], [200, RUN2], [340, RUN3], [190, RUN4], [330, RUN5], [560, LAST]] as const).map(([x, floor]) => ({ x: X0 + x, floor, n: 1 })),
        ...([[34, HOP + 60], [466, CORDS + 130], [34, ROW + 130], [462, THROW + 130], [466, SHAFT + 130], [466, SLIDE + 130], [34, LOOK + 130], [466, ROUND + 130], [462, STAIR + 130]] as const).map(([x, floor]) => ({ x: X0 + x, floor, n: 1 })),
        { x: X0 + 40, floor: REST + 170, n: 1 }, { x: X0 + 57, floor: LAST + 250, n: 1 },
      ],
      // (three of his knots are flags too: closed and opened again, the game begins there)
      flags: way === 'whole' ? [KNOTS[6], KNOTS[10], KNOTS[13]].map((q) => ({ ...q, own: true as const })) : [],
      behind: {
        knots: KNOTS,
        lanterns: NAMES.map((n) => { const l: BehindRow['lanterns'][number] = at(LAMPS[n]); return l.rides ? { ...l, rides: { ...l.rides, x1: X0 + l.rides.x1 } } : l.holds ? { ...l, holds: at(l.holds) } : l; }),
        gates: [
          { x: 368, top: FIRST - H + T, floor: FIRST, by: by('way') }, { x: 76, top: TURN - H + 14, floor: TURN, by: by('behind') }, { x: 424, top: CORDS + 14, floor: HOP, by: by('high') },
          { x: 100, top: ROW + 14, floor: CORDS, by: by('pull') }, { x: 76, top: ROW + 14, floor: CORDS, by: [], falls: by('low1', 'low2') },
          { x: 406, top: THROW + 14, floor: ROW, by: by('one', 'other') }, { x: 424, top: SLIDE + 14, floor: OVER, by: by('climb1', 'climb2', 'climb3', 'climb4', 'climb5') }, { x: 94, top: LOOK + 14, floor: SLIDE, by: by('rides') }, { x: 94, top: UNDER + 14, floor: ROUND, by: by('wicks') }, { x: 392, top: DEEP + T, floor: UNDER, by: by('dead') },
          { x: 262, top: RUN5 + T, floor: RUN4, by: by('run1', 'run2', 'run3') }, { x: 356, top: LAST + T, floor: ALL, by: by('run4', 'run5', 'run6') }, { x: 264, top: LAST - 170, floor: LAST, by: by('first', 'flown') }, { x: 450, top: LAST - 170, floor: LAST, by: [], out: true as const },
        ].map(at),
        rings: [{ x: 377, floor: ROW, side: 1 as const }, { x: 421, floor: LAST, side: 1 as const, last: true as const }, /* (here he needs it: without it, it is on him as the gate goes up) */ { x: 234, floor: LAST, side: 1 as const }].map(at),
        /* (the first: so high that he who pushes right three quarters of a second after it still comes down on the ledge; at + 100 a slow thumb fell back past its edge, and one of twelve never got up; the lead, 12-30) */
        boards: [{ x: 150, floor: THROW, half: 92, throws: TOSS + 150 }, { x: 145, floor: ALL, half: 88, throws: TOSS + 110 }].map(at),
        lies: { x0: 300, x1: X0 + 50, floor: F },
        cloth: { x: DOOR, floor: LAST },
        // (over to the right: sideways the board with his way on it hangs in the middle of the screen, and the cloth would be behind it)
        sights: [at({ x: 336, floor: LOOK }), /* (and once more, further up: more is sewn, and he is nearer) */ at({ x: 118, floor: STAIR, near: 1.35 })],
        sewn: { from: 7, each: 0.17 },
        // (round the stone, as he should: up the step, over it, down, and back underneath)
        shows: [{ knot: 10, after: 2, v: 230, way: ([[350, -26], [150, -26], [136, -84], [190, -146], [330, -146], [372, -110], [384, -26], [150, -26]] as const).map(([x, y]) => [X0 + x, ROUND + y] as const) }],
      },
    }],
  };
}
/** the same level in its paint (ART-W6; threadPaint.ts): its piece paints the whole view, so nothing of a world's own lies under it or over it (as 8-2: ownLight), and the flat drawing is gone */
export const paint98 = (s: Setting, way: Way98 = 'whole'): DirectLayout => { const L = level98(s, way), R = L.room!; return { ...L, gray: undefined, lean: true, ownLight: true, /* (nobody says a word in it, and the one beside him is another) */ dotAway: true, beats: L.beats.map((b) => (b.behind ? { ...b, behind: { ...b.behind, painted: { x0: R.x0, x1: R.x1, top: LAST - 240, foot: F } } } : b)) }; };
export const LEVEL_98: DirectLevel = { id: '9-8', layouts: [{ normal: paint98('normal'), easy: paint98('easy') }] };
/** the shortest way through it that asks everything (from its left wall, as above) */
const G = { cords: 3, shaft: 6, slide: 7, wicks: 8, dead: 9, half: 10, run: 11, last: 12 } as const;
const ROUTE: readonly Step98[] = ([
  { x: 50, y: F, knot: 0 }, { x: 380, y: F }, { x: 450, y: F - UP }, { x: 350, y: BACK }, { x: 120, y: BACK }, { x: 50, y: BACK - UP }, { x: 145, y: FIRST },
  { x: 334, y: FIRST, gate: 0, near: 24 }, { x: 392, y: FIRST }, { x: 450, y: FIRST - UP }, { x: 360, y: TURN },
  { x: 210, y: TURN, knot: 1 }, { x: 354, y: TURN }, { x: 110, y: TURN, gate: 1, near: 24 }, { x: 34, y: TURN }, { x: 34, y: HOP, climb: true },
  { x: 345, y: HOP, knot: 2 }, { x: 84, y: HOP, high: true }, { x: 390, y: HOP, gate: 2, near: 24 }, { x: 466, y: HOP }, { x: 466, y: CORDS, climb: true },
  { x: 296, y: CORDS, knot: 3 }, { x: 386, y: CORDS, high: 'low' }, { x: 262, y: CORDS, leap: -1, once: true }, { x: 122, y: CORDS, gate: G.cords, near: 14 }, { x: 34, y: CORDS }, { x: 34, y: ROW, climb: true },
  { x: 140, y: ROW, knot: 4 }, { x: 196, y: ROW, high: true }, { x: 336, y: ROW, high: true }, { x: 376, y: ROW, gate: 5, near: 14 }, { x: 462, y: ROW }, { x: 462, y: THROW - LOW, climb: true },
  { x: 365, y: THROW, knot: 5 }, { x: 58, y: REST, board: 0 }, { x: 210, y: REST, knot: 6 }, { x: 466, y: REST }, { x: 466, y: SHAFT, climb: true },
  { x: 350, y: SHAFT, knot: 7 }, { x: 162, y: SHAFT - 160, on: true }, { x: 338, y: SHAFT - 262, on: true }, { x: 162, y: SHAFT - 364, on: true }, { x: 338, y: SHAFT - 466, on: true }, { x: 162, y: SHAFT - 568, on: true }, { x: 250, y: SHAFT - 586, on: true }, { x: 250, y: OVER - LOW, climb: true }, { x: 390, y: OVER, gate: G.shaft, near: 24 }, { x: 466, y: OVER }, { x: 466, y: SLIDE, climb: true },
  { x: 315, y: SLIDE, knot: 8, till: { lamp: 'rides', x: 412 } }, { x: 266, y: SLIDE, high: 'low' }, { x: 128, y: SLIDE, gate: G.slide, near: 24 }, { x: 34, y: SLIDE }, { x: 34, y: LOOK, climb: true },
  { x: 185, y: LOOK, knot: 9 }, { x: 466, y: LOOK }, { x: 466, y: ROUND, climb: true },
  { x: 350, y: ROUND, knot: 10 }, { x: 136, y: ROUND - LOW }, { x: 260, y: ROUND - 120, from: 150 }, { x: 380, y: ROUND, again: { gate: G.wicks, back: 2 } }, { x: 136, y: ROUND - LOW, near: 26 }, { x: 38, y: ROUND }, { x: 38, y: UNDER - LOW, climb: true },
  { x: 150, y: UNDER, knot: 11 }, { x: 92, y: UNDER - LOW }, { x: 80, y: UNDER - 2 * LOW }, { x: 156, y: DEEP, from: 84 }, { x: 194, y: DEEP, leap: 1 },
  { x: 88, y: UNDER - 2 * LOW, off: DEEP }, { x: 358, y: UNDER, gate: G.dead, near: 24 }, { x: 462, y: UNDER }, { x: 462, y: STAIR - POST, climb: true },
  { x: 180, y: STAIR, knot: 12 }, { x: 276, y: STAIR, high: 'low' }, { x: 366, y: STAIR, high: 'low' }, { x: 276, y: STAIR - 90, from: 120, lit: NAMES.indexOf('up') }, { x: 358, y: STAIR - 182, twice: true }, { x: 272, y: RUN, twice: true },
  { x: 215, y: RUN, knot: 13 }, { x: 110, y: RUN }, { x: 40, y: RUN - UP, from: 105 }, { x: 145, y: RUN2, from: 76 }, { x: 300, y: RUN2 - 56 }, { x: 390, y: RUN2 }, { x: 456, y: RUN2 - UP, from: 105 }, { x: 360, y: RUN3, from: 76 },
  { x: 280, y: RUN3 - 56 }, { x: 196, y: RUN3 - 56 }, { x: 110, y: RUN3 }, { x: 40, y: RUN3 - UP, from: 105 }, { x: 145, y: RUN4, from: 76 }, { x: 228, y: RUN4, gate: G.half, near: 24 }, { x: 340, y: RUN4, knot: 14 }, { x: 390, y: RUN4 }, { x: 456, y: RUN4 - UP, from: 105 }, { x: 360, y: RUN5, from: 76 },
  { x: 190, y: RUN5 - 56 }, { x: 110, y: RUN5 }, { x: 40, y: RUN5 - UP, from: 105 }, { x: 145, y: RUN6, from: 76 }, { x: 390, y: RUN6 }, { x: 472, y: RUN6 - UP, from: 105 }, { x: 382, y: ALL, from: 105, gate: G.run, near: 24 },
  { x: 300, y: ALL, knot: 15 }, { x: 233, y: ALL - 5 }, { x: 233, y: ALL - 5, high: true }, { x: 57, y: LAST, board: 1 }, { x: 230, y: LAST, gate: G.last, near: 24 },
  { x: 304, y: LAST, knot: 16 }, { x: 421, y: LAST, hold: 1 },
] satisfies Array<Omit<Step98, 'till'> & { till?: { lamp: string; x: number } }>).map((q) => ({ ...at(q), ...(q.till ? { till: { lamp: NAMES.indexOf(q.till.lamp as keyof typeof LAMPS), x: X0 + q.till.x } } : {}) }) as Step98);
export const route98 = (way: Way98): readonly Step98[] => ROUTE.slice(ROUTE.findIndex((q) => q.knot === FROM[way]));
