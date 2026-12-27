/**
 * 7-1 THE OPEN DOOR, ONE ROAD, START TO DOOR (in paint since 12-24, SCOUT-W6; DIRECT-64; DIRECT-62's plan, reference/design/v2/w7-1-plan.md; the nine beats are ENG-STEPFOOT's, laid in
 * openDoorHarness.ts and crackHarness.ts and only moved here). Ask, then go. And a cracked tile does one of two things, and his feet decide which: he goes ON from it, and it was
 * a road; he steps on it and BACK, and it is a weight. Nothing here costs a heart.
 *
 *   1 to 4   along the floor: the first door, a wait, a crack, the shaft
 *   4b       A WIDER SHAFT, its tiles apart and rising: the third law with a jump in it
 *   5 to 7   along the light, which one first, by accident
 *   W        THE WALL. Six steps of 112 up it, four of them cracked and one plain, half way: he goes up, and what he stood on goes down. Then he drops off its far side
 *   J        on to a face he had not seen: he has asked, and a run lies before him. On, or back and ask again? The one place where an ordinary hand has to judge
 *   8        the gate nobody reaches: seven ledges up; a weight, on purpose
 *   R        THE LOOSE ROAD. Ten cracked tiles side by side over a gully: he runs, and they go behind him in a wave (the lead's; ENG-STEPFOOT's row), each crack nearer than the last. Who stops goes down, and round, and tries again
 *   Q        THE ONE HE LEAVES OPEN BEHIND HIM (the lead's). A face across his road, and its gate up on the quiet end, over his head, where he cannot get to. A loose tile hangs
 *            over the face, out of his way. Who goes up and lets it down on it finds that gate open when he comes back over. Who did not, stands before it on one more cracked
 *            tile, over the same face: BACK, once more, and it opens
 *   K        ONE TILE RIGHT AGAINST A GATE. Who waits on it for the gate goes down with it, and comes up again where it is whole; who steps BACK has the gate. The hard room's one
 *            trick, by itself, before the room asks for it
 *   9        the hard place: ON, BACK, BACK, ON
 *   10       two steps down, quiet; a window; Q's gate; the voice; the door. Back to the left, over all he has climbed
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { GATE, type FaceRow } from '../faceStone.ts';
import type { HouseRow } from '../oldHouse.ts';
import { openDoorLayout, SEVEN } from './openDoorHarness.ts';
import { crackToyLayout, EIGHT, NINE } from './crackHarness.ts';

/** px. The ground's y; the top road's (beat 8's seventh ledge, K, the hard room's floor); where J, 8, K and the hard room begin */
const G = EIGHT.floor, TOP = G - 7 * EIGHT.step, /** 4b comes in here, and moves 5 to 7 on */ CUT = 2760, IN = 900, WX = SEVEN.width + IN, JX = WX + 860, EX = JX + 1900, FX = EX + 1400, KX = FX + 2200, RX = KX + 900, /** Q's face, and all that hangs on it */ QX = KX - 260;
export const Y71 = { ground: G, top: TOP, height: G + 420, cut: CUT, in: IN, wall: WX, j: JX, eight: EX, loose: FX, k: KX, room: RX, width: RX + NINE.under.wall + 200, keep: QX, /** the quiet end's floor and its door */ last: TOP - 430, /** (so near its last gate that both stand in one picture, upright too, when he looks up from Q, and the word over it clear of the progress bar sideways) */ door: QX - 225 } as const;
/** 4b: px from its start; each tile and the plain one: [from, to, up] */
export const WIDE_71 = { home: 60, thin: 130, tiles: [[130, 240, 0], [330, 440, 40], [630, 740, 80], [740, 850, 80]], plain: [440, 530, 40], deep: 180, ledge: 95, end: 850 } as const;
/** W: px from its start; the way up: right, left, left, right, right, and on to the wall. The third is plain */
export const WALL_71 = { /** at its flag: nothing comes down there */ home: 60, step: 112, up: [[480, 600], [300, 420], [120, 240], [300, 420], [480, 600]], plain: 2, wall: [660, 860] } as const;
/** J: px from its start */
export const LONG_71 = { flag: 60, face: 260, hops: [660, 1240], tiles: [860, 980, 1100], step: 40, gate: 1540, tall: 200, /** (s) its gate stands open for less than the others. With 1.5 one frame decided it for a sure hand (ENG-BOTS2); with 2 nobody was ever late */ rest: { normal: 1.62, easy: 6 } } as const;
/** R: px from its start; the tiles lie from `road` on, side by side; `ledge`: up out of the gully, under the road's own thin end */
export const LOOSE_71 = { /** (2,280 before K's: no two flags 2,300 apart, levels.test.ts) */ flag: 80, road: 300, tile: 120, count: 10, on: 1500, ledge: 90, deep: 180, up: 85, /** px/s: they go behind him in a wave; he runs 285, with 1.1 s before the first lets go */ wave: { normal: 295, easy: 265 } } as const;
/** Q: px from its face's middle. The step, the shelf and the loose tile on it, up from the road; the gate, up on the quiet end, and the cracked tile before it. From the shelf up
 *  to the quiet end it is 230: nobody gets up there by it (194, Easy 214), he has to come round by the hard room */
export const KEEP_71 = { step: [-330, -230, 100], shelf: [-225, -110, 200], tile: [-110, -10], line: -118, gate: -14, tall: 200, last: [10, 110] } as const;
/** K: px from its start; the tile lies right up against the gate, as T2 does in the hard room */
export const BACK_71 = { home: 160, tile: [400, 520], deep: 180, ledge: 95, gate: 533, w: 26, tall: 200 } as const;

/** px high, a low stone, to hop over: a wall to him (physics.ts WALL_H), and the painter's highest low one */
export const LOW_71 = 50;

/** three low stones in his way where the road is only a road (a thing to do every two seconds, ENG-BOTS2's count): between 7's gate and the wall, J's gate and 8, 8's gate and the loose road (their middles) */
export const HOPS_71 = [WX - 100, JX + LONG_71.gate + 240, EX + EIGHT.gate + 240] as const;
/** (s) on Easy the gates of 5 and 6 stand open so much longer than any other, and J's 6 s: who thinks 5 s on the face still makes them (the lead, 12-24). At 2 more, 6's far one and J's shut before him */
export const LONGER_71 = { five: 2, six: 3 } as const;
/** THE PETALS (Matt: never two screens without one; the lead: where they say something). x, and how high: over the plain stone of the shaft, where one may stand; in the wider shaft's leap; over each
 *  low stone, for who hops it; in the fall off the wall, on to the face; over 8's tile that hangs off the way; down in the loose road's gully, for who fell; over Q's tile, which he need not
 *  climb to; before the hard room */
export const PETALS_71 = [
  [SEVEN.four.tiles[2] + 30, G - 140], [CUT + 580, G - 200], [HOPS_71[0], G - 160], [JX + 140, G - 430], [HOPS_71[1], G - 160], [EX + EIGHT.face, G - EIGHT.tile.up - 100], [HOPS_71[2], TOP - 160], [FX + 900, TOP + LOOSE_71.deep - 34],
  [QX - 60, TOP - KEEP_71.shelf[2] - 110], [RX - 220, TOP - 140],
] as const;

/** what the last third STANDS on (oldHouse.ts, looks only: no box, pale behind him): the earth before K, K's pit and the hard room lay high over the ground on nothing at all, and upright one sees right in
 *  under them (Matt: what should be fastened to the ground doesn't float; the lead's second look, 12-24). Three old arcades: under the earth and the pit, a column under each of its walls; under the
 *  hard room's earth, down to its own floor; and under that floor. No two columns farther apart than an arch
 *  spans, and the last ones a bracket's width in from the end, or it stuck out past the beam */
export const STANDS_71: readonly HouseRow[] = [
  { x0: KX - 701, x1: KX + 601, y0: TOP + 190, y1: TOP + 236, legs: [KX - 645, KX - 438, KX - 232, KX - 25, KX + 260, KX + 545], foot: G },
  { x0: RX + 6, x1: RX + 752, y0: TOP + 70, y1: TOP + 112, legs: [RX + 66, RX + 276, RX + 486, RX + 696], foot: TOP + NINE.under.deep },
  { x0: RX - 330, x1: RX + 960, y0: TOP + 350, y1: TOP + 392, legs: [RX - 274, RX - 38, RX + 198, RX + 434, RX + 669, RX + 904], foot: G },
];

/** the one line of the road (dotLinesData.ts) */
export const LINE_71 = "Cracked tiles. Don't stand still.";

/** its name as a toy (threadFixtureStage.ts), till it takes 7-1's own place in the game */
export const LEVEL71_TOY = '7-51';

const stone = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin === undefined ? {} : { thin }) });
/** a beat as it was laid elsewhere, moved */
function moved(b: Beat, dx: number, dy: number): Beat {
  const at = <T extends { x: number; floor: number }>(q: T): T => ({ ...q, x: q.x + dx, floor: q.floor + dy });
  return {
    ...b, x0: b.x0 + dx, x1: b.x1 + dx,
    ...(b.floors ? { floors: b.floors.map((f) => ({ ...f, x0: f.x0 + dx, x1: f.x1 + dx, y: f.y + dy })) } : {}),
    ...(b.flags ? { flags: b.flags.map(at) } : {}), ...(b.petals ? { petals: b.petals.map(at) } : {}),
    ...(b.greatDoor ? { greatDoor: { ...at(b.greatDoor), toe: b.greatDoor.toe + dx } } : {}),
    ...(b.faces ? { faces: b.faces.map((f) => ({ ...at(f), ...(f.answer ? { answer: at(f.answer) } : {}), ...(f.groove ? { groove: f.groove.map((q) => ({ x: q.x + dx, y: q.y + dy })) } : {}) })) } : {}),
    ...(b.cracks ? { cracks: b.cracks.map((c) => ({ ...c, x0: c.x0 + dx, x1: c.x1 + dx, y: c.y + dy, lands: c.lands + dy, ...(c.home ? { home: { x: c.home.x + dx, y: c.home.y + dy } } : {}) })) } : {}),
    ...(b.whole ? { whole: { x0: b.whole.x0 + dx, x1: b.whole.x1 + dx, y0: b.whole.y0 + dy, y1: b.whole.y1 + dy } } : {}),
  };
}

/** where the toy page lets him begin (toy/RoadToyApp.tsx): the start, the top of the wall, before 8, before K, at the hard room's flag, and out of the hard room */
export const STARTS_71 = {
  foot: { x: SEVEN.spawn, floor: G }, J: { x: WX + 760, floor: G - 6 * WALL_71.step }, eight: { x: EX + 60, floor: G }, K: { x: KX + BACK_71.home, floor: TOP }, room: { x: RX + 100, floor: TOP }, last: { x: RX - 40, floor: TOP - NINE.high },
} as const;
export type Start71 = keyof typeof STARTS_71;

/** a floor of old court wall: a post, a wall or a roof that is not the ground; and the low stones he hops over: the ground's painter has a boulder for them, a third lower than its box, and he
 *  stood on the air over it */
export const isCourt71 = (f: Floor): boolean => { const w = f.x1 - f.x0, h = f.thin ?? 0; return (h >= 90 && w <= 100) || (h === LOW_71 && w > 70) || (h >= 50 && h < 130 && w > 200 && f.y < TOP) || (h === LOW_71 && w <= 40); };

export function build71(s: Setting, from: Start71 = 'foot'): DirectLayout {
  const dy = G - SEVEN.floor, seven = openDoorLayout(s).beats.map((b) => moved(b, b.x0 >= CUT ? IN : 0, dy)), [b8, b9] = crackToyLayout(s).beats;
  // (what stands on the ground is of a height the painter has, 1 to 50 or from 90 on: paintcheck. The hops 50, still a wall to him; the stone over beat 6's first gate 50 too: out over
  //  it from between the two gates he gets the more easily, 144 of 152 plain double flicks for 104, and in over it still never)
  for (const b of seven) b.floors = b.floors?.map((f) => (f.thin && f.thin > LOW_71 && f.thin < 90 ? { ...f, y: f.y + f.thin - LOW_71, thin: LOW_71 } : f));
  const V = WIDE_71, C = WALL_71, L = LONG_71, Z = LOOSE_71, Q = KEEP_71, K = BACK_71, /** the underside of the quiet end's floor */ roof = Y71.last + 50;
  // (beat 4's ground ran on under 5 to 7: it is cut where 4b comes in. 4b's last tile ends against a step as high as itself: nobody walks in under it from the right, down the shaft)
  seven[3].floors = seven[3].floors!.map((f) => (f.x1 === SEVEN.seven.crack[0] ? { ...f, x1: CUT } : f));
  seven[4].floors = [...seven[4].floors!, stone(CUT + V.end, CUT + V.end + 50, G - V.tiles[3][2]), stone(CUT + V.end + 50, IN + SEVEN.seven.crack[0], G)];
  seven[6].floors = [...seven[6].floors!, stone(HOPS_71[0] - 20, HOPS_71[0] + 20, G - LOW_71, LOW_71)];
  // (6's first gate: its stone is low, for he must get out over it, and open it hung in the open sky: it hangs in its own old gateway, two columns and a lintel behind him (oldHouse.ts,
  //  ENG-W6MUD). Looks only)
  const door = IN + SEVEN.six.nearGate, high = G - SEVEN.tall - LOW_71;
  seven[5].houses = [{ x0: door - 126, x1: door + 126, y0: high, y1: high + 46, legs: [door - 72, door + 72], foot: G }];
  for (const k of [4, 5]) seven[k].faces = seven[k].faces!.map((f) => ({ ...f, answer: { ...f.answer!, rest: { normal: GATE.rest.normal, easy: GATE.rest.easy + (k === 4 ? LONGER_71.five : LONGER_71.six) } } }));
  // 8: its road goes on to R not to the room; and its ground ends at a wall, up to the road, which shuts R's gully off too
  const eight = moved(b8, EX, 0);
  eight.floors = eight.floors!.map((f) => (f.y === TOP && f.x0 === EX + EIGHT.way.x0 ? { ...f, x1: FX - 50 } : f.y === G ? { ...f, x1: Y71.width } : f));
  eight.floors.push(stone(HOPS_71[2] - 20, HOPS_71[2] + 20, TOP - LOW_71, LOW_71), stone(FX - 50, FX, TOP, G - TOP));
  const nine = moved(b9, RX - NINE.x, 0);
  // (no wall narrower than he is, no floor of a thickness the painter has none of: paintcheck. The room's right side and its roof 26 px on, the wall of the way round 50 wide, against K's.
  //  And the wall at its far end 300 over the road: at 130 two flicks took him over it, down behind it, and nothing brought him back: road71Stuck.ts)
  const U = NINE.under, wide = RX + NINE.w + 24;
  nine.floors = nine.floors!.map((f) => (f.x1 === wide ? { ...f, x1: wide + 26 } : f.x0 === RX + U.left - 30 ? { ...f, x0: RX + U.left - 40, x1: RX + U.left + 10 } : f.x0 === RX + U.wall ? { ...f, y: TOP - 300, thin: 300 + U.deep } : f.thin === 60 ? { ...f, thin: 50 } : f));
  const longFace: FaceRow = { x: JX + L.face, floor: G, rise: L.tall - 26, answer: { x: JX + L.gate, floor: G, gate: L.tall, rest: L.rest }, groove: [{ x: JX + L.face + 60, y: G + 100 }, { x: JX + L.gate, y: G + 100 }, { x: JX + L.gate, y: G + 4 }] };
  const [t0, t1] = [KX + K.tile[0], KX + K.tile[1]], home = { x: KX + K.home, y: TOP };
  const q0 = QX - 400, /** (over the road: laid with Q, whose gate stands on it) */ over: Floor[] = [
    stone(QX + Q.last[1], RX - 340, Y71.last, 50), stone(q0, QX + Q.last[0], Y71.last, 50), stone(q0 - 50, q0, Y71.last - 260, 310),
    // (up over the world's own top, 34 px: at 300 its end hung in the open sky over the way out. The lead, 12-24)
    stone(QX + Q.gate - 18, QX + Q.gate + 18, Y71.last - Q.tall - 400, 400),
  ], quiet: Floor[] = [
    stone(RX - 240, RX, TOP - NINE.high, roof - TOP + NINE.high), stone(RX - 340, RX - 240, TOP - NINE.high + 30, roof - TOP + NINE.high - 30),
  ];
  // (what stands free or hangs over a gate is old court wall, to the pixel the same box: the stumps and great boulders of the ground's painter are not its look. The wall he climbs and the
  //  ground keep the ground's own. SCOUT-W6)
  const courts = (b: Beat): Beat => (b.floors ? { ...b, floors: b.floors.map((f) => (isCourt71(f) ? { ...f, stone: 'court' as const } : f)) } : b);
  return {
    width: Y71.width, height: Y71.height, spawn: { ...STARTS_71[from] }, exit: { x: Y71.door, floor: Y71.last }, flagsMet: true,
    beats: ([
      ...seven.slice(0, 2),
      // (his own words, once, off the first tile and on plain stone again: SCOUT-W7's, ruled. On a brand-new save the lesson says it, and he does not: never both, the lead)
      { ...seven[2], says: [{ x: SEVEN.three.crack[1] + 16, text: LINE_71, story: 'Pokey', beforeX: SEVEN.four.home, unless: 'lesson:crumble' }] }, seven[3],
      {
        name: '4b a wider shaft', x0: CUT, x1: CUT + IN, flags: [{ x: CUT + V.home, floor: G }],
        floors: [
          stone(CUT, CUT + V.thin, G, 24), stone(CUT, CUT + V.end, G + V.deep), stone(CUT, CUT + 90, G + V.deep - V.ledge, 24), stone(CUT + V.plain[0], CUT + V.plain[1], G - V.plain[2], 24),
        ],
        cracks: V.tiles.map(([a, b, up]) => ({ x0: CUT + a, x1: CUT + b, y: G - up, lands: G + V.deep, home: { x: CUT + V.home, y: G } })),
      },
      // (5: far off under an old broken tree 7-7's great hand, asleep in its roots, behind him all the way along the light)
      ...seven.slice(4).map((b, k) => (k ? b : { ...b, afar: [{ what: 'sleeper' as const, x: IN + SEVEN.five.face + 330, y: G + 6, par: 0.55, from: CUT + V.end - 60, to: IN + SEVEN.five.gate + 260 }] })),
      {
        name: 'W the wall', x0: WX, x1: JX, flags: [{ x: WX + 60, floor: G }],
        floors: [stone(WX, JX, G), stone(WX + C.up[C.plain][0], WX + C.up[C.plain][1], G - C.step * (C.plain + 1), 24), stone(WX + C.wall[0], WX + C.wall[1], G - C.step * 6, C.step * 6)],
        cracks: C.up.flatMap(([a, b], k) => (k === C.plain ? [] : [{ x0: WX + a, x1: WX + b, y: G - C.step * (k + 1), lands: G, home: { x: WX + C.home, y: G } }])),
      },
      {
        name: 'J down on to it, and run', x0: JX, x1: EX, flags: [{ x: JX + L.flag, floor: G }],
        floors: [
          stone(JX, JX + L.tiles[0], G), stone(JX + L.tiles[0], JX + L.tiles[2], G + L.step), stone(JX + L.tiles[2], EX, G), ...[...L.hops, HOPS_71[1] - JX].map((x) => stone(JX + x - 20, JX + x + 20, G - LOW_71, LOW_71)),
          stone(JX + L.gate - 18, JX + L.gate + 18, G - L.tall - 420, 420),
        ],
        cracks: [0, 1].map((k) => ({ x0: JX + L.tiles[k], x1: JX + L.tiles[k + 1], y: G, lands: G + L.step, home: { x: JX + L.face, y: G } })), faces: [longFace],
      },
      eight,
      {
        name: 'R the loose road', x0: FX, x1: KX, flags: [{ x: FX + Z.flag, floor: TOP }],
        floors: [
          // (the gully leads back to the left, up a ledge and through the road before the first tile;
          //  and it ends at 8's wall there: who went on to the left fell 700 px, in under the whole road, and never came out: road71Stuck.ts)
          stone(FX, FX + Z.road, TOP, 24), stone(FX, FX + Z.on, TOP + Z.deep, 40), stone(FX, FX + Z.ledge, TOP + Z.up, 24), stone(FX + Z.on, KX - 50, TOP, Z.deep + 40),
        ],
        cracks: Array.from({ length: Z.count }, (_, k) => ({ x0: FX + Z.road + Z.tile * k, x1: FX + Z.road + Z.tile * (k + 1), y: TOP, lands: TOP + Z.deep, home: { x: FX + Z.flag, y: TOP }, ...(k ? { wave: { of: FX + Z.road, after: { normal: (Z.tile * k) / Z.wave.normal, easy: (Z.tile * k) / Z.wave.easy } } } : {}) })),
      },
      {
        name: 'Q the one he leaves open', x0: QX - 340, x1: QX + 236, whole: { x0: QX - 340, x1: QX + 270, y0: TOP - 610, y1: TOP + 30 },
        floors: [stone(QX + Q.step[0], QX + Q.step[1], TOP - Q.step[2], 24), stone(QX + Q.shelf[0], QX + Q.shelf[1], TOP - Q.shelf[2], 24), ...over],
        faces: [{ x: QX, floor: TOP, rise: Q.tall - 26, answer: { x: QX + Q.gate, floor: Y71.last, w: 36, gate: Q.tall }, groove: [{ x: QX - 60, y: TOP + 58 }, { x: QX + Q.line, y: TOP + 58 }, { x: QX + Q.line, y: Y71.last + 40 }, { x: QX + Q.gate, y: Y71.last + 40 }, { x: QX + Q.gate, y: Y71.last + 4 }] }],
        cracks: [{ x0: QX + Q.tile[0], x1: QX + Q.tile[1], y: TOP - Q.shelf[2], lands: TOP }, { x0: QX + Q.last[0], x1: QX + Q.last[1], y: Y71.last, lands: TOP }],
      },
      {
        name: 'K step back', x0: KX - 20, x1: RX, flags: [{ x: home.x, floor: TOP }],
        floors: [
          // (the pit under the road: a wall on its left, a ledge up through the road where it is thin, and the gate's own foot on its right)
          stone(KX, t0, TOP, 24), stone(KX - 50, KX, TOP, K.deep + 40), stone(KX, t1, TOP + K.deep, 40), stone(KX, KX + 90, TOP + K.deep - K.ledge, 24), stone(t1, t1 + 50, TOP, K.deep + 40), stone(t1 + 50, RX, TOP, 24),
          stone(KX + K.gate - K.w / 2, KX + K.gate + K.w / 2, roof, TOP - K.tall - roof),
        ],
        faces: [{ x: (t0 + t1) / 2, floor: TOP + K.deep, w: 110, rise: K.tall - 26, answer: { x: KX + K.gate, floor: TOP, w: K.w, gate: K.tall }, groove: [{ x: t1 + 13, y: TOP + K.deep + 20 }, { x: t1 + 13, y: TOP + 4 }] }],
        cracks: [{ x0: t0, x1: t1, y: TOP, lands: TOP + K.deep, home }],
      },
      nine,
      { name: '10 the quiet end', x0: q0 - 50, x1: RX, floors: quiet, houses: [...STANDS_71, /* (and the two great blocks over K's gate, which hung by their left end: hangcheck.ts. ENG-W6MUD) */ { x0: RX - 300, x1: RX - 30, y0: roof, y1: roof, legs: [RX - 300, RX - 30], foot: TOP, plain: true }], words: [{ word: 'MIND', x: Y71.door, y: Y71.last - 195, near: 170 }], afar: [{ what: 'chairs', x: QX + 440, y: Y71.last - 40, par: 0, from: q0, to: RX, over: Y71.last }] },
    ] as Beat[]).map(courts).map((b, k) => (k ? b : { ...b, petals: [...(b.petals ?? []), ...PETALS_71.map(([x, y]) => ({ x, floor: y + 34, n: 1 }))] })),
  };
}
