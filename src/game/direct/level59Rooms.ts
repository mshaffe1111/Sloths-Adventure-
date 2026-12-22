/**
 * 5-9's rooms 1 to 6, 9, 10 and 11 on their own pieces (DIRECT-59; the plan: reference/qa-reports/DIRECT-59/PLAN.md), READY FOR THE JOIN: this
 * branch does not hold those pieces, so nothing uses this file yet but `build59(s, undefined, PIECES_59)`. When the join is merged these take
 * the plain-step stand-ins' place in level59.ts, `Row` becomes Partial<Beat>, and the stand-ins are deleted.
 *
 * Every door stands where its piece alone brings him: 218 px up is out of his reach on either setting, 200 px up is across 274 (ENG-W5E's
 * skipflight.ts); the chair's ledges on Easy are the one exception, the lead's ruling.
 */
import type { Floor, Setting } from './lay.ts';
import { ground, shelf, slab, type At, type Made, type MakeRoom } from './level59.ts';

/** rows whose kinds this branch's Beat does not know yet */
type Row = Made['beat'];
const row = (r: Record<string, unknown>): Row => r as Row;
const easy = (s: Setting) => s === 'easy';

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
    name: '1 seating', rise: up, top: up + 105, low: 40, over: CHAIR.over,
    beat: row({ floors: chairLedge(a, up), chairs: [{ x0: a.x(CHAIR.stretch[0]), x1: a.x(CHAIR.stretch[1]), floor: a.y(0), at: [a.x(149)], id: 'seating', ladder: { x: a.x(CHAIR.face), floor: a.y(up) } }] }),
  };
};
/** 2 CAKES: the cookie goes nowhere; stood on, it lets him down onto the jelly, and that throws him up the cliff */
const cakes: MakeRoom = (a, _s, near) => ({
  name: '2 cakes', rise: 240, top: 345, low: 115, over: 0,
  beat: row({
    floors: [...(near ? [ground(a, -70, 100, 0)] : []), { ...ground(a, 98, 302, -186) }, ground(a, 300, 440, 240)],
    cookieDrops: [{ x0: a.x(100), x1: a.x(300), y: a.y(0), cliff: a.y(240) }],
  }),
});
/** 3 A TUNE */
const tune: MakeRoom = (a) => ({
  name: '3 a tune', rise: 200, top: 305, low: 60, door: 20,
  beat: row({ floors: [ground(a, 0, 90, 0), ground(a, 364, 440, 200)], pads: [{ id: 'tune', at: leaves(a, LEAF.right) }] }),
});
/** 4 AND ITS ANSWER: over the way he came, going left; thin floors, room 3's door is under them */
const answer: MakeRoom = (a) => ({
  name: '4 and its answer', rise: 200, top: 305, low: 10, door: 420, left: true,
  beat: row({ floors: [shelf(a, 350, 440, 0), slab(a, 0, 76, 200)], pads: [{ id: 'answer', echo: 'tune', at: LEAF.left.map((x, i) => ({ x: a.x(x), y: a.y(LEAF.up * (i + 1)) })) }] }),
});
/** 5 UNDER THE CLOTH: a cupboard stands on it, to 316 px up: there is no over */
const cloth: MakeRoom = (a) => ({
  name: '5 under the cloth', rise: 0, top: 325, low: 10, door: 410, left: true,
  beat: row({ floors: [shelf(a, 0, 440, 0), { ...ground(a, 120, 320, 316), thin: 200 }], cloths: [{ x0: a.x(120), x1: a.x(320), floor: a.y(0), low: true, id: 'under' }] }),
});
/** 6 THIRSTY: the butler pours where he was; petals either side of the flower, so each pour is his own run past it. The bloom throws him up to the
 *  ledge, and he goes on up through the floor above */
const thirsty: MakeRoom = (a) => ({
  name: '6 thirsty', rise: 230, top: 334, low: 10, up: true,
  beat: row({
    floors: [shelf(a, 0, 360, 0), slab(a, 360, 440, 230, 254)],
    butlers2: [{ kind: 'pour', x0: a.x(170), x1: a.x(310), floor: a.y(0), perch: a.y(200), stands: 'left', id: 'late' }],
    thirsty: [{ x: a.x(270), floor: a.y(0), id: 'thirsty' }],
    petals: [195, 335].map((x) => ({ x: a.x(x), floor: a.y(0), n: 1 })),
  }),
});
/** where the chair of 9 and of 10 stands: the same place in both, or the joke is told. At 180 the ground just past it, where he comes down and looks up at
 *  10's door, is where its seat comes from behind (its own rules: seated on 7 of the 19 places past it; at 220 it was 1 of 12) */
export const SAME_CHAIR = 180;
/** 9 THE EMPTY ROOM: a chair. It never moves */
const empty: MakeRoom = (a) => ({
  name: '9 the empty room', rise: 0, top: 341, low: 40, sit: 'wiggle',
  beat: row({ floors: [ground(a, 0, 440, 0)], chairs: [{ x0: a.x(110), x1: a.x(306), floor: a.y(0), at: [a.x(SAME_CHAIR)], lane: 'left', still: true, id: 'empty' }], tagPots: [{ x: a.x(80), floor: a.y(0), tag: 'Mr. Pokey' }] }),
});
/** 10 THE SAME ROOM: what 9 taught him (hop over it, it is just a chair) seats him here. The highest ledge the piece was flown at */
const same: MakeRoom = (a, s) => {
  const up = easy(s) ? 170 : 236;
  return {
    name: '10 the same room', rise: up, top: up + 105, low: 40, over: CHAIR.over,
    beat: row({
      floors: chairLedge(a, up), tagPots: [{ x: a.x(80), floor: a.y(0), tag: 'Mr. Pokey' }],
      chairs: [{ x0: a.x(CHAIR.stretch[0]), x1: a.x(CHAIR.stretch[1]), floor: a.y(0), at: [a.x(SAME_CHAIR)], lane: 'left', bow: false, id: 'same', ladder: { x: a.x(CHAIR.face), floor: a.y(up) } }],
    }),
  };
};
/**
 * 11 THE LAST ROOM, the crux: over the cookie to the post, the tune back left, and from the shelf one long leap to the door over everything he has just
 * climbed: 274 px across and 125 up, a run, a second jump and the leaf (Easy: 24 up). The low floor under the cookie is only what the cookie's
 * maker asks for: the room's foot is over it, so a fall is a miss, and his price is the try
 */
const last: MakeRoom = (a, s) => {
  const door = easy(s) ? 256 : 357;
  return {
    name: '11 the last room', rise: door, top: door + 97, low: 4, door: 22,
    beat: row({
      floors: [ground(a, 0, 95, 0), ground(a, 95, 360, -60), shelf(a, 364, 446, 36), shelf(a, 10, 90, 232), shelf(a, 364, 446, door)],
      cookies: [{ x0: a.x(150), y: a.y(0), n: 1 }],
      pads: [{ id: 'last', at: leaves(a, LEAF.right.slice().reverse(), 36, [2, 4, 5]) }],
    }),
  };
};
export const PIECES_59: Record<string, MakeRoom> = { seating, cakes, tune, answer, cloth, thirsty, empty, same, last };

/**
 * THE GOLDEN POST'S TEETH (ENG-W5F 93992048d, for the join after J3; the lead's ruling): he picks the orchid, and the last three rooms have one door
 * between them, room 10's. The rows for the beat 'the golden post'; its line, the lead's words, hangs on 'orchid:taken'
 */
export const POST_59 = (at: { x: number; floor: number }) => ({ posts: [at], sharedDoor: { post: at, rooms: ['same', 'view2', 'last'] } });
export const POST_LINE_59 = "No post, no door. It's back to the first one.";
