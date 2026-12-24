/**
 * 7-8, "You go one way, he goes the other": the tower (DIRECT-56, on DIRECT-68's plan and SCOUT-W7's page, reference/design/v2/w7-8-storeys.md; the lead's rulings of 12-23). IN GRAY, and only
 * its storeys 1 to 4: they are shown before the rest is laid, so 7-8 is not in the registry yet. The piece is twoWays.ts (ENG-W6MUD, ENG-W6BASKET); nothing here is a rule.
 *
 * The tower is climbed in FLIGHTS, each 400 high. In every one Pokey knocks at the FOOT of a small climb, and the stone he called is out at the END of it: nobody stands at a wall and waits.
 * Over the last ledge there is only air, 250 and more to the next floor; the stone is the one way. On that floor is the face that sends his friend up after him.
 * His friend's floors lie between Pokey's (240 over each foot), so that he is seen beside the stone he pushes.
 *
 *   the foot   his friend sleeps standing at his own low door. The first knock wakes him; whoever thanked him in 7-5 finds him awake, and he goes in by himself
 *   storey 1   both sentences, plain
 *   storey 2   the same, turned round; the face and the next knock on one floor
 *   storey 3   HOLD ON FOR HIM. Wind on the face: along the ledge first, then over its edge
 *   storey 4   ASK AND BE GONE. The knocking place is on a cracked sill; then the first ledge of the climb is cracked too, and the stone is short
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { TreadRow, WaysRow, WindRow } from '../twoWays.ts';

/** x and h as in the plan: outside 0 to 300, the thick wall 300 to 340, inside 340 to 640; h up from the foot */
export const TOWER78 = { x0: 440, foot: 3000, flight: 400, his: 240, spot: 272, width: 1500 } as const;
const x = (n: number) => TOWER78.x0 + n, y = (h: number) => TOWER78.foot - h;

/** his low door at the foot, this high */
const DOOR = 84;

type Span = readonly [number, number];
export interface Ledge { at: Span; up: number; /** cracked on Normal */ crack?: true; /** the wind on it, Normal alone */ wind?: 1 | -1 }
/** one flight. Heights are over its foot. `sill`: the ledge its spot is on (none: the floor he comes up to has it) */
export interface Flight { storey: number; sill?: Span; crack?: true; ledges: readonly Ledge[]; stone: Span; floor: Span; face: Span; /** the face is to be held against this wind */ wind?: { dir: 1 | -1; normal: number; easy: number } }
export const FLIGHTS: readonly Flight[] = [
  { storey: 1, ledges: [{ at: [0, 100], up: 80 }, { at: [110, 205], up: 150 }], stone: [200, 300], floor: [0, 150], face: [15, 75] },
  { storey: 2, sill: [212, 300], ledges: [{ at: [118, 200], up: 80 }, { at: [0, 98], up: 150 }], stone: [200, 300], floor: [90, 300], face: [110, 170] },
  { storey: 3, ledges: [{ at: [0, 95], up: 130 }], stone: [190, 300], floor: [0, 150], face: [50, 110], wind: { dir: -1, normal: 60, easy: 45 } },
  { storey: 3, sill: [212, 300], ledges: [{ at: [110, 190], up: 75 }, { at: [0, 90], up: 145, wind: 1 }], stone: [165, 300], floor: [0, 150], face: [80, 140], wind: { dir: 1, normal: 60, easy: 45 } },
  { storey: 4, sill: [212, 300], crack: true, ledges: [{ at: [60, 160], up: 90 }, { at: [120, 200], up: 160 }], stone: [205, 300], floor: [0, 150], face: [15, 75] },
  { storey: 4, sill: [212, 300], crack: true, ledges: [{ at: [105, 185], up: 80, crack: true }, { at: [0, 85], up: 150 }], stone: [225, 300], floor: [130, 300], face: [150, 210] },
];
export const footOf = (i: number): number => i * TOWER78.flight;
const TOP = footOf(FLIGHTS.length), W = TOWER78.spot;

export function towerRow(s: Setting): WaysRow {
  const n = s === 'normal', his = (i: number) => footOf(i) + TOWER78.his, stands = [{ id: 'out', x: x(236), floor: y(0), wall: x(300) }, { id: 'door', x: x(510), floor: y(0), wall: x(340) }, ...FLIGHTS.map((_, i) => ({ id: `in${i}`, x: x(510), floor: y(his(i)), wall: x(340) })), { id: 'top', x: x(510), floor: y(TOP), wall: x(340) }];
  const winds: WindRow[] = FLIGHTS.flatMap((f, i) => {
    // (the wind reaches over the ledge's own end: a strip without it there was a place to stand off the face for ever, ENG-W6MUD)
    const over = (a: Span, h: number, dir: 1 | -1, speed: number): WindRow => ({ x0: x(a[0] - (dir < 0 ? 0 : 20)), x1: x(a[1] + (dir < 0 ? 35 : 50)), floor: y(h), high: 120, dir, speed });
    return [...(f.wind ? [over(f.floor, footOf(i + 1), f.wind.dir, n ? f.wind.normal : f.wind.easy)] : []), ...(n ? f.ledges.filter((q) => q.wind).map((q) => over(q.at, footOf(i) + q.up, q.wind!, 60)) : [])];
  });
  return {
    id: 'tower', x0: x(0), x1: x(640), foot: y(0), top: y(TOP), stands, starts: 'out', asleep: 'unthanked', ends: { stand: 'top', near: 90 },
    lifts: [{ id: 'inside', x0: x(460), x1: x(560), through: stands.slice(1).map((q) => q.id) }],
    stones: FLIGHTS.map((f, i) => ({ id: `S${i}`, x0: x(f.stone[0]), x1: x(f.stone[1]), y: y(footOf(i) + 275), from: 'right', spot: { x: x(W), floor: y(footOf(i)), looks: 1 }, by: `in${i}`, climb: true })),
    treads: FLIGHTS.map((f, i): TreadRow => ({ id: `T${i}`, x0: x(f.face[0]), x1: x(f.face[1]), floor: y(footOf(i + 1)), by: `in${i}`, ...(f.wind ? { hold: true } : {}) })),
    // (his own low door: he goes in by himself, and his floor takes him up)
    changes: [{ from: 'out', to: 'door', past: x(352), side: 1, floor: y(0), foot: 'up', shut: { x0: x(300), x1: x(340), y: y(DOOR) } }], winds,
    cracks: n ? FLIGHTS.flatMap((f, i) => [...(f.crack ? [{ x0: x(f.sill![0]), x1: x(f.sill![1]), y: y(footOf(i)) }] : []), ...f.ledges.filter((q) => q.crack).map((q) => ({ x0: x(q.at[0]), x1: x(q.at[1]), y: y(footOf(i) + q.up) }))]) : [],
  };
}

export function layout78(s: Setting): DirectLayout {
  const n = s === 'normal', style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) });
  const ledge = (a: Span, h: number) => box(a[0], a[1], y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  return {
    width: TOWER78.width, height: TOWER78.foot + 340, spawn: { x: x(-120), floor: y(0) }, exit: { x: x(600), floor: y(TOP) }, gray: true,
    beats: [{
      name: 'storeys 1 to 4', x0: 0, x1: TOWER78.width,
      floors: [
        box(-TOWER78.x0, TOWER78.width - TOWER78.x0, y(0)),
        // the thick wall, over it at the top a window: he hops in to his friend
        wall(300, 340, DOOR, TOP), wall(300, 340, TOP + 150, TOP + 360), wall(640, 664, 0, TOP + 360),
        // (the outer side, from over his head on: nobody hops past a ledge and off the tower)
        wall(-14, 0, 200, TOP + 360),
        ...FLIGHTS.flatMap((f, i) => [...(f.sill && !(f.crack && n) ? [ledge(f.sill, footOf(i))] : []), ...f.ledges.filter((q) => !(q.crack && n)).map((q) => ledge(q.at, footOf(i) + q.up)), ledge(f.floor, footOf(i + 1))]),
        // inside, round his lift
        ...[...FLIGHTS.map((_, i) => footOf(i) + TOWER78.his), TOP].flatMap((h) => [ledge([340, 460], h), ledge([560, 640], h)]),
      ],
      flags: [{ x: x(-60), floor: y(0) }],
      // (they lead the way through the first two storeys, and to what is new after them)
      petals: FLIGHTS.flatMap((f, i) => (i < 2 ? [...f.ledges.map((q) => [(q.at[0] + q.at[1]) / 2, footOf(i) + q.up] as const), [(f.stone[0] + f.stone[1]) / 2, footOf(i) + 275] as const] : [[(f.stone[0] + f.stone[1]) / 2, footOf(i) + 275] as const])).map(([a, h]) => ({ x: x(a), floor: y(h) - 52, n: 1 })),
      twoWays: [towerRow(s)],
    }],
  };
}
