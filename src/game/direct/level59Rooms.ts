/**
 * 5-9's rooms (DIRECT-59; the plan: reference/qa-reports/DIRECT-59/PLAN.md), each a function of its left side and its door's floor; level59.ts stands
 * them in the stairwell.
 *
 * Every door stands where its piece alone brings him: 218 px up is out of his reach on either setting, 200 px up is across 274 (ENG-W5E's
 * skipflight.ts); the chair's ledges on Easy are the one exception, the lead's ruling.
 */
import type { Beat, Floor, Setting } from './lay.ts';
import type { Turn } from '../w5Moon.ts';
import { ROOM } from '../w5Rooms.ts';

/** a place in a room: `dx` px from its left side, `up` px over its door's floor */
export type At = { x: (dx: number) => number; y: (up: number) => number };
export interface Made { name: string; /** how far its door out is over its door in */ rise: number; /** the box over and under the door's floor */ top: number; low: number; door?: number; sit?: 'wiggle'; /** he leaves by the top: up from its last floor through the thin floor over it (both sides stay shut) */ up?: true; /** he comes in at the right and goes out at the left */ left?: true; /** its way-out ledge goes this far on into the next room, as that room's near floor */ over?: number; /** the places he passes between its door in and its door out: [dx, up] */ way?: ReadonlyArray<readonly [number, number]>; beat: Partial<Beat> }
/** `near`: it lays its own near floor (false: the room before has laid it) */
export type MakeRoom = (a: At, s: Setting, near: boolean) => Made;

export const ground = (a: At, x0: number, x1: number, up: number): Floor => ({ x0: a.x(x0), x1: a.x(x1), y: a.y(up), style: 'moss_stone' });
/** a floor of a room with other rooms under it: this deep, never down to the world's bed */
export const slab = (a: At, x0: number, x1: number, up: number, thin = 150): Floor => ({ ...ground(a, x0, x1, up), thin });
export const shelf = (a: At, x0: number, x1: number, up: number): Floor => ({ ...ground(a, x0, x1, up), thin: 24 });

/** `only`: just these rooms (a room played on its own while the level is being built) */

const easy = (s: Setting) => s === 'easy';

/** THE FLOWERS' TURN IN THESE ROOMS (s): what he needs is there within a second of the door and for most of the breath, and gone for the short part of it, so who
 *  watches a whole turn first stands about 7 s and no longer (the lead, 12-23; the valley's own breath is 8.4 s, 11 on Easy). `dark`: a flower whose step is there in the
 *  dark, `light`: one with petals, `both`: one that has a step of each */
export const TURNS: Record<'dark' | 'light' | 'longDark' | 'longLight' | 'both', Record<Setting, Turn>> = {
  dark: { normal: { light: 1.6, shade: 2.0, over: 1.1 }, easy: { light: 1.4, shade: 2.6, over: 1.4 } },
  light: { normal: { light: 2.6, shade: 1.0, over: 1.1 }, easy: { light: 3.0, shade: 1.0, over: 1.4 } },
  // (12's and 13's: the long leap and the hop off it are one move there, so the step stays longer still)
  longDark: { normal: { light: 0.6, shade: 3.0, over: 1.3 }, easy: { light: 1.2, shade: 3.0, over: 1.4 } },
  longLight: { normal: { light: 2.5, shade: 0.6, over: 1.4 }, easy: { light: 3.2, shade: 0.8, over: 1.4 } },
  both: { normal: { light: 2.2, shade: 1.2, over: 1.2 }, easy: { light: 1.4, shade: 2.6, over: 1.4 } },
};

/** three leaves of one tune, each a hop up from the last: their middles, 50 px apart in height, the third 50 under the bark after it */
const LEAF = { right: [138, 226, 314], left: [302, 214, 126], up: 50, notes: [0, 1, 2] } as const;
const leaves = (a: At, xs: readonly number[], base = 0, notes: readonly number[] = LEAF.notes) => xs.map((x, i) => ({ x: a.x(x), y: a.y(base + LEAF.up * (i + 1)), n: notes[i] }));

/**
 * the chair's ledge: one face 170 px wide from CHAIR.face on, 70 of it in this room, the rest the next room's near floor (the piece asks a ledge
 * 120 wide). 1 takes the piece's middle height on Normal, 10 the highest it was flown at
 */
const CHAIR = { face: 370, over: 100, stretch: [110, 306] } as const;
const chairLedge = (a: At, up: number): Floor[] => [ground(a, 0, CHAIR.face, 0), { ...ground(a, CHAIR.face, 440 + CHAIR.over, up) }];

/** 1 SEATING: he turns his back, the chair brings itself */
const seating: MakeRoom = (a, s) => {
  const up = easy(s) ? 170 : 220;
  return {
    name: '1 seating', rise: up, way: [[348, 0], [285, 84]], top: up + 105, low: 40, over: CHAIR.over,
    beat: { floors: chairLedge(a, up), chairs: [{ x0: a.x(CHAIR.stretch[0]), x1: a.x(CHAIR.stretch[1]), floor: a.y(0), at: [a.x(149)], id: 'seating', ladder: { x: a.x(CHAIR.face), floor: a.y(up) } }] },
  };
};
/** 2 CAKES: the cookie goes nowhere; stood on, it lets him down onto the jelly, and that throws him up the cliff */
const cakes: MakeRoom = (a, _s, near) => ({
  name: '2 cakes', rise: 240, way: [[170, 0], [190, -90], [270, 290]], top: 345, low: 115, over: 0,
  beat: {
    floors: [...(near ? [ground(a, -70, 100, 0)] : []), { ...ground(a, 98, 302, -186) }, ground(a, 300, 440, 240)],
    cookieDrops: [{ x0: a.x(100), x1: a.x(300), y: a.y(0), cliff: a.y(240) }],
  },
});
/** 3 A TUNE */
const tune: MakeRoom = (a) => ({
  name: '3 a tune', rise: 200, way: [[138, 50], [226, 100], [314, 150]], top: 305, low: 60, door: 20,
  beat: { floors: [ground(a, 0, 90, 0), ground(a, 364, 440, 200)], pads: [{ id: 'tune', at: leaves(a, LEAF.right) }] },
});
/** 4 WHEN THE LIGHT GOES: over the way he came, going left. The one step between him and the door is there only in the dark: he waits for the light to go, a
 *  long hop out to it, and off it by two jumps to a door high over it before the light is back (room 7 is the other way about) */
const dark: MakeRoom = (a, s) => ({
  name: '4 when the light goes', rise: 226, way: [[190, 60]], top: 331, low: 60, door: 420, left: true,
  beat: {
    floors: [shelf(a, 338, 440, 0), shelf(a, 0, 70, 226)],
    moons: [{ x: a.x(362), floor: a.y(0), turn: TURNS.dark[s], pool: { x0: a.x(0), x1: a.x(300) }, steps: [{ x: a.x(194), y: a.y(60), w: 72, only: 'shade' as const }] }],
  },
});
/** 5 UNDER THE CLOTH, two butlers over it: on the table it is soft and they pour true, so who stops there, or runs over without looking, sits down in
 *  his tea; under it they are always a beat behind whoever goes on, and only behind him */
const cloth: MakeRoom = (a) => ({
  name: '5 under the cloth', rise: 0, way: [[340, 0], [100, 0]], top: 325, low: 10, door: 410, left: true,
  beat: {
    floors: [shelf(a, 0, 440, 0)], cloths: [{ x0: a.x(110), x1: a.x(330), floor: a.y(0), id: 'under' }],
    // (two of them, turn about: a run over the top that does not look gets by 1 time in 3, d59fly.ts `cloth`)
    butlers2: (['left', 'right'] as const).map((stands, i) => ({ kind: 'pour' as const, x0: a.x(110), x1: a.x(330), floor: a.y(0), perch: a.y(200), stands, start: 1.65 * i, id: `over${i}` })),
  },
});
/** 6 THIRSTY: the butler pours where he was; petals either side of the flower, so each pour is his own run past it. The bloom throws him up to the
 *  ledge, and he goes on up through the floor above */
const thirsty: MakeRoom = (a) => ({
  name: '6 thirsty', rise: 230, way: [[270, 0], [270, 64], [320, 290]], top: 334, low: 10, up: true,
  beat: {
    floors: [shelf(a, 0, 360, 0), shelf(a, 360, 440, 230)],
    butlers2: [{ kind: 'pour', x0: a.x(170), x1: a.x(310), floor: a.y(0), perch: a.y(200), stands: 'left', id: 'late' }],
    thirsty: [{ x: a.x(270), floor: a.y(0), id: 'thirsty' }],
    // (from the ledge the way on is UP, through the floor: the climb he knows from the landing, its orchids for holds)
    climbs: [{ x: a.x(404), top: a.y(335), bottom: a.y(230), holds: true }],
    petals: [195, 335].map((x) => ({ x: a.x(x), floor: a.y(0), n: 1 })),
  },
});
/** where the chair of 9 and of 11 stands: the same place in both, or the joke is told; its wooden back to the door. Seat to the door, a run in put him
 *  on the seat, held (the kid 14 times). From here its seat slides under him at 8 of the 17 places past it where he may stop and look up at 10's
 *  door, from 2.6 s on (seat to the door 5; at 220 3) */
export const SAME_CHAIR = 180;
/**
 * THE VIEW: three petals up to a door VIEW.door over the floor, more than his jump, his second jump and the lip's hoist together, and no bark
 * between to rest on or cheat from: with the light away nothing in the room gets him up there. `phase`: each petal's flower, by its breath
 */
/** how much later the second flower of room 8 breathes (of a breath) */
const LATE = 0.5;
/** the hollow under room 8 lies this far under its door (px) */
export const HOLLOW = 190;
const VIEW = { door: 226, floor: 102, up: [56, 112, 168], x: [148, 238, 328], w: 76 } as const;
type Petals = { up: readonly number[]; x: readonly number[]; w: number; floor: number };
const view = (name: string, flowers: ReadonlyArray<{ x: number; up: number; phase?: number; petals: readonly number[]; pool: [number, number]}>, P: Petals = VIEW, /** firm ledges between the petals, [middle, up]: where he may stand and watch the light */ firm: ReadonlyArray<readonly [number, number]> = [], /** bark under every petal: as the light goes it sets him down there, and never lets him fall (Easy) */ bark = false) => (a: At, s: Setting, near = true): Made => ({
  name, rise: VIEW.door, way: P.x.map((x, i) => [x, P.up[i]] as const), top: VIEW.door + 105, low: 60,
  beat: {
    floors: [...(near ? [shelf(a, 0, P.floor, 0)] : []), shelf(a, 372, ROOM.w, VIEW.door), ...firm.map(([x, up]) => shelf(a, x - 38, x + 38, up))],
    moons: flowers.map((f) => ({
      x: a.x(f.x), floor: a.y(f.up), turn: TURNS.light[s], ...(f.phase ? { phase: f.phase } : {}), pool: { x0: a.x(f.pool[0]), x1: a.x(f.pool[1]) },
      steps: f.petals.map((k) => ({ x: a.x(P.x[k]), y: a.y(P.up[k]), w: P.w, ...(bark ? {} : { only: 'light' as const }) })),
    })),
  },
});
/** 7 one flower, one petal: a long hop out to it in the light, and off it by two jumps to a door high over it, before it goes. On Easy a firm
 *  ledge stands between the petal and the door: he waits for the light at the door he came by, and no jump asks for the second one at its right moment */
const oneLeapNormal = view('7 the view, one petal', [{ x: 60, up: 0, petals: [0], pool: [90, ROOM.w] }], { up: [60], x: [246], w: 72, floor: 102 });
const oneLeapEasy = view('7 the view, one petal', [{ x: 60, up: 0, petals: [0], pool: [90, ROOM.w] }], { up: [56, 112], x: [160, 262], w: 84, floor: 102 }, [[262, 112]], true);
const oneLeap: MakeRoom = (a, s, near) => (easy(s) ? oneLeapEasy : oneLeapNormal)(a, s, near);
/** 8 two flowers, the second later than the first: he sets off as the first is already closing on him. One petal each, and off the second, low, by the two
 *  jumps of 4 and 7 before its light goes too (Easy: a petal, a firm ledge to watch the second flower from, a petal: the shared hand of a child missed three
 *  petals in a row 9 times in 10, more than all of Normal's room) */
const twoFlowersEasy = view('8 the view, two flowers', [{ x: 76, up: 0, petals: [0], pool: [90, 215] }, { x: 428, up: VIEW.door, phase: LATE, petals: [2], pool: [260, ROOM.w] }], { ...VIEW, up: [56, 130, 182] }, [[238, 130]], true);
const twoFlowersLow = view('8 the view, two flowers', [{ x: 76, up: 0, petals: [0], pool: [90, 235] }, { x: 428, up: VIEW.door, phase: LATE, petals: [1], pool: [235, ROOM.w] }], { up: [36, 70], x: [184, 290], w: 72, floor: 102 });
const twoFlowers: MakeRoom = (a, s, near) => {
  const r = (easy(s) ? twoFlowersEasy : twoFlowersLow)(a, s, near);
  // (a hollow under it, its floor a miss lower than the room: over no floor at all the mist stood as a dark slope from the low bank to the high one)
  return { ...r, beat: { ...r.beat, floors: [...r.beat.floors!, ground(a, 100, ROOM.w, -HOLLOW)] } };
};
/** the card's words, in the empty room, the same room and on the last table */
export const NAME_CARD = 'Mr. Pokey';
/** the card with his name, between the door and the chair, in the same place in both. Past the chair it stood in the chair's way: in the same room that comes right
 *  up to the ledge, and slid into the teapot (the cold read of 5-9, 12-23) */
const CARD = 93;
/** and the chair of 11 never comes back as far as the card */
const PAST_CARD = 132;
/** how far room 9's floor runs on into room 10 */
const ON = 260;
/** 9 THE EMPTY ROOM: a chair. It never moves */
const empty: MakeRoom = (a) => ({
  name: '9 the empty room', rise: 0, way: [[120, 0], [260, 0]], top: 341, low: 40, sit: 'wiggle', over: ON,
  // (and room 10's near floor with it, one floor: as two, this one's bottom corner showed as a dark square under the other)
  beat: { floors: [slab(a, 0, ROOM.w + ON, 0, 260)], chairs: [{ x0: a.x(110), x1: a.x(306), floor: a.y(0), at: [a.x(SAME_CHAIR)], lane: 'right', still: true, id: 'empty' }], tagPots: [{ x: a.x(CARD), floor: a.y(0), tag: NAME_CARD }] },
});
/** 10 HIS ROUND: the quiet is over. The butler pours along the open floor, a beat behind whoever goes on; at its end a bough that breaks, no place to stand and look,
 *  and off it two jumps to a door high over it (Easy: the bough holds, and is nearer the door) */
/** (its ledge and the landing after it are ONE floor: laid as two, the rock of the one was cut off dead straight at the soil of the other) */
const REST = 240;
const round: MakeRoom = (a, s, near) => ({
  name: '10 his round', rise: 236, way: [[240, 0], [326, easy(s) ? 96 : 70]], top: 341, low: 40, door: 26, over: REST,
  beat: {
    floors: [...(near ? [slab(a, 0, ON, 0, 260)] : []), easy(s) ? shelf(a, 286, 362, 96) : { ...shelf(a, 290, 362, 70), crumble: true }, ground(a, 390, ROOM.w + REST, 236)],
    butlers2: [{ kind: 'pour', x0: a.x(90), x1: a.x(212), floor: a.y(0), perch: a.y(200), stands: 'left', id: 'round' }],
    // (from the bough the ledge is two jumps up: a petal at the top of the first, one at the top of the second)
    petals: [[348, 135], [372, 225]].map(([x, up]) => ({ x: a.x(x), floor: a.y(up), n: 1 })),
  },
});
/** 11 THE SAME ROOM: what 9 taught him (hop over it, it is just a chair) seats him here. The highest ledge the piece was flown at */
const same: MakeRoom = (a, s) => {
  const up = easy(s) ? 170 : 236;
  return {
    name: '11 the same room', rise: up, way: [[120, 0], [348, 0], [285, 84]], top: up + 105, low: 40, over: CHAIR.over,
    beat: {
      floors: chairLedge(a, up), tagPots: [{ x: a.x(CARD), floor: a.y(0), tag: NAME_CARD }],
      chairs: [{ x0: a.x(PAST_CARD), x1: a.x(CHAIR.stretch[1]), floor: a.y(0), at: [a.x(SAME_CHAIR)], lane: 'right', bow: false, id: 'same', ladder: { x: a.x(CHAIR.face), floor: a.y(up) } }],
    },
  };
};
/**
 * 12 THE LAST ROOM, the crux's first half: over the cookie to the post, the tune back left, and off its shelf by the petal that is there only in the light to a
 * door across it all (the long leap makes it too, for whoever dares; Easy: a firm ledge half way and no flower: a petal there sat a dawdling child down, which is a miss, 1 time in 5). The low floor under the cookie is only what the cookie's maker asks for: the
 * room's foot is over it, so a fall is a miss, and his price is the try
 */
const last: MakeRoom = (a, s) => ({
  name: '12 the last room', rise: 352, way: [[215, 0], [400, 36], [314, 86], [226, 136], [138, 186], [50, 232], easy(s) ? [236, 290] : [236, 292]], top: 449, low: 4, door: 22,
  beat: {
    floors: [ground(a, -60, 95, 0), ground(a, 95, ROOM.w, -60), shelf(a, 364, 446, 36), shelf(a, 0, 90, 232), shelf(a, 364, 440, 352), ...(easy(s) ? [shelf(a, 196, 276, 290)] : [])],
    cookies: [{ x0: a.x(150), y: a.y(0), n: 1 }],
    pads: [{ id: 'last', at: leaves(a, LEAF.right.slice().reverse(), 36, [2, 4, 5]) }],
    ...(easy(s) ? {} : { moons: [{ x: a.x(22), floor: a.y(232), turn: TURNS.longLight[s], pool: { x0: a.x(120), x1: a.x(ROOM.w) }, steps: [{ x: a.x(236), y: a.y(292), w: 72, only: 'light' as const }] }] }),
  },
});
/** Easy's ledge in the crux: its height over the room's door (px) */
const MID = 232;
/** 13 ITS ANSWER, THE CRUX (the lead, 12-23): 12 turned round in everything. The same tune mirrored, back over his own head; and where 12's last step is there in the
 *  light, this one's is there only in the DARK, as in 4. From the far bark the long leap he has learned, 200 px across, onto it, and off it by two jumps to a
 *  door as high over it as in 4, before the light is back. He may stand on the far bark and watch the light as long as he likes; who sets off as the dark
 *  begins makes it (the shared hand on the flower's own clock: 1 miss in 100 so, 12 in any dark; an ordinary hand, tune and all, about 1 in 3). (A lit petal
 *  would not do: it stands 30 over its place, so the climb is lower than it is checked for; higher up, the leaves' own hop was gone. Easy: a firm ledge half
 *  way, so the leap is two hops, and he watches the light from right beside the step or goes on to the door without it) */
const answered: MakeRoom = (a, s) => {
  const e = easy(s), px = e ? 131 : 136, up = e ? 258 : 208, w = e ? 70 : 84, door = e ? 280 : 361;
  return {
    name: '13 and the leap', rise: door, way: [[138, 50], [226, 100], [314, 150], [405, 200], ...(e ? [[224, MID] as const] : [[240, up + 60] as const]), [px, up]], top: door + 97, low: 2, door: 45, left: true,
    beat: {
      floors: [shelf(a, 0, 90, 0), shelf(a, 364, 446, 200), shelf(a, 0, 58, door), ...(e ? [shelf(a, 178, 262, MID)] : [])],
      // (the leap, the petal and the two jumps are one move: Dot flies over it to the door ahead of him from the far bark, and a petal waits at the door's lip. No petal on the
      //  flight itself: the pickup check reads the drop from the door back to the bark as a jump he must make, and every place on the leap hangs under that)
      shows: [{ x: a.x(400), floor: a.y(200), to: { x: a.x(40), floor: a.y(door) } }], petals: [{ x: a.x(52), floor: a.y(door), n: 1 }],
      // (its own row, not an echo: an echo's far leaf opens first, and the one he needs came 3.3 s in, of a round of 9 to 11 s; he stood 12 to 15 s at this door)
      pads: [{ id: 'mirror', at: leaves(a, LEAF.right, 0, [2, 4, 5]) }],
      moons: [{ x: a.x(432), floor: a.y(200), turn: TURNS.longDark[s], pool: { x0: a.x(0), x1: a.x(px + 60) }, steps: [{ x: a.x(px), y: a.y(up), w, only: 'shade' as const }] }],
    },
  };
};
/**
 * 14 THE WHOLE BREATH, THE CRUX (the lead, 12-23: one more, made of what the rooms have taught): one flower does both. In the dark its step low between the banks is
 * there, as in 4 and 13; the light that takes it away brings its petal high on the left, as in 7, 8 and 12. So he crosses as it goes dark, turns on the far ledge, and
 * leaps back over his own head as it opens, and from the petal once more, the long leap to the door over that same ledge. Each leg is the only way: the ledge is past any
 * flight from the door he came by, the petal and the flower's perch are 200 px and more over that floor, and the door is 200 over the ledge (skipflight.ts: Normal
 * never carries him that high). (Easy: the steps are there in either light, a ledge half way back, and a lower door)
 */
export const BREATH = {
  normal: { step: 42, at: 226, far: 161, petal: { x: 116, up: 248, w: 84 }, perch: 40, perchUp: 226, lip: 344 },
  easy: { step: 30, at: 200, far: 110, mid: 145, perch: 150, perchUp: 242, lip: 356 },
} as const;
const breath: MakeRoom = (a, s) => {
  const e = easy(s), B = BREATH[s], P = BREATH.normal.petal, door = 361;
  return {
    name: '14 the whole breath', rise: door, way: [[B.at, B.step], [404, B.far], e ? [276, BREATH.easy.mid] : [P.x, P.up], ...(e ? [[116, B.perchUp] as const] : [])], top: door + 97, low: 2, door: 20,
    beat: {
      floors: [shelf(a, 0, 90, 0), shelf(a, 376, 446, B.far), shelf(a, 0, B.perch, B.perchUp), shelf(a, B.lip, 440, door), ...(e ? [shelf(a, 238, 314, BREATH.easy.mid)] : [])],
      moons: [{ x: a.x(20), floor: a.y(B.perchUp), turn: TURNS.both[s], pool: { x0: a.x(60), x1: a.x(300) }, steps: [
        { x: a.x(B.at), y: a.y(B.step), w: e ? 74 : 84, only: 'shade' as const }, ...(e ? [] : [{ x: a.x(P.x), y: a.y(P.up), w: P.w, only: 'light' as const }])] }],
      // (his card on the ledge half way, and for once no room beside it for a chair)
      tagPots: [{ x: a.x(411), floor: a.y(B.far), tag: NAME_CARD }],
    },
  };
};
/** every room by its id */
export const ROOMS_59: Record<string, MakeRoom> = { seating, cakes, tune, answer: dark, cloth, thirsty, view1: oneLeap, view2: twoFlowers, empty, round, same, last, answered, breath };

/** THE GOLDEN POST'S TEETH (ENG-W5F; the lead's ruling): he picks the orchid, and the three rooms after it have one door between them, room 11's. The crux, 13, keeps its own (12-23: it is missed 1 time in 3, and a miss there cost four rooms). The rows for the
 *  beat 'the golden post'; its line hangs on 'orchid:taken' */
export const POST_59 = (at: { x: number; floor: number }) => ({ posts: [at], sharedDoor: { post: at, rooms: ['same', 'view2', 'last'] } });
