/**
 * 9-9, THE HOARD (World 9; w9-picks.md; ENG-W5D, ENG-W6MUD): "I've only got two hands!" Seven rooms of somebody who keeps everything, one after the other; at the end of each a board with two hooks, and he hangs up what
 * he still carries: it is somebody's house.
 *   one    each thing by itself: a sock before a hot floor, a stick before a high ledge; and at the third, a lid before a passage a coal rolls through, both his hands are full
 *   two    WHICH TWO? Three things up in a loft; the vine lets him keep one hand's; the hot floor's door wants the sock, and he needs the sock to come back for what he left
 *   pipe   it works without him: the stick lies in a pipe he is too big for. He takes the lid OFF the hole, and the coals that took everything from him roll it out to him
 *   shaft  all three are wanted below, and he has two hands: what he drops down the shaft is there before him
 *   boards two shafts, and below each somebody's place for one thing, seen from up here: what he lets go falls where he stands, and into its place if it is the right one. The wrong one costs him a climb
 *   three  a door that wants all three, up a ledge and over a hot floor a coal rolls along: two hands, so what goes first? In the sock, with the lid before him
 *   door   a table for two, a page under a door, and a door with no lock: with empty hands he knocks (visit.ts)
 * Nobody can be locked out and nothing here takes a heart (twoHands.ts, hoardWays.ts plays every order of each room before a thumb does).
 */
import { CLIMB_CLEAR } from '../vineTop.ts';
import type { HoardMap, Place, Way } from '../hoardWays.ts';
import type { HoardRow } from '../twoHands.ts';
import type { VisitRow } from '../visit.ts';
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

export type Way99 = 'whole' | 'one' | 'two' | 'pipe' | 'shaft' | 'boards' | 'three' | 'door';
const style = 'moss_stone' as const, F = 1000, LOFT = F - 280, TOP = LOFT - 200, LEDGE = F - 230, LOW = LEDGE - 108, /** the top of every wall and low roof: out of reach of his stick and a hop on top of it (from a ledge at 480 it was not, and he went round the lid's lock over the roof) */ SKY = TOP - 300, /* (the ground goes on down out of the picture) */ DEEP = F + 220;
/** the second room's own numbers (world x with the room at 0): it is also a toy by itself */
export const H99 = { floor: F, loft: LOFT, ledge: LEDGE, vine: 810, start: 640, hot: 1010, cool: 1800, shape: 1988, door: 2080, step: 2420, low: 2580, hole: 2990, last: 3080 } as const;
/** a ledge's lip stands out over the way up to it: who stands on it is up there (one px off the ledge he was `under` it on the map, and the way changed under him with every step) */
const LIP = 46, UNDER = LEDGE + 14;
interface Room { floors: Floor[]; climbs?: Beat['climbs']; hoard?: HoardRow; visit?: VisitRow; /** how long it is */ long: number; petals?: ReadonlyArray<readonly [number, number]> }
const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin });
/** a low roof over a passage, its middle and end */
const roof = (x0: number, x1: number): Floor => ({ x0, x1, y: SKY, style, thin: LOW - SKY, roof: true });

/** the wall over a door in a ledge (back over it on his stick he was shut out of his own room) */
const over = (x: number): Floor => solid(x - 10, x + 10, SKY, LEDGE - 150 - SKY);
/** ONE THING AT A TIME, and at the third he has no hand left */
const A = { sock: 330, hot: 560, cool: 1140, stick: 1310, step: 1570, lid: 1710, low: 1870, hole: 2280, door: 2372, hooks: 2540, back: 2640, long: 2750 } as const;
function one(easy: boolean): Room {
  const S = 0, C = 1, L = 2, P = 3, O = 4, G = A;
  const places: Place[] = [
    { name: 'the porch', x0: 0, x1: G.hot, top: SKY, floor: F }, { name: 'under the ledge', x0: G.cool, x1: G.step, top: UNDER, floor: F }, { name: 'the ledge', x0: G.step - LIP, x1: G.low, top: SKY, floor: LEDGE },
    { name: 'the passage', x0: G.low, x1: G.door, top: SKY, floor: LEDGE, sheds: L }, { name: 'the hooks', x0: G.door, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: S, to: C, needs: 'sock', at: G.hot - 40 }, { from: C, to: S, needs: 'sock', at: G.cool + 40 },
    { from: C, to: L, needs: 'stick', makes: 0, at: G.step - 100 }, { from: C, to: L, rope: 0, vine: true, at: G.step - 16 }, { from: L, to: C, off: true, at: G.step + 20 },
    { from: L, to: P, needs: 'lid', at: G.low - 20 }, { from: L, to: P, open: 0, at: G.low - 20 }, { from: P, to: L, at: G.low + 20 }, { from: P, to: O, open: 0, at: G.door - 40 },
  ];
  return {
    long: G.long, petals: [[210, F], [440, F], [720, F - 60], [980, F - 60], [1210, F], [1440, F - 170], [1670, LEDGE], [2010, LEDGE], [2170, LEDGE], [2460, LEDGE]],
    floors: [{ x0: 0, x1: G.step, y: F, style }, solid(G.step, G.long, LEDGE, DEEP - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), roof(G.low, G.door + 10), over(G.back)],
    hoard: {
      things: [{ kind: 'sock', x: G.sock, floor: F }, { kind: 'stick', x: G.stick, floor: F }, { kind: 'lid', x: G.lid, floor: LEDGE }],
      shapes: [{ kind: 'lid', x: G.hole, floor: LEDGE }],
      doors: [{ x: G.door, top: LOW, floor: LEDGE, by: [0] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      hot: { x0: G.hot, x1: G.cool, floor: F }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], coals: [{ from: 0, to: G.low - 60, every: 1.7, v: 210 }],
      /* (the first time a tap is worth something: both full, and the lid at his feet) */ hints: [{ x0: G.step - 30, x1: G.low, floor: LEDGE, hands: 'full', by: true, after: 1, text: 'Tap to put one down. Nothing gets lost.' }, ...(easy ? [{ x0: G.cool, x1: G.step, floor: F, holds: 'stick' as const, after: 8, text: 'Flick up, with the stick!' }] : [])],
      hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** WHICH TWO */
const L = 0, H = 1, D = 2, R = 3, T = 4, E = 5, X = 6;
export const HOARD_MAP: HoardMap = {
  places: [
    { name: 'the loft', x0: 400, x1: 862, top: TOP, floor: LOFT }, { name: 'the hall', x0: 400, x1: H99.hot, top: LOFT + 14, floor: F }, { name: 'before the door', x0: H99.cool, x1: H99.door, top: LOFT + 14, floor: F }, { name: 'under the ledge', x0: H99.door, x1: H99.step, top: UNDER, floor: F },
    { name: 'the ledge', x0: H99.step - LIP, x1: H99.low, top: SKY, floor: LEDGE }, { name: 'the low passage', x0: H99.low, x1: H99.last, top: TOP, floor: LEDGE, /* (a coal takes it along) */ sheds: R }, { name: 'out', x0: H99.last, x1: 3420, top: TOP, floor: LEDGE },
  ],
  ways: [
    { from: L, to: H, vine: true, at: H99.vine }, { from: H, to: L, vine: true, at: H99.vine },
    { from: H, to: D, needs: 'sock', at: H99.hot - 40 }, { from: D, to: H, needs: 'sock', at: H99.cool + 40 },
    { from: D, to: R, open: 0, at: H99.door - 40 }, { from: R, to: D, open: 0, at: H99.door + 40 },
    { from: R, to: T, needs: 'stick', makes: 0, at: H99.step - 100 }, { from: R, to: T, rope: 0, vine: true, at: H99.step - 16 }, { from: T, to: R, off: true, at: H99.step + 20 },
    { from: T, to: E, needs: 'lid', at: H99.low - 20 }, { from: T, to: E, open: 1, at: H99.low - 20 }, { from: E, to: T, at: H99.low + 20 },
    { from: E, to: X, open: 1, at: H99.last - 40 },
  ],
  end: X,
};
export function two(/** a room of the whole level: he comes in from the left */ inIt: boolean): Room {
  const G = H99, map: HoardMap = inIt ? { ...HOARD_MAP, places: HOARD_MAP.places.map((p, i) => (i ? p : { ...p, x0: 0, top: SKY })) } : HOARD_MAP;
  return {
    long: 3420, climbs: [{ x: G.vine, top: LOFT, bottom: F }], petals: [[300, LOFT], [810, F - 130], [930, F], [1250, F - 60], [1560, F - 60], [1880, F], [2230, F], [2360, F - 170], [2520, LEDGE], [2760, LEDGE], [2900, LEDGE], [3200, LEDGE]],
    floors: [
      { x0: inIt ? 400 : 0, x1: 3420, y: F, style }, inIt ? solid(0, 400, LOFT, DEEP - LOFT) : solid(0, 400, TOP, F - TOP), /* (no stick takes him up through it) */ { ...solid(inIt ? 120 : 0, 884, TOP - 40, 40), roof: true }, solid(862, 884, TOP, LOFT + 14 - TOP),
      // (loose boards over the shaft: they hold him, and nothing he puts down)
      { x0: 400, x1: 760, y: LOFT, style, thin: 24, roof: true }, solid(760, 884, LOFT, 14),
      // the sock's door, in a wall
      solid(G.door - 10, G.door + 10, SKY, F - 150 - SKY),
      // the ledge, and the low passage
      solid(G.step, 3420, LEDGE, DEEP - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), roof(G.low, inIt ? G.last + 10 : 3420), ...(inIt ? [over(3360)] : []),
    ],
    hoard: {
      things: [{ kind: 'sock', x: 480, floor: LOFT }, { kind: 'stick', x: 570, floor: LOFT }, { kind: 'lid', x: 706, floor: LOFT }],
      shapes: [{ kind: 'sock', x: G.shape, floor: F }, { kind: 'lid', x: G.hole, floor: LEDGE }],
      doors: [{ x: G.door, top: F - 150, floor: F, by: [0] }, { x: G.last, top: LEDGE - 108, floor: LEDGE, by: [1] }, ...(inIt ? [{ x: 3360, top: LEDGE - 150, floor: LEDGE, by: [], behind: true as const }] : [])],
      /* (upright what he has to choose for lies two pictures away: the ledge with its rope, and always one of the coals) */ look: { x0: 420, x1: 862, floor: LOFT, to: [G.step + 165, LEDGE] },
      hints: [{ x0: 410, x1: 862, floor: LOFT, hands: 'free', after: 0.5, text: "You've only got two hands! Which two?" }], loose: [{ x0: 760, x1: 862, floor: LOFT }], hot: { x0: G.hot, x1: G.cool, floor: F }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], coals: [{ from: 1, to: G.step - 34, every: 1.5, v: 230 }],
      ...(inIt ? { hooks: { x: 3290, at: [3190, 3250] as const, floor: LEDGE } } : {}), map,
    },
  };
}
/** IT WORKS WITHOUT HIM: a stick in a pipe he is too big for, and at the pipe's other end a hole with its lid on */
const P2 = { shelf: 160, pipe: 470, stick: 930, end: 1040, /** right by the pipe: with a lane between them a slow thumb dropped into it in step with the coals, and was up on the pipe again each time */ hole: 1086, step: 1400, shape: 1560, door: 1656, hooks: 1800, back: 1900, long: 2000, /** its top, and the slit under it: a coal and a stick get through, not he */ top: F - 84, slit: 34, /** they go out just before its mouth: further, and they threw him back from it for ever, his lid up on the pipe */ coals: 406 } as const;
function pipe(): Room {
  const I = 0, M = 1, R = 2, /* 3: in the pipe */ T = 4, U = 5, O = 6, G = P2;
  const places: Place[] = [
    { name: 'the shelf', x0: 0, x1: G.shelf, top: SKY, floor: LEDGE }, { name: 'before the pipe', x0: G.shelf, x1: G.pipe, top: SKY, floor: F }, { name: 'on the pipe', x0: G.pipe - 12, x1: G.end + 12, top: SKY, floor: G.top },
    { name: 'in the pipe', x0: G.pipe, x1: G.end, top: F - 60, floor: F, rolls: { shape: 0, to: M } }, { name: 'at the hole', x0: G.end, x1: G.step, top: UNDER, floor: F },
    { name: 'the ledge', x0: G.step - LIP, x1: G.door, top: SKY, floor: LEDGE }, { name: 'out', x0: G.door, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: I, to: M, off: true, at: G.shelf - 20 }, { from: M, to: R, at: G.pipe - 30 }, { from: R, to: M, off: true, at: G.pipe + 20 }, { from: R, to: T, off: true, at: G.end - 20 }, { from: T, to: R, at: G.end + 30 },
    { from: T, to: U, needs: 'stick', makes: 0, at: G.step - 100 }, { from: T, to: U, rope: 0, vine: true, at: G.step - 16 }, { from: U, to: T, off: true, at: G.step + 20 }, { from: U, to: O, open: 0, at: G.door - 40 },
  ];
  return {
    long: G.long, petals: [[230, F], [380, F], [600, G.top], [900, G.top], [1210, F], [1320, F - 170], [1470, LEDGE], [1740, LEDGE]],
    floors: [
      solid(0, G.shelf, LEDGE, DEEP - LEDGE), { x0: G.shelf, x1: G.step, y: F, style }, solid(G.pipe, G.end, G.top, F - G.slit - G.top), solid(G.step - 34, G.step, LEDGE, 14), solid(G.step, G.long, LEDGE, DEEP - LEDGE),
      over(G.door), over(G.back),
    ],
    hoard: {
      things: [{ kind: 'stick', x: G.stick, floor: F }, { kind: 'lid', x: G.hole, floor: F, in: 0 }],
      shapes: [{ kind: 'lid', x: G.hole, floor: F }, { kind: 'lid', x: G.shape, floor: LEDGE }],
      doors: [{ x: G.door, top: LEDGE - 150, floor: LEDGE, by: [1] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      pipes: [{ x0: G.pipe, x1: G.end, top: G.top, floor: F }], ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], coals: [{ from: 0, to: G.coals, every: 2, v: 260, spits: G.hole - G.end + 10 }], hints: [{ x0: G.shelf, x1: G.step, floor: F, shape: 0, after: 15, text: 'What if you lift the lid?' }], hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** THE SHAFT CARRIES FOR HIM: all three are wanted below; what he puts down on the loose boards is there before him */
const B4 = { /* (it hops by him and lies down last, and looks back at him: he comes to it with both hands full) */ sock: 470, stick: 210, lid: 340, boards: 700, vine: 780, wall: 860, stickIn: 1000, lidIn: 1130, door: 1236, hot: 1330, cool: 1950, up: 2090, /* (the ledge begins beside its vine: vineTop.ts CLIMB_CLEAR) */ top: 2090 + CLIMB_CLEAR, hooks: 2300, back: 2390, long: 2490 } as const;
function shaft(): Room {
  const U = 0, V = 1, B = 2, S = 3, C = 4, O = 5, G = B4;
  const places: Place[] = [
    { name: 'up here', x0: 0, x1: G.boards, top: SKY, floor: LEDGE }, { name: 'the loose boards', x0: G.boards, x1: G.wall, top: SKY, floor: LEDGE, sheds: B }, { name: 'below', x0: G.boards - 200, x1: G.door, top: LEDGE + 14, floor: F },
    { name: 'before the hot floor', x0: G.door, x1: G.hot, top: LEDGE + 14, floor: F }, { name: 'past it', x0: G.cool, x1: G.top, top: LEDGE + 14, floor: F }, { name: 'the hooks', x0: G.top, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: U, to: V, at: G.boards - 20 }, { from: V, to: U, at: G.boards + 20 }, { from: V, to: B, vine: true, at: G.vine }, { from: B, to: V, vine: true, at: G.vine }, { from: B, to: S, open: 0, at: G.door - 40 }, { from: S, to: B, open: 0, at: G.door + 40 },
    { from: S, to: C, needs: 'sock', at: G.hot - 40 }, { from: C, to: S, needs: 'sock', at: G.cool + 40 }, { from: C, to: O, vine: true, at: G.up },
  ];
  return {
    long: G.long, climbs: [{ x: G.vine, top: LEDGE, bottom: F }, { x: G.up, top: LEDGE + 14, bottom: F }], petals: [[120, LEDGE], [580, LEDGE], [780, F - 110], [900, F], [1283, F], [1510, F - 60], [1760, F - 60], [2010, F], [G.up, F - 120], [2220, LEDGE]],
    floors: [
      { x0: 0, x1: G.top, y: F, style }, solid(0, G.boards - 200, LEDGE, DEEP - LEDGE), { x0: G.boards - 200, x1: G.boards, y: LEDGE, style, thin: 24, roof: true }, solid(G.boards, G.wall, LEDGE, 14),
      // (a wall over the way on: down is the way)
      solid(G.wall, G.wall + 22, SKY, LEDGE + 14 - SKY), { x0: G.wall, x1: G.up - 60, y: LEDGE, style, thin: 24, roof: true }, solid(G.door - 10, G.door + 10, LEDGE + 24, F - 150 - LEDGE - 24),
      solid(G.top, G.long, LEDGE, DEEP - LEDGE), over(G.back),
    ],
    hoard: {
      things: [{ kind: 'sock', x: G.sock, floor: LEDGE }, { kind: 'stick', x: G.stick, floor: LEDGE }, { kind: 'lid', x: G.lid, floor: LEDGE }],
      shapes: [{ kind: 'stick', x: G.stickIn, floor: F }, { kind: 'lid', x: G.lidIn, floor: F }],
      doors: [{ x: G.door, top: F - 150, floor: F, by: [0, 1] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      loose: [{ x0: G.boards, x1: G.wall, floor: LEDGE }], hot: { x0: G.hot, x1: G.cool, floor: F }, hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** TWO SHAFTS, one thing for each */
const E5 = { stick: 190, lid: 300, a0: 420, a1: 660, hole: 540, vineA: 620, b0: 800, b1: 1060, stickIn: 980, vineB: 880, door: 1150, s1: 1330, s2: 1410, s3: 1490, hooks: 1620, back: 1720, long: 1820, coals: 834 } as const;
function boards(): Room {
  const U = 0, A = 1, M = 2, B = 3, CA = 4, CB = 5, S = 6, O = 7, G = E5, low = LEDGE + 14;
  const places: Place[] = [
    { name: 'up here', x0: 0, x1: G.a0, top: SKY, floor: LEDGE }, { name: 'the first boards', x0: G.a0, x1: G.a1, top: SKY, floor: LEDGE, sheds: CA }, { name: 'between them', x0: G.a1, x1: G.b0, top: SKY, floor: LEDGE }, { name: 'the other boards', x0: G.b0, x1: G.b1, top: SKY, floor: LEDGE, sheds: CB },
    { name: 'the first cellar', x0: G.a0, x1: G.a1, top: low, floor: F, rolls: { shape: 0, to: CB } }, { name: 'the other cellar', x0: G.a1, x1: G.door, top: low, floor: F }, { name: 'the stairs', x0: G.door, x1: G.s3, top: low, floor: F }, { name: 'out', x0: G.b1, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: U, to: A, at: G.a0 - 20 }, { from: A, to: U, at: G.a0 + 20 }, { from: A, to: M, at: G.a1 - 20 }, { from: M, to: A, at: G.a1 + 20 }, { from: M, to: B, at: G.b0 - 20 }, { from: B, to: M, at: G.b0 + 20 },
    { from: A, to: CA, vine: true, at: G.vineA }, { from: CA, to: A, vine: true, at: G.vineA }, { from: B, to: CB, vine: true, at: G.vineB }, { from: CB, to: B, vine: true, at: G.vineB }, { from: CB, to: S, open: 0, at: G.door - 40 }, { from: S, to: CB, open: 0, at: G.door + 40 }, { from: S, to: O, at: G.s1 - 30 },
  ];
  return {
    long: G.long, climbs: [{ x: G.vineA, top: LEDGE, bottom: F }, { x: G.vineB, top: LEDGE, bottom: F }], petals: [[110, LEDGE], [370, LEDGE], [G.vineB, F - 110], [1240, F], [G.s1 + 40, F - 77], [G.s2 + 40, F - 154], [1560, LEDGE]],
    floors: [
      solid(0, G.a0, LEDGE, DEEP - LEDGE), { x0: G.a0, x1: G.s3, y: F, style }, solid(G.a0, G.a1, LEDGE, 14), /* (a slit under it: a coal gets through, not he) */ solid(G.a1, G.b0, LEDGE, F - 36 - LEDGE), solid(G.b0, G.b1, LEDGE, 14),
      // (a wall over the way on: down is the way)
      solid(G.b1, G.b1 + 22, SKY, LEDGE + 14 - SKY), { x0: G.b1, x1: G.s1 - 60, y: LEDGE, style, thin: 24, roof: true }, solid(G.door - 10, G.door + 10, LEDGE + 24, F - 150 - LEDGE - 24),
      solid(G.s1, G.s2, F - 77, DEEP - F + 77), solid(G.s2, G.s3, F - 154, DEEP - F + 154), solid(G.s3, G.long, LEDGE, DEEP - LEDGE), over(G.back),
    ],
    hoard: {
      things: [{ kind: 'stick', x: G.stick, floor: LEDGE }, { kind: 'lid', x: G.lid, floor: LEDGE }],
      shapes: [{ kind: 'lid', x: G.hole, floor: F, catches: 130 }, { kind: 'stick', x: G.stickIn, floor: F, catches: 180 }],
      doors: [{ x: G.door, top: F - 150, floor: F, by: [0, 1] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      pipes: [{ x0: G.a1, x1: G.b0, top: LEDGE, floor: F, clears: 1 }], peeps: { x: (G.a1 + G.b0) / 2, floor: LEDGE }, loose: [{ x0: G.a0, x1: G.a1, floor: LEDGE }, { x0: G.b0, x1: G.b1, floor: LEDGE }], coals: [{ from: 0, to: G.coals, every: 1.5, v: 230 }], hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** ALL THREE, and two hands */
const C3 = { land: 180, sock: 420, stick: 540, lid: 660, step: 960, hot: 1210, cool: 1930, sockIn: 2025, stickIn: 2150, lidIn: 2275, door: 2380, long: 2570 } as const;
function three(): Room {
  const I = 0, B = 1, U = 2, S = 3, O = 4, G = C3;
  const places: Place[] = [
    { name: 'the step in', x0: 0, x1: G.land, top: SKY, floor: LEDGE }, { name: 'below', x0: G.land, x1: G.step, top: UNDER, floor: F }, { name: 'up here', x0: G.step - LIP, x1: G.hot, top: SKY, floor: LEDGE },
    { name: 'before the great door', x0: G.cool, x1: G.door, top: SKY, floor: LEDGE }, { name: 'out', x0: G.door, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: I, to: B, off: true, at: G.land - 20 }, { from: B, to: U, needs: 'stick', makes: 0, at: G.step - 100 }, { from: B, to: U, rope: 0, vine: true, at: G.step - 16 }, { from: U, to: B, off: true, at: G.step + 20 },
    { from: U, to: S, needs: 'sock', also: 'lid', unless: 0, at: G.hot - 40 }, /* (he goes, and the coal rolls what he left lying there over to him) */ { from: S, to: U, needs: 'sock', sweeps: 0, at: G.cool + 40 }, { from: S, to: O, open: 0, at: G.door - 40 },
  ];
  return {
    long: G.long, petals: [[300, F], [780, F], [900, F - 170], [1080, LEDGE], [1380, LEDGE - 60], [1670, LEDGE - 60], [1965, LEDGE], [2470, LEDGE]],
    floors: [solid(0, G.land, LEDGE, DEEP - LEDGE), { x0: G.land, x1: G.step, y: F, style }, solid(G.step, G.long, LEDGE, DEEP - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), solid(G.door - 10, G.door + 10, SKY, LEDGE - 170 - SKY)],
    hoard: {
      things: [{ kind: 'sock', x: G.sock, floor: F }, { kind: 'stick', x: G.stick, floor: F }, { kind: 'lid', x: G.lid, floor: F }],
      shapes: [{ kind: 'lid', x: G.lidIn, floor: LEDGE }, { kind: 'stick', x: G.stickIn, floor: LEDGE }, { kind: 'sock', x: G.sockIn, floor: LEDGE }],
      doors: [{ x: G.door, top: LEDGE - 170, floor: LEDGE, by: [0, 1, 2], keeps: true }],
      hot: { x0: G.hot, x1: G.cool, floor: LEDGE }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], /* (over the hot floor, no further: what he leaves up here stays) */ coals: [{ from: 0, to: G.hot + 20, every: 1.5, v: 230 }], frees: { thing: 0, past: G.door + 150 }, map: { places, ways, end: O },
    },
  };
}
/** THE TABLE FOR TWO, and a door to knock at; `sock`: where the one who comes with him gets down, from this room's left */
const D4 = { twig: 260, table: 640, door: 1180, exit: 1300, long: 1440 } as const;
const door = (sock: number, past: number): Room => ({
  long: D4.long, petals: [[420, LEDGE], [900, LEDGE]], floors: [solid(0, D4.long, LEDGE, DEEP - LEDGE), solid(D4.door - 10, D4.door + 10, SKY, LEDGE - 176 - SKY)],
  visit: { door: { x: D4.door, top: LEDGE - 176 }, floor: LEDGE, guest: { x: sock, past }, twig: D4.twig, table: D4.table },
});

const moved = (r: Room, dx: number, first: boolean): Room => {
  const m = <Q extends { x: number }>(q: Q): Q => ({ ...q, x: q.x + dx }), h = r.hoard, v = r.visit;
  return {
    long: r.long, petals: r.petals?.map(([x, y]) => [x + dx, y] as const), floors: r.floors.map((q) => ({ ...q, x0: q.x0 + dx, x1: q.x1 + dx })), climbs: r.climbs?.map((c) => ({ ...c, x: (c as { x: number }).x + dx })) as Beat['climbs'],
    ...(h ? { hoard: { ...h, ...(first ? {} : { from: dx }), things: h.things.map(m), shapes: h.shapes.map(m), doors: h.doors.map(m), hot: h.hot && { ...h.hot, x0: h.hot.x0 + dx, x1: h.hot.x1 + dx }, ropes: h.ropes?.map(m), look: h.look && { ...h.look, x0: h.look.x0 + dx, x1: h.look.x1 + dx, to: [h.look.to[0] + dx, h.look.to[1]] as const }, peeps: h.peeps && m(h.peeps), pipes: h.pipes?.map((q) => ({ ...q, x0: q.x0 + dx, x1: q.x1 + dx })), loose: h.loose?.map((q) => ({ ...q, x0: q.x0 + dx, x1: q.x1 + dx })), coals: h.coals?.map((c) => ({ ...c, to: c.to + dx })),
      hints: h.hints?.map((q) => ({ ...q, x0: q.x0 + dx, x1: q.x1 + dx })), hooks: h.hooks && { ...h.hooks, x: h.hooks.x + dx, at: [h.hooks.at[0] + dx, h.hooks.at[1] + dx] as const }, frees: h.frees && { ...h.frees, past: h.frees.past + dx },
      map: h.map && { ...h.map, places: h.map.places.map((p) => ({ ...p, x0: p.x0 + dx, x1: p.x1 + dx })), ways: h.map.ways.map((w) => ({ ...w, at: w.at + dx })) } } } : {}),
    ...(v ? { visit: { ...v, door: m(v.door), guest: { x: v.guest.x + dx, past: v.guest.past + dx }, twig: v.twig + dx, table: v.table + dx } } : {}),
  };
};
/** where each room of the whole level begins */
const AT = ((n) => { let x = 0; return Object.fromEntries(n.map(([k, long]) => { const at = x; x += long; return [k, at]; })) as Record<Exclude<Way99, 'whole'>, number>; })([['one', A.long], ['two', 3420], ['pipe', P2.long], ['shaft', B4.long], ['boards', E5.long], ['three', C3.long], ['door', D4.long]] as const);
export const S99 = { at: AT, floor: F, ledge: LEDGE, loft: LOFT, one: A, two: H99, pipe: P2, shaft: B4, boards: E5, three: C3, door: D4, long: AT.door + D4.long } as const;
const START: Record<Way99, { x: number; floor: number }> = { whole: { x: 110, floor: F }, one: { x: 110, floor: F }, two: { x: AT.two + 60, floor: LOFT }, pipe: { x: AT.pipe + 60, floor: LEDGE }, shaft: { x: AT.shaft + 60, floor: LEDGE }, boards: { x: AT.boards + 60, floor: LEDGE }, three: { x: AT.three + 60, floor: LEDGE }, door: { x: AT.door + 60, floor: LEDGE } };
export function level99(s: Setting, way: Way99 = 'whole'): DirectLayout {
  const rooms = ([['one thing at a time', one(s === 'easy'), AT.one], ['which two', two(true), AT.two], ['it works without him', pipe(), AT.pipe], ['the shaft', shaft(), AT.shaft], ['two shafts', boards(), AT.boards], ['all three', three(), AT.three], ['the door', door(C3.sockIn - C3.long, C3.door + 150 - C3.long), AT.door]] as const).map(([name, r, x]) => ({ name, x, r: moved(r, x, !x) }));
  return {
    width: S99.long, height: F + 220, spawn: START[way], exit: { x: AT.door + D4.exit, floor: LEDGE }, gray: true,
    beats: rooms.map(({ name, x, r }) => ({
      name, x0: x, x1: x + r.long, climbs: r.climbs, floors: r.floors, hot: [], ...(r.hoard ? { hoard: r.hoard } : {}), ...(r.visit ? { visit: r.visit } : {}),
      petals: r.petals!.map(([px, y]) => ({ x: px, floor: y, n: 1 })),
      ...(x ? { flags: [{ x: x + 60, floor: x === AT.two ? LOFT : LEDGE }] } : {}),
    })),
  };
}
/** the level itself, in its paint */
export const paint99 = (s: Setting): DirectLayout => ({ ...level99(s), gray: undefined });
export const LEVEL_99: DirectLevel = { id: '9-9', layouts: [{ normal: paint99('normal'), easy: paint99('easy') }] };
