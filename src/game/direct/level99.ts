/**
 * 9-9, THE HOARD (World 9; w9-picks.md; ENG-W5D): "I've only got two hands!" Five rooms of somebody who keeps everything, one after the other; at the end of each a board with two hooks, and he hangs up what
 * he still carries: it is somebody's house.
 *   one    each thing by itself: a sock before a hot floor, a stick before a high ledge; and at the third, a lid before a passage a coal rolls through, both his hands are full
 *   two    WHICH TWO? Three things up in a loft; the vine lets him keep one hand's; the hot floor's door wants the sock, and he needs the sock to come back for what he left
 *   shaft  all three are wanted below, and he has two hands: what he drops down the shaft is there before him
 *   three  a door that wants all three, up a ledge and over a hot floor a coal rolls along: two hands, so what goes first? In the sock, with the lid before him
 *   door   a table for two, a page under a door, and a door with no lock: with empty hands he knocks (visit.ts)
 * Nobody can be locked out and nothing here takes a heart (twoHands.ts, hoardWays.ts plays every order of each room before a thumb does).
 */
import { CLIMB_CLEAR } from '../vineTop.ts';
import type { HoardMap, Place, Way } from '../hoardWays.ts';
import type { HoardRow } from '../twoHands.ts';
import type { VisitRow } from '../visit.ts';
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';

export type Way99 = 'whole' | 'one' | 'two' | 'shaft' | 'three' | 'door';
const style = 'moss_stone' as const, F = 1000, LOFT = F - 280, TOP = LOFT - 200, LEDGE = F - 230, LOW = LEDGE - 108, SKY = TOP - 40, /* (the ground goes on down out of the picture) */ DEEP = F + 220;
/** the second room's own numbers (world x with the room at 0): it is also a toy by itself */
export const H99 = { floor: F, loft: LOFT, ledge: LEDGE, vine: 810, start: 640, hot: 1010, cool: 1800, shape: 1988, door: 2080, step: 2420, low: 2580, hole: 2990, last: 3080 } as const;
interface Room { floors: Floor[]; climbs?: Beat['climbs']; hoard?: HoardRow; visit?: VisitRow; /** how long it is */ long: number; petals?: ReadonlyArray<readonly [number, number]> }
const solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin });
/** a low roof over a passage, its middle and end */
const roof = (x0: number, x1: number): Floor => ({ x0, x1, y: TOP, style, thin: LOW - TOP, roof: true });

/** ONE THING AT A TIME, and at the third he has no hand left */
const A = { sock: 330, hot: 560, cool: 1030, stick: 1200, step: 1460, lid: 1600, low: 1760, hole: 2170, door: 2262, hooks: 2430, back: 2530, long: 2640 } as const;
function one(): Room {
  const S = 0, C = 1, L = 2, P = 3, O = 4, G = A;
  const places: Place[] = [
    { name: 'the porch', x0: 0, x1: G.hot, top: SKY, floor: F }, { name: 'under the ledge', x0: G.cool, x1: G.step, top: SKY, floor: F }, { name: 'the ledge', x0: G.step, x1: G.low, top: SKY, floor: LEDGE },
    { name: 'the passage', x0: G.low, x1: G.door, top: SKY, floor: LEDGE, sheds: L }, { name: 'the hooks', x0: G.door, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: S, to: C, needs: 'sock', at: G.hot - 40 }, { from: C, to: S, needs: 'sock', at: G.cool + 40 },
    { from: C, to: L, needs: 'stick', makes: 0, at: G.step - 100 }, { from: C, to: L, rope: 0, vine: true, at: G.step - 16 }, { from: L, to: C, off: true, at: G.step + 20 },
    { from: L, to: P, needs: 'lid', at: G.low - 20 }, { from: L, to: P, open: 0, at: G.low - 20 }, { from: P, to: L, at: G.low + 20 }, { from: P, to: O, open: 0, at: G.door - 40 },
  ];
  return {
    long: G.long, petals: [[210, F], [440, F], [700, F - 60], [900, F - 60], [1100, F], [1330, F - 170], [1560, LEDGE], [1900, LEDGE], [2060, LEDGE], [2350, LEDGE]],
    floors: [{ x0: 0, x1: G.step, y: F, style }, solid(G.step, G.long, LEDGE, DEEP - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), roof(G.low, G.door + 10)],
    hoard: {
      things: [{ kind: 'sock', x: G.sock, floor: F }, { kind: 'stick', x: G.stick, floor: F }, { kind: 'lid', x: G.lid, floor: LEDGE }],
      shapes: [{ kind: 'lid', x: G.hole, floor: LEDGE }],
      doors: [{ x: G.door, top: LOW, floor: LEDGE, by: [0] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      hot: { x0: G.hot, x1: G.cool, floor: F }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], coals: [{ from: 0, to: G.low - 60, every: 1.7, v: 210 }],
      hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** WHICH TWO */
const L = 0, H = 1, D = 2, R = 3, T = 4, E = 5, X = 6;
export const HOARD_MAP: HoardMap = {
  places: [
    { name: 'the loft', x0: 400, x1: 862, top: TOP, floor: LOFT }, { name: 'the hall', x0: 400, x1: H99.hot, top: LOFT + 14, floor: F }, { name: 'before the door', x0: H99.cool, x1: H99.door, top: LOFT + 14, floor: F }, { name: 'under the ledge', x0: H99.door, x1: H99.step, top: TOP, floor: F },
    { name: 'the ledge', x0: H99.step, x1: H99.low, top: TOP, floor: LEDGE }, { name: 'the low passage', x0: H99.low, x1: H99.last, top: TOP, floor: LEDGE, /* (a coal takes it along) */ sheds: R }, { name: 'out', x0: H99.last, x1: 3420, top: TOP, floor: LEDGE },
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
      { x0: inIt ? 400 : 0, x1: 3420, y: F, style }, inIt ? solid(0, 400, LOFT, DEEP - LOFT) : solid(0, 400, TOP, F - TOP), solid(inIt ? 120 : 0, 884, TOP - 40, 40), solid(862, 884, TOP, LOFT + 14 - TOP),
      // (loose boards over the shaft: they hold him, and nothing he puts down)
      { x0: 400, x1: 760, y: LOFT, style, thin: 24, roof: true }, solid(760, 884, LOFT, 14),
      // the sock's door, in a wall
      solid(G.door - 10, G.door + 10, TOP, F - 150 - TOP),
      // the ledge, and the low passage
      solid(G.step, 3420, LEDGE, DEEP - LEDGE), solid(G.step - 34, G.step, LEDGE, 14), roof(G.low, inIt ? G.last + 10 : 3420),
    ],
    hoard: {
      things: [{ kind: 'sock', x: 480, floor: LOFT }, { kind: 'stick', x: 570, floor: LOFT }, { kind: 'lid', x: 706, floor: LOFT }],
      shapes: [{ kind: 'sock', x: G.shape, floor: F }, { kind: 'lid', x: G.hole, floor: LEDGE }],
      doors: [{ x: G.door, top: F - 150, floor: F, by: [0] }, { x: G.last, top: LEDGE - 108, floor: LEDGE, by: [1] }, ...(inIt ? [{ x: 3360, top: LEDGE - 150, floor: LEDGE, by: [], behind: true as const }] : [])],
      hot: { x0: G.hot, x1: G.cool, floor: F }, ropes: [{ x: G.step - 16, top: LEDGE, bottom: F }], coals: [{ from: 1, to: G.step - 34, every: 1.5, v: 230 }],
      ...(inIt ? { hooks: { x: 3290, at: [3190, 3250] as const, floor: LEDGE } } : {}), map,
    },
  };
}
/** THE SHAFT CARRIES FOR HIM: all three are wanted below; what he puts down on the loose boards is there before him */
const B4 = { sock: 210, stick: 330, lid: 450, boards: 700, vine: 780, wall: 860, stickIn: 1010, lidIn: 1100, door: 1200, hot: 1300, cool: 1760, up: 1900, /* (the ledge begins beside its vine: vineTop.ts CLIMB_CLEAR) */ top: 1900 + CLIMB_CLEAR, hooks: 2110, back: 2200, long: 2300 } as const;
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
    long: G.long, climbs: [{ x: G.vine, top: LEDGE, bottom: F }, { x: G.up, top: LEDGE + 14, bottom: F }], petals: [[120, LEDGE], [580, LEDGE], [780, F - 110], [900, F], [1250, F], [1450, F - 60], [1620, F - 60], [1820, F], [1900, F - 120], [2030, LEDGE]],
    floors: [
      { x0: 0, x1: G.top, y: F, style }, solid(0, G.boards - 200, LEDGE, DEEP - LEDGE), { x0: G.boards - 200, x1: G.boards, y: LEDGE, style, thin: 24, roof: true }, solid(G.boards, G.wall, LEDGE, 14),
      // (a wall over the way on: down is the way)
      solid(G.wall, G.wall + 22, SKY, LEDGE + 14 - SKY), { x0: G.wall, x1: G.up - 60, y: LEDGE, style, thin: 24, roof: true }, solid(G.door - 10, G.door + 10, LEDGE + 24, F - 150 - LEDGE - 24),
      solid(G.top, G.long, LEDGE, DEEP - LEDGE),
    ],
    hoard: {
      things: [{ kind: 'sock', x: G.sock, floor: LEDGE }, { kind: 'stick', x: G.stick, floor: LEDGE }, { kind: 'lid', x: G.lid, floor: LEDGE }],
      shapes: [{ kind: 'stick', x: G.stickIn, floor: F }, { kind: 'lid', x: G.lidIn, floor: F }],
      doors: [{ x: G.door, top: F - 150, floor: F, by: [0, 1] }, { x: G.back, top: LEDGE - 150, floor: LEDGE, by: [], behind: true }],
      hot: { x0: G.hot, x1: G.cool, floor: F }, hooks: { x: G.hooks + 40, at: [G.hooks - 60, G.hooks], floor: LEDGE }, map: { places, ways, end: O },
    },
  };
}
/** ALL THREE, and two hands */
const C3 = { land: 180, sock: 420, stick: 540, lid: 660, step: 960, hot: 1210, cool: 1680, sockIn: 1790, stickIn: 1880, lidIn: 1970, door: 2072, long: 2260 } as const;
function three(): Room {
  const I = 0, B = 1, U = 2, S = 3, O = 4, G = C3;
  const places: Place[] = [
    { name: 'the step in', x0: 0, x1: G.land, top: SKY, floor: LEDGE }, { name: 'below', x0: G.land, x1: G.step, top: SKY, floor: F }, { name: 'up here', x0: G.step, x1: G.hot, top: SKY, floor: LEDGE },
    { name: 'before the great door', x0: G.cool, x1: G.door, top: SKY, floor: LEDGE }, { name: 'out', x0: G.door, x1: G.long, top: SKY, floor: LEDGE },
  ];
  const ways: Way[] = [
    { from: I, to: B, off: true, at: G.land - 20 }, { from: B, to: U, needs: 'stick', makes: 0, at: G.step - 100 }, { from: B, to: U, rope: 0, vine: true, at: G.step - 16 }, { from: U, to: B, off: true, at: G.step + 20 },
    { from: U, to: S, needs: 'sock', also: 'lid', unless: 0, at: G.hot - 40 }, /* (he goes, and the coal rolls what he left lying there over to him) */ { from: S, to: U, needs: 'sock', sweeps: 0, at: G.cool + 40 }, { from: S, to: O, open: 0, at: G.door - 40 },
  ];
  return {
    long: G.long, petals: [[300, F], [780, F], [900, F - 170], [1080, LEDGE], [1330, LEDGE - 60], [1560, LEDGE - 60], [1730, LEDGE], [2160, LEDGE]],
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
    ...(h ? { hoard: { ...h, ...(first ? {} : { from: dx }), things: h.things.map(m), shapes: h.shapes.map(m), doors: h.doors.map(m), hot: h.hot && { ...h.hot, x0: h.hot.x0 + dx, x1: h.hot.x1 + dx }, ropes: h.ropes?.map(m), coals: h.coals?.map((c) => ({ ...c, to: c.to + dx })),
      hooks: h.hooks && { ...h.hooks, x: h.hooks.x + dx, at: [h.hooks.at[0] + dx, h.hooks.at[1] + dx] as const }, frees: h.frees && { ...h.frees, past: h.frees.past + dx },
      map: h.map && { ...h.map, places: h.map.places.map((p) => ({ ...p, x0: p.x0 + dx, x1: p.x1 + dx })), ways: h.map.ways.map((w) => ({ ...w, at: w.at + dx })) } } } : {}),
    ...(v ? { visit: { ...v, door: m(v.door), guest: { x: v.guest.x + dx, past: v.guest.past + dx }, twig: v.twig + dx, table: v.table + dx } } : {}),
  };
};
/** where each room of the whole level begins */
const AT = { one: 0, two: A.long, shaft: A.long + 3420, three: A.long + 3420 + B4.long, door: A.long + 3420 + B4.long + C3.long } as const;
export const S99 = { at: AT, floor: F, ledge: LEDGE, loft: LOFT, one: A, two: H99, shaft: B4, three: C3, door: D4, long: AT.door + D4.long } as const;
const START: Record<Way99, { x: number; floor: number }> = { whole: { x: 110, floor: F }, one: { x: 110, floor: F }, two: { x: AT.two + 60, floor: LOFT }, shaft: { x: AT.shaft + 60, floor: LEDGE }, three: { x: AT.three + 60, floor: LEDGE }, door: { x: AT.door + 60, floor: LEDGE } };
export function level99(_s: Setting, way: Way99 = 'whole'): DirectLayout {
  const rooms = ([['one thing at a time', one(), AT.one], ['which two', two(true), AT.two], ['the shaft', shaft(), AT.shaft], ['all three', three(), AT.three], ['the door', door(C3.sockIn - C3.long, C3.door + 150 - C3.long), AT.door]] as const).map(([name, r, x]) => ({ name, x, r: moved(r, x, !x) }));
  return {
    width: S99.long, height: F + 220, spawn: START[way], exit: { x: AT.door + D4.exit, floor: LEDGE }, gray: true,
    beats: rooms.map(({ name, x, r }) => ({
      name, x0: x, x1: x + r.long, climbs: r.climbs, floors: r.floors, hot: [], ...(r.hoard ? { hoard: r.hoard } : {}), ...(r.visit ? { visit: r.visit } : {}),
      petals: r.petals!.map(([px, y]) => ({ x: px, floor: y, n: 1 })),
      ...(x ? { flags: [{ x: x + 60, floor: x === AT.two ? LOFT : LEDGE }] } : {}),
    })),
  };
}
