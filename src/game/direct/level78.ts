/**
 * 7-8, "You go one way, he goes the other": the tower (DIRECT-56, on DIRECT-68's plan and SCOUT-W7's page, reference/design/v2/w7-8-storeys.md; the lead's rulings of 12-23). IN GRAY, the whole
 * of it. The piece is twoWays.ts (ENG-W6MUD, ENG-W6BASKET); nothing here is a rule.
 *
 * The tower is climbed in FLIGHTS. In every one Pokey knocks at the FOOT of a small climb, and the stone he called is out at the END of it: nobody stands at a wall and waits. Over the last
 * ledge there is only air, 200 and more to the next hold (his feet come 168 up on Normal, 188 on Easy); the stone is the one way. On the floor above is the face that sends his friend up after him.
 * His friend's floors lie between Pokey's (240 over each foot), so that he is seen beside the stone he pushes.
 *
 *   the foot   his friend sleeps standing at his own low door. The first knock wakes him; whoever thanked him in 7-5 finds him awake, and he goes in by himself
 *   storey 1   both sentences, plain
 *   storey 2   the same, turned round; the face and the next knock on one floor
 *   storey 3   HOLD ON FOR HIM. Wind on the face: along the ledge first, then over its edge (on Easy along it both times)
 *   storey 4   ASK AND BE GONE. The knocking place is on a cracked sill; then the first ledge of the climb is cracked too, and the stone is short. A window: they change sides
 *   storey 5   HE LIGHTS MY WAY. Inside, in the dark: the ledges after the stone are to be found in the light it lets in; the second time there are two, and one is the wrong one
 *   storey 6   ASK WHILE HE IS STILL COMING. From the face onto a cracked sill; then the next knock is on the very stone he has just pushed, twice running. THE ROOM of the ten friends
 *   storey 7   HIM FIRST. He stands too low; the face is at the foot. They change sides at every flight: out, where the face is off the way; in, where the knocking place is
 *              half-way up on a cracked sill; and out
 *   storey 8   THE HARD PLACE, as DIRECT-68 flew it: two cracked tiles, the stone called from the first. A fall costs a heart on Normal
 *   the top    a stair with nothing to ask, his friend beside him on the other side; the wall stops, a hop over to him, and the last door
 */
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { CrackRow, StandRow, StoneRow, TreadRow, WaysRow, WindRow } from '../twoWays.ts';

/** x: outside 0 to 300, the thick wall 300 to 340, inside 340 to 640; h up from the foot */
export const TOWER78 = { x0: 440, foot: 7325, his: 240, spot: 272, width: 1500 } as const;
const x = (n: number) => TOWER78.x0 + n, y = (h: number) => TOWER78.foot - h;
/** his low door at the foot; a window: so high */
const DOOR = 84, WINDOW = 150;
/** his lifts: the first one, near the wall; the others inside; those outside */
const LIFTS = { near: { x0: 390, x1: 490, at: 440 }, inside: { x0: 460, x1: 560, at: 510 }, outside: { x0: 225, x1: 300, at: 258 } } as const;

/** from the outer edge (0) to the thick wall (300), on either side of it: inside it is the mirror picture */
export type Span = readonly [number, number];
export interface Ledge { at: Span; up: number; /** cracked: on Normal, or on both */ crack?: 'normal' | 'both'; /** laid on Easy alone */ easy?: true; /** the wind on it, Normal alone */ wind?: 1 | -1; /** not the way on */ wrong?: true }
interface Wind { dir: 1 | -1; /** on Easy it blows along the ledge, never over its edge: whoever stands and thinks for 3 s was carried off it every time */ easyDir?: 1 | -1; normal: number; easy: number }
/** one flight. Heights are over its foot. `spot`: how high the knocking place is, and the sill it is on (none: the floor he comes from, or the last stone, has it) */
export interface Flight {
  storey: number; inside?: true; high: number; spot?: number; sill?: Span; crack?: true;
  /** a face at its foot that brings his friend up to where he pushes from; `up`: on a ledge of its own */ first?: { at: Span; up?: number; on?: Span; /** to be held against this wind */ wind?: Wind };
  /** how high he pushes from (240) */ his?: number; /** plain ledges up to the knocking place */ way?: readonly Ledge[];
  ledges: readonly Ledge[]; stone: Span; out: number; /** the stone keeps its 4 seconds on Normal; on Easy it waits here too while he is on the climb (the lead, 12-23) */ clock?: true;
  /** from the stone on */ then?: readonly Ledge[];
  floor: readonly Span[]; face?: Span; /** the face is to be held against this wind */ wind?: Wind;
}
export const FLIGHTS: readonly Flight[] = [
  { storey: 1, high: 400, ledges: [{ at: [0, 100], up: 80 }, { at: [110, 205], up: 150 }], stone: [200, 300], out: 275, floor: [[0, 150]], face: [15, 75] },
  { storey: 2, high: 400, sill: [212, 300], ledges: [{ at: [118, 200], up: 105 }, { at: [0, 98], up: 175 }], stone: [200, 300], out: 275, floor: [[90, 300]], face: [110, 170] },
  { storey: 3, high: 400, ledges: [{ at: [0, 95], up: 130 }], stone: [190, 300], out: 275, floor: [[0, 150]], face: [50, 110], wind: { dir: -1, normal: 60, easy: 45 } },
  { storey: 3, high: 400, sill: [212, 300], ledges: [{ at: [110, 190], up: 105 }, { at: [0, 90], up: 175, wind: 1 }], stone: [165, 300], out: 275, floor: [[0, 150]], face: [80, 140], wind: { dir: 1, easyDir: -1, normal: 60, easy: 45 } },
  { storey: 4, high: 400, sill: [212, 300], crack: true, ledges: [{ at: [60, 160], up: 90 }, { at: [105, 185], up: 160 }], stone: [205, 300], out: 275, floor: [[0, 150]], face: [15, 75] },
  { storey: 4, high: 400, sill: [212, 300], crack: true, ledges: [{ at: [105, 185], up: 105, crack: 'normal' }, { at: [0, 85], up: 175 }], stone: [225, 300], out: 275, floor: [[130, 225]], face: [145, 205] },
  // inside
  { storey: 5, inside: true, high: 450, first: { at: [15, 75] }, ledges: [{ at: [20, 110], up: 75 }, { at: [115, 190], up: 135 }], stone: [205, 300], out: 260, then: [{ at: [90, 160], up: 360 }], floor: [[0, 300]], face: [175, 235] },
  { storey: 5, inside: true, high: 645, ledges: [{ at: [100, 170], up: 90 }, { at: [10, 80], up: 150 }], stone: [200, 300], out: 275, then: [{ at: [240, 300], up: 375, crack: 'normal', wrong: true }, { at: [90, 160], up: 375 }, { at: [0, 65], up: 465 }, { at: [100, 165], up: 555 }], floor: [[0, 165]], face: [20, 80] },
  { storey: 6, inside: true, high: 400, sill: [212, 300], crack: true, ledges: [{ at: [110, 190], up: 105 }, { at: [0, 85], up: 175 }], stone: [215, 300], out: 275, floor: [[0, 170]], face: [100, 160] },
  { storey: 6, inside: true, high: 385, spot: -125, ledges: [{ at: [0, 75], up: 75 }, { at: [90, 160], up: 150 }], stone: [215, 300], out: 275, floor: [[0, 170]], face: [100, 160] },
  { storey: 6, inside: true, high: 400, spot: -110, ledges: [{ at: [20, 85], up: 90 }, { at: [105, 170], up: 165 }], stone: [225, 300], out: 280, floor: [[0, 300]] },
  { storey: 7, inside: true, high: 405, first: { at: [15, 75] }, ledges: [{ at: [165, 235], up: 90 }, { at: [70, 145], up: 160 }], stone: [215, 300], out: 280, floor: [[0, 80], [180, 300]], face: [195, 255] },
  { storey: 7, high: 405, first: { at: [5, 55], up: 90, on: [0, 60] }, ledges: [{ at: [130, 200], up: 80 }, { at: [75, 145], up: 160, crack: 'normal' }], stone: [185, 300], out: 280, floor: [[110, 225]], face: [130, 190] },
  { storey: 7, inside: true, high: 555, his: 390, first: { at: [15, 75] }, way: [{ at: [125, 195], up: 75 }], spot: 150, sill: [215, 300], crack: true, ledges: [{ at: [110, 185], up: 230 }, { at: [20, 95], up: 305 }], stone: [205, 300], out: 430, floor: [[0, 80], [180, 300]], face: [195, 255] },
  { storey: 8, high: 480, spot: 110, sill: [212, 300], crack: true, ledges: [{ at: [65, 150], up: 180, easy: true }, { at: [160, 250], up: 240, crack: 'both' }], stone: [200, 300], out: 365, clock: true, floor: [[0, 150]], face: [15, 135] },
];
/** the last stair, over the last floor: nothing to ask. (It begins at the far side: from the stone nobody gets on to it past the face, which is as wide as the floor. Whoever got up without having
 *  called his friend fell down the empty shaft behind the last window, for good; ENG-BOTS2, 12-24) */
export const STAIR: readonly Ledge[] = [{ at: [10, 90], up: 105 }, { at: [125, 205], up: 185 }, { at: [20, 100], up: 260 }, { at: [130, 210], up: 330 }];
export const footOf = (i: number): number => FLIGHTS.slice(0, i).reduce((a, f) => a + f.high, 0);
export const LAST = footOf(FLIGHTS.length), TOP = LAST + 400;
/** the flights they change sides for, each through a window at its foot; the hard place; the room, at the foot of storey 7 */
export const CROSSINGS = FLIGHTS.flatMap((f, i) => (i && !!f.inside !== !!FLIGHTS[i - 1].inside ? [i] : []));
export const HARD = FLIGHTS.findIndex((f) => f.storey === 8), ROOM = FLIGHTS.findIndex((f) => f.storey === 7);
/** MEECA'S ALBUM (finds.ts w7_book): in the room of the ten friends (SCOUT-W7, the lead 12-24), on a shelf of its own in the far corner, off the way: he sees it as he looks round, and nothing asks him up */
export const ALBUM = { flight: ROOM, shelf: [0, 50] as Span, up: 150, u: 24 } as const;
/** his friend's last floor behind the last window */
export const SHAFT = footOf(HARD) + TOWER78.his;
/** what Pokey says, at the foot */
export const LINE_78 = "You take that side. I'll knock.";
/** a stretch of the picture, on the side a flight is on */
const sided = (inside: boolean | undefined, a: Span): Span => (inside ? [640 - a[1], 640 - a[0]] : a);

interface His extends StandRow { lift: number; kind: keyof typeof LIFTS; h: number; /** he comes to it through a window: Pokey has just left that floor */ through?: true }
/** all his places, from the foot up. He is always on the other side */
function stands(): His[] {
  const list: His[] = [{ id: 'out', x: x(236), floor: y(0), wall: x(300), lift: -1, kind: 'outside', h: 0 }];
  let lift = 0;
  const at = (id: string, h: number, inside: boolean, more: { through?: true } = {}) => { const kind = !inside ? 'outside' : lift ? 'inside' : 'near'; list.push({ id, x: x(LIFTS[kind].at), floor: y(h), wall: x(inside ? 340 : 300), lift, kind, h, ...more }); };
  at('door', 0, true);
  FLIGHTS.forEach((f, i) => {
    if (CROSSINGS.includes(i)) { at(`window ${i}`, footOf(i), !!f.inside); lift++; at(`through ${i}`, footOf(i), !f.inside, { through: true }); }
    at(`s${i}`, footOf(i) + (f.his ?? TOWER78.his), !f.inside);
  });
  at('top', TOP, true);
  return list;
}
export function towerRow(s: Setting): WaysRow {
  const n = s === 'normal', all = stands();
  const winds: WindRow[] = FLIGHTS.flatMap((f, i) => {
    // (the wind reaches over the ledge's own end: a strip without it there was a place to stand off the face for ever, ENG-W6MUD)
    const over = (a: Span, h: number, dir: 1 | -1, speed: number): WindRow => ({ x0: x(a[0] - (dir < 0 ? 0 : 20)), x1: x(a[1] + (dir < 0 ? 35 : 50)), floor: y(h), high: 120, dir, speed });
    const w = f.first?.wind;
    return [...(w ? [over(FLIGHTS[i - 1].floor[0], footOf(i), w.dir, n ? w.normal : w.easy)] : []), ...(f.wind ? [over(f.floor[0], footOf(i + 1), n ? f.wind.dir : (f.wind.easyDir ?? f.wind.dir), n ? f.wind.normal : f.wind.easy)] : []), ...(n ? f.ledges.filter((q) => q.wind).map((q) => over(q.at, footOf(i) + q.up, q.wind!, 60)) : [])];
  });
  const tread = (id: string, i: number, a: Span, h: number, by: string, hold?: boolean): TreadRow => { const [p, q] = sided(FLIGHTS[i].inside, a); return { id, x0: x(p), x1: x(q), floor: y(h), by, ...(hold ? { hold: true } : {}) }; };
  const cracks: CrackRow[] = FLIGHTS.flatMap((f, i) => [...(f.crack && n ? [{ at: f.sill!, up: f.spot ?? 0 }] : []), ...[...f.ledges, ...(f.then ?? [])].filter((q) => q.crack === 'both' || (q.crack && n))].map((q) => { const [a, b] = sided(f.inside, q.at); return { x0: x(a), x1: x(b), y: y(footOf(i) + q.up) }; }));
  const window = (i: number) => { const side: 1 | -1 = FLIGHTS[i].inside ? 1 : -1, h = footOf(i); return { from: `window ${i}`, to: `through ${i}`, past: x(side > 0 ? 352 : 288), side, floor: y(h), ...(i === HARD ? { up: true as const } : {}), shut: { x0: x(300), x1: x(340), y: y(h + WINDOW) } }; };
  return {
    id: 'tower', x0: x(0), x1: x(640), foot: y(0), top: y(TOP), stands: all.map(({ id, x, floor, wall }) => ({ id, x, floor, wall })), starts: 'out', asleep: 'unthanked', ends: { stand: 'top', near: 90, abreast: true, door: { x: x(588), edge: -1 } },
    lifts: Array.from({ length: CROSSINGS.length + 1 }, (_, k) => { const on = all.filter((q) => q.lift === k), l = LIFTS[on[0].kind]; return { id: `lift ${k}`, x0: x(l.x0), x1: x(l.x1), through: on.map((q) => q.id) }; }),
    stones: FLIGHTS.map((f, i): StoneRow => { const [a, b] = sided(f.inside, f.stone); return { id: `S${i}`, x0: x(a), x1: x(b), y: y(footOf(i) + f.out), from: f.inside ? 'left' : 'right', spot: { x: x(f.inside ? 640 - TOWER78.spot : TOWER78.spot), floor: y(footOf(i) + (f.spot ?? 0)), looks: f.inside ? -1 : 1 }, by: `s${i}`, ...(f.clock && n ? { ahead: true } : { climb: true }) }; }),
    treads: FLIGHTS.flatMap((f, i) => {
      const before = CROSSINGS.includes(i) ? `through ${i}` : `s${i - 1}`;
      return [...(f.first ? [tread(`F${i}`, i, f.first.at, footOf(i) + (f.first.up ?? 0), before, !!f.first.wind)] : []), ...(f.face ? [tread(`T${i}`, i, f.face, footOf(i + 1), `s${i}`, !!f.wind)] : [])];
    }),
    changes: [
      // (his own low door: he goes in by himself, and his floor takes him up)
      { from: 'out', to: 'door', past: x(352), side: 1, floor: y(0), foot: 'up', shut: { x0: x(300), x1: x(340), y: y(DOOR) } },
      ...CROSSINGS.map(window),
    ],
    rests: [CROSSINGS[0], ROOM, HARD].map((i) => ({ floor: y(footOf(i)), at: CROSSINGS.includes(i) ? `through ${i}` : `s${i - 1}` })),
    // (one thing to see in storeys 3, 4, 5 and 7, clear of every floor, stone, spot and face; ENG-W6LEAF, the lead's yes 12-24)
    sights: [{ what: 'flag', x: x(-14), y: y(footOf(2) + 490), dir: -1 }, (n ? { what: 'flag', x: x(0), y: y(footOf(4) + 204), dir: 1 } : { what: 'flag', x: x(-14), y: y(footOf(4) + 204), dir: -1 }), { what: 'nest', x: x(541), y: y(footOf(4) + 300) }, { what: 'crack', x: x(592), y: y(footOf(6) + 262) }, { what: 'marks', x: x(432), y: y(footOf(11) + 192) }],
    winds, cracks, dark: { x0: x(340), x1: x(640), y0: y(footOf(HARD)), y1: y(footOf(CROSSINGS[0])) },
  };
}

export function layout78(s: Setting): DirectLayout {
  const n = s === 'normal', style = 'moss_stone' as const, box = (a: number, b: number, top: number, thin?: number): Floor => ({ x0: x(a), x1: x(b), y: top, style, ...(thin ? { thin } : {}) });
  const ledge = (a: Span, h: number) => box(a[0], a[1], y(h), 24), wall = (a: number, b: number, h0: number, h1: number) => box(a, b, y(h1), h1 - h0);
  const plain = (f: Flight, i: number): Floor[] => {
    const put = (a: Span, up: number) => ledge(sided(f.inside, a), footOf(i) + up);
    return [...(f.sill && !(f.crack && n) ? [put(f.sill, f.spot ?? 0)] : []), ...(f.first?.on ? [put(f.first.on, f.first.up ?? 0)] : []), ...[...(f.way ?? []), ...f.ledges, ...(f.then ?? [])].filter((q) => !(q.crack === 'both' || (q.crack && n)) && !(q.easy && n)).map((q) => put(q.at, q.up)), ...f.floor.map((q) => put(q, f.high))];
  };
  // his own floors, round his lift. At a window, one floor under it, and at the top they go from wall to wall, under his lift too: Pokey may be there before him, and where his lift was not, or had
  // left, there was a hole down to floors behind a window long shut (a child's hand, 2 climbs of 20; ENG-BOTS2, 12-24)
  const under = [...CROSSINGS.flatMap((i) => [`s${i - 1}`, `window ${i}`]), 'top'];
  const his = stands().filter((q) => q.h && !q.through).flatMap((q) => { const l = LIFTS[q.kind], shut = under.includes(q.id); return q.kind === 'outside' ? [ledge([0, shut ? 300 : l.x0], q.h)] : shut ? [ledge([340, 640], q.h)] : [ledge([340, l.x0], q.h), ledge([l.x1, 640], q.h)]; });
  const heights = CROSSINGS.map(footOf);
  return {
    width: TOWER78.width, height: TOWER78.foot + 340, spawn: { x: x(-300), floor: y(0) }, exit: { x: x(588), floor: y(TOP) }, endsSelf: true,
    beats: [{
      name: 'you go one way, he goes the other', x0: 0, x1: TOWER78.width,
      floors: [
        box(-TOWER78.x0, TOWER78.width - TOWER78.x0, y(0)),
        // the thick wall and its windows; it stops at the top
        ...[...heights, TOP].map((h, k) => wall(300, 340, k ? heights[k - 1] + WINDOW : DOOR, h)), wall(640, 664, 0, TOP + 300),
        // (the outer side, from over his head on: nobody hops past a ledge and off the tower)
        wall(-14, 0, 200, TOP + 300),
        ...FLIGHTS.flatMap(plain), ledge(sided(true, ALBUM.shelf), footOf(ALBUM.flight) + ALBUM.up), ...his,
        ...STAIR.map((q) => ledge(q.at, LAST + q.up)), ledge([150, 300], TOP),
        // (the second lock on the last shaft: old steps in its corner, a plain hop each, from his friend's last floor up to the top)
        ...Array.from({ length: Math.ceil((TOP - SHAFT) / 85) - 1 }, (_, k) => ledge([588, 640], SHAFT + (k + 1) * ((TOP - SHAFT) / Math.ceil((TOP - SHAFT) / 85)))),
        // (whoever goes through a window before he has called his friend up to it comes down where his friend is: a step back up)
        ...CROSSINGS.map((i) => ledge(FLIGHTS[i].inside ? [575, 630] : [90, 160], footOf(i) - 80)),
      ],
      // (the one line of the whole level: his friend is in at his own door, thanked in 7-5 or knocked awake; SCOUT-W7, the lead's yes 12-24. After it nobody speaks, and nothing at all at the top)
      says: [{ x: 0, text: LINE_78, story: 'Pokey', on: 'ways:tower:there:door' }],
      flags: [{ x: x(-240), floor: y(0) }, { x: x(540), floor: y(heights[0]) }, { x: x(482), floor: y(footOf(ROOM)) }, { x: x(60), floor: y(footOf(HARD)) }],
      missFloors: [{ x0: x(0), x1: x(300), y: y(footOf(HARD)), from: 120, heart: { x: x(170), every: 2 } }], hearts: [{ x: x(170), floor: y(footOf(HARD)) }],
      finds: [{ id: 'w7_book', x: x(640 - ALBUM.u), floor: y(footOf(ALBUM.flight) + ALBUM.up) }],
      // (they lead the way through the first two storeys, and to what is new after them; none in the dark, where the light is to show the way)
      petals: FLIGHTS.flatMap((f, i) => { const over = (a: Span, up: number) => { const [p, q] = sided(f.inside, a); return { x: x((p + q) / 2), floor: y(footOf(i) + up) - 52, n: 1 }; }; return f.storey === 5 ? [] : [...(i < 2 ? f.ledges.map((q) => over(q.at, q.up)) : []), over(f.stone, f.out)]; }),
      // (the eighth word of the one sentence World 7's doors make, cut in the wall over the last door. It lights without a sound: nobody speaks up here)
      words: [{ word: 'VERY', x: x(567), y: y(TOP) - 212, near: 170, silent: true }],
      twoWays: [towerRow(s)],
    }],
  };
}

export const LEVEL_78: DirectLevel = { id: '7-8', layouts: [{ normal: layout78('normal'), easy: layout78('easy') }] };
