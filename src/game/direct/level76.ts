/**
 * 7-6 "FALLING FLOORS" (painted 12-24, ENG-W6MUD: digPaint.ts, dugPaint.ts; laid by DIRECT-58; Matt's pick: Dig Dug). He digs in a carving, steps out, and the hall falls where he dug. The plan: DIRECT-52's
 * (reference/qa-reports/DIRECT-76/PLAN.md on t-direct-52), as the lead ruled it on 12-23. Not in World 7's list yet: `window.__play('7-56')` or `?fixture=level76`, DEV only.
 *
 *   1 an empty hall: nothing gives, nothing answers, nobody     2 FLAG, the first dig, HALL 1: down, by hand
 *   3 the second dig, HALL 2: through his own floors            4 one cracked roof, knocked open, up into the light; three tiles across it, a floor right under them: no cost; down on a stone
 *   FLAG, 5 everything at once: a quiet step, tiles over a real drop under a low roof, then the roof he knocks on, twice. FLAG      6 the deep dig, HALL 3: save, then up
 * (4 before 5 since READ-2 lost four hearts in a row in 5: the first cracked tiles of the level were the ones that cost; the lead, 12-23)
 *   7 the great hand lies open in a hole in the road, and lifts him out: a friend
 *   8 THE LAST FLOOR: the finger, four tiles, the flat palm (tuned alone in palmHarness.ts)
 *
 * It only goes down: each hall's floor is where the last one's way out comes through. All px; heights are the engine's (down is more).
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { digHallLayout } from './digHarness.ts';
import { PALM, PALM_ROW, palmRoom, palmSoon } from './palmHarness.ts';
import { faceTop, OPEN_HAND } from '../faceStone.ts';
import { DIG_HELD } from '../pictures/dig.ts';
import { pictureOpens } from '../pieces/picturePiece.ts';
import { CEILING_MOMENTS } from '../pieces/ceilingPiece.ts';
import { CEIL } from '../ceilingStone.ts';
import { BAY, DUG_MOMENTS, topOf, type DugHall } from '../dugHall.ts';

export const LEVEL_76 = '7-56';
export const WORDS_76 = { name: 'Falling Floors', description: 'Dig your way down. The floors are old.' } as const;
export const S76 = {
  top: 1000, spawn: 160,
  /** the empty hall: 3 s of nothing (285 px/s), then the first carving's sill */
  hall: 1000,
  /**
   * A LINTEL THAT HAS COME DOWN lies across the way: in the empty hall (the floors are old, and he has seen it before anything falls), and past each hall's way out. He hops over it (under 50 high he would walk through it): ENG-BOTS2's pace test read
   * 5.9 and 4.2 s there with nothing for the thumb to do, and a quarter of the level in such stretches (the lead, 12-24). `out`: this far past the hall's side; `first`: its place in the empty hall
   */
  fallen: { w: 104, h: 54, out: [16, 34, 40], first: 560 },
  /** the rock over each way out, and the road from there to the next hall's sill */
  over: 200, road: [300, 220, 220], flag: 175,
  /**
   * 5: ground `a`; a wall over a doorway, so nobody goes over the top; behind it a `quiet` step of floor; a real drop under a low roof (`room` px): three tiles with gaps one plain hop wide, little room for a high one. At 141 a press 30 to 50 px early landed 2 times in 3 (READ-2 lost four hearts in a row here); now 95 in 100, on Easy all. Then ground and THE ROOF HE KNOCKS ON,
   * two storeys of it (`up` each): in the first the near stone is cracked, in the second the far one, a petal on each; he goes up through what he brought down, twice, then `b` along and down again
   */
  once: { a: 150, quiet: 190, gap: 80, tile: 88, n: 3, room: { normal: 160, easy: 170 } as Record<Setting, number>, land: 120, stones: ['cpp', 'ppc'], up: 135, b: 200, after: 120 },
  /**
   * 4: UP INTO THE LIGHT (the lead, 12-23; ENG-W7DIG): a doorway, one low roof of three stones with its middle one cracked: his own head brings it down, and he goes up through it. Up there the
   * three tiles with a petal each, a floor right under them; then a wall, and before it (`down`) a cracked stone again: this one he stands on, and rides it down to the way on, under the wall
   */
  rest: { a: 170, room: 141, stones: 'pcp', up: 135, sill: 60, tile: 100, n: 3, down: 'pc', b: 220 },
  /**
   * 7: A FRIEND BEFORE HE HAS TO TRUST IT (ENG-W6MUD read the hand of the last floor as something that grabs, and fell four times; the lead, 12-23): a hole in the road, too deep to jump out of (`deep`). At its
   * bottom, past a `step` of floor, the great hand lies open, a petal over its palm. He drops in, it glows, and a breath later it lifts him out. Nothing to lose, and no other way on: a low roof lies over
   * the hole (`room` over the road, from `lip` before it to `lip` past it) and it is wider than any leap under that roof (directLevel76.test.ts), or he is over it and meets the hand first on the last floor (the lead, 12-24)
   */
  friend: { a: 190, w: 248, deep: 280, speed: 220, b: 160, step: 185, room: 115, lip: 90 },
} as const;
/** the lead's lines (w7-words.md, ruled 12-23: never inside a picture): the first as he steps out of a dig in which he held a stone up, the second once the first hall has fallen */
export const SAYS_76 = [[DIG_HELD, 'I hold it up. Then I go.'], [DUG_MOMENTS.fell, 'What I dig in there falls out here.']] as const;
/** the second dig asks for something else than the first (nobody to send home; he has to stand beside the face): said on the way to it, and read before it opens. Where, not only what: READ-1 went and stood on top of him (the lead, 12-24) */
export const NO_CATS = 'No cats this time. I just want to sit beside him.';
/** 4: whoever stands or pushes at the wall that ends the road, so long (s), while the way on is still over the road behind him (wherever it can be said, `near` the wall, the stone is behind) (READ-1; the lead, 12-24) */
export const DEAD_END = { text: 'Dead end. That cracked stone behind me?', after: 5, near: 110 } as const;
const HALL_WIDE = 9 * BAY.w;

/** where things stand, for the tests, the stills and the practice hands */
export interface Marks76 { beats: Array<{ name: string; x0: number; y: number }>; halls: Array<{ x0: number; y: number; out: number }>; once: { door: number; a: number; c: number; k0: number; k1: number }; rest: { k0: number; k1: number; e: number }; friend: { a: number; /** the hand's own left side */ h: number; b: number; F: number }; palm: { a: number; b: number; end: number; F: number }; width: number }
export const MARKS_76 = {} as Record<Setting, Marks76>;

const rock = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin === undefined ? {} : { thin }) });

export function level76Layout(s: Setting): DirectLayout {
  const T = S76, beats: Beat[] = [], marks: Marks76 = { beats: [], halls: [], once: { door: 0, a: 0, c: 0, k0: 0, k1: 0 }, rest: { k0: 0, k1: 0, e: 0 }, friend: { a: 0, h: 0, b: 0, F: 0 }, palm: { a: 0, b: 0, end: 0, F: 0 }, width: 0 };
  /** a fallen lintel on the floor at y */
  const lintel = (x0: number, y: number): Floor => ({ ...rock(x0, x0 + T.fallen.w, y - T.fallen.h, T.fallen.h), stone: 'fallen' });
  /** the drops off the world's foot, by their two sides: what falls there lies where nobody comes */
  const drops: Array<[number, number]> = [];
  let x = 0, y: number = T.top, foot = 0;
  const beat = (name: string, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>) => { marks.beats.push({ name, x0: x, y }); beats.push({ name, x0: x, x1, ...b } as Beat); x = x1; };
  /** a dig and the hall it breaks: its flag on the sill, the hall, the rock over its way out and the road on */
  const dig = (name: string, kind: string, k: number) => {
    // (petals in the rock of the first hall too: what he digs pays from the first time on)
    const b = digHallLayout(s, kind, 1).beats[0], h: DugHall = { ...b.dug!, x0: x, y, falls: { ...b.dug!.falls!, ...(k === 0 ? { finds: 3 } : {}) } }, x0 = x, y0 = y, x1 = x0 + HALL_WIDE, r = h.falls!.door.r, out = topOf(h, r + 1), next = x1 + T.road[k];
    foot = Math.max(foot, topOf(h, h.rows.length));
    marks.halls.push({ x0, y: y0, out });
    beat(name, next, {
      floors: [rock(x1, x1 + T.over, y0, topOf(h, r) - y0), rock(x1, next, out), lintel(x1 + T.fallen.out[k], out)],
      // (a flag before it on its sill, and one where it ends, under its way out: a lost life never costs a hall; ENG-W6A in the lead's name, 12-24. After the first the next sill's own does it, 210 px on)
      flags: [{ x: x0 - 90, floor: y0 }, ...(k ? [{ x: x1 + T.flag, floor: out }] : [])], dug: h, pictures: b.pictures!.map((q) => ({ ...q, x: x0 + BAY.w / 2, floor: y0, ...(k === 1 ? { hears: NO_CATS } : {}) })),
      ...(k === 0 ? { says: SAYS_76.map(([on, text]) => ({ x: x0, text, on, story: 'Pokey' as const, ...(on === DUG_MOMENTS.fell ? { after: 3, beforeX: x1 } : {}) })) } : k === 1 ? { says: [{ x: x0 - 200, beforeX: x0 + BAY.w, band: [y0 - 160, y0 + 60] as const, text: NO_CATS, story: 'Pokey' as const, unless: pictureOpens(1) }] } : {}),
    } as Omit<Beat, 'name' | 'x0' | 'x1'>);
    y = out;
  };

  beat('1 the empty hall', T.hall, { floors: [rock(0, T.hall, y), lintel(T.fallen.first, y)] });
  dig('2 the first dig, hall 1, down', 'dig-short', 0);
  dig('3 the second dig, hall 2, through', 'dig-second', 1);

  { const R = T.rest, k0 = x + R.a, k1 = k0 + R.stones.length * CEIL.w, t = k1 + R.sill, b = t + R.n * R.tile, e = b + R.down.length * CEIL.w, end = e + R.b, up = y - R.up;
    beat('4 the first cracked floors, in the light', end, {
      floors: [rock(x, end, y), { ...rock(k1, t, up, R.up), stone: 'post' }],
      beams: [{ x0: k0 - 26, x1: k0, y: y - 760, thick: 760 - R.room, stone: 'court' as const }, { x0: e, x1: e + 26, y: y - 760, thick: 760 - R.room, stone: 'court' as const }],
      // (the building its two walls belong to stands on columns behind the road; one more carries the row he rides down on)
      // (and behind the post that stops him a wall goes on, so that no road is seen past it: READ-1 took it for background)
      houses: [{ x0: x - T.road[1] + T.over, x1: k0 - 26, y0: y - 760, y1: y - R.room, legs: [k0 - 13], foot: y }, { x0: t - 20, x1: b + 30, y0: up + 14, y1: y, legs: [], foot: y }, { x0: b + 14, x1: b + 14, y0: up + CEIL.thick, y1: up + CEIL.thick, legs: [b + 14], foot: y }, { x0: e + 26, x1: end + T.once.a - 26, y0: y - 760, y1: y - R.room, legs: [e + 13, (e + end + T.once.a) / 2, end + T.once.a - 13], foot: y }],
      ceilings: [{ x: k0, y: up, stones: R.stones }, { x: b, y: up, stones: R.down }],
      cracks: Array.from({ length: R.n }, (_, k) => ({ x0: t + k * R.tile + 2, x1: t + (k + 1) * R.tile - 2, y: up, lands: y })),
      petals: Array.from({ length: R.n }, (_, k) => ({ x: t + (k + 0.5) * R.tile, floor: up, n: 1 })),
      says: [{ x: k1 - DEAD_END.near, beforeX: k1, band: [y - 100, y + 60], text: DEAD_END.text, story: 'Pokey', after: DEAD_END.after, unless: CEILING_MOMENTS.cracks, look: [k0 + (R.stones.indexOf('c') + 0.5) * CEIL.w, up] }],
    });
    marks.rest = { k0, k1, e }; }

  { const O = T.once, door = x + O.a, a = door + O.quiet, room = O.room[s], c = a + O.gap + O.n * (O.tile + O.gap), k0 = c + O.land, k1 = k0 + O.stones[0].length * CEIL.w, end = k1 + O.b + O.after; drops.push([a, c]);
    beat('5 everything at once', end, {
      flags: [{ x: x + 60, floor: y }],
      // (seen whole over the drop: upright he fell out of a picture that showed neither the next tile nor the far bank; the lead, 12-23)
      whole: { x0: a - 24, x1: c + 20, y0: y - room, y1: y + 150 },
      floors: [rock(x, a, y), rock(c, end, y), rock(k1, k1 + O.b, y - 2 * O.up, 2 * O.up)],
      beams: [{ x0: door - 26, x1: door, y: y - 760, thick: 760 - room, stone: 'court' as const }, { x0: door, x1: k0 - 26, y: y - room - 24, thick: 24, stone: 'court' as const }, { x0: k0 - 26, x1: k0, y: y - 760, thick: 760 - room, stone: 'court' as const }],
      houses: [{ x0: door, x1: k0 - 26, y0: y - 760, y1: y - room, legs: [a - 24, c + 24, k0 - 13], foot: y }],
      cracks: Array.from({ length: O.n }, (_, k) => ({ x0: a + O.gap + k * (O.tile + O.gap), x1: a + (k + 1) * (O.gap + O.tile), y, lands: NaN })),
      petals: Array.from({ length: O.n }, (_, k) => ({ x: a + O.gap + k * (O.tile + O.gap) + O.tile / 2, floor: y, n: 1 })),
      ceilings: O.stones.map((stones, k) => ({ x: k0, y: y - (k + 1) * O.up, stones, petals: [stones.indexOf('c')] })),
    });
    marks.once = { door, a, c, k0, k1 }; }

  dig('6 the deep dig, hall 3, save, then up', 'dig-deep', 2);

  { const H = T.friend, a = x + H.a, h0 = a + H.step, b = h0 + H.w, F = y + H.deep, r0 = a - H.lip, r1 = b + H.lip, last = b + H.b + PALM_ROW.bank - 200 + PALM[s].finger;
    beat('7 the hand lies open', b + H.b, {
      floors: [rock(x, a, y), { ...rock(a, h0, F), stone: 'court' }, { ...rock(h0, b, F + OPEN_HAND), stone: 'court' }, rock(b, b + H.b, y)], whole: { x0: a - 115, x1: b + 70, y0: y - 150, y1: F + 90 },
      beams: [{ x0: r0, x1: r0 + 26, y: y - 760, thick: 760 - H.room, stone: 'court' as const }, { x0: r0 + 26, x1: r1 - 26, y: y - H.room - 24, thick: 24, stone: 'court' as const }, { x0: r1 - 26, x1: r1, y: y - 760, thick: 760 - H.room, stone: 'court' as const }],
      houses: [{ x0: r0 + 26, x1: r1 - 26, y0: y - 760, y1: y - H.room, legs: [r0 + 13, r1 - 13], foot: y }, { x0: r1, x1: last - PALM_ROW.wall, y0: y - 760, y1: y - H.room, legs: [r1 + 165, r1 + 330], foot: y }],
      petals: [{ x: (h0 + b) / 2, floor: F, n: 1 }], faces: [{ x: (h0 + b) / 2, floor: F, w: H.w - 4, hand: true, rise: H.deep, speed: H.speed }],
    });
    marks.friend = { a, h: h0, b, F }; }

  // THE LAST FLOOR. The world's foot is hall 3's, so its hole is deeper than the toy's: the palm starts that much sooner under it and is there at the same moment
  const P = PALM_ROW, d = PALM[s], F = y + P.sill, height = foot + 40, a = x + P.bank - 200, b = a + d.finger, w = d.tiles * d.tile, end = b + w, base = height + d.deep, up = F - P.up;
  marks.palm = { a, b, end, F };
  beat('8 the last floor', end + P.out + P.beyond, {
    floors: [rock(x, a, y), { ...rock(b - P.wall, b, up - 260, P.up + 260 - P.head), stone: 'court', roof: true /* (from the finger he jumped up into its foot) */ }, rock(end, end + P.out + P.beyond, up), rock(a, end, base, 100)],
    flags: [{ x: a - 200, floor: y }], whole: palmRoom(a, end, F),
    // (the hanging wall's own column, behind the finger, down into the pit)
    houses: [{ x0: b - 11, x1: b - 11, y0: F - P.head, y1: F - P.head, legs: [b - 11], foot: F + 1100, deep: true }, /* (and the word's slab stands on two) */ { x0: end + P.out / 2 - 34, x1: end + P.out / 2 + 34, y0: up - 124, y1: up - 124, legs: [end + P.out / 2 - 34, end + P.out / 2 + 34], foot: up }],
    petals: [1, 2, 3].map((k) => ({ x: (b + end) / 2, floor: F - 130 - 130 * k, n: 1 })),
    faces: [{ x: a + d.finger / 2, floor: F, w: d.finger, bends: d.bends, hand: true, rise: base - F + P.up, speed: d.speed, ...palmSoon(s), shines: { from: height, to: F, out: height + 120 }, answer: { x: b + w / 2, floor: base, w: w - 4 }, groove: [{ x: a + d.finger / 2, y: F + 20 }, { x: a + d.finger / 2, y: base }] }],
    cracks: Array.from({ length: d.tiles }, (_, k) => ({ x0: b + k * d.tile + 1, x1: b + (k + 1) * d.tile - 1, y: F, lands: base })),
    // (the great voice's word for this level: it lights as the palm has him up in the light; ENG-W6HERD's, litWord.ts. So low, or the bar at the top lies over it, sideways)
    words: [{ word: 'IS', x: end + P.out / 2, y: up - 150, on: faceTop(1) }],
  });
  for (const [x0, x1] of drops) {
    const q = beats.find((e) => x0 >= e.x0 && x1 <= e.x1)!;
    q.floors!.push(rock(x0, x1, base, 100));
    for (const c of q.cracks!) if (Number.isNaN(c.lands)) c.lands = base;
  }
  marks.width = x;
  MARKS_76[s] = marks;
  return { width: x, height, spawn: { x: T.spawn, floor: T.top }, exit: { x: x - P.beyond, floor: up }, fall: 'heart', beats };
}
