/**
 * 7-3 "The Hollow Crowns" (World 7; DIRECT-61; the lead's yes of 12-23, 6:09 PM: reference/qa-reports/DIRECT-61/7-3/PAGE.md, on DIRECT-54's road, DIRECT-73/ONE-ROAD.md).
 * One idea: HE CLIMBS A STAIR HE MADE HIMSELF. In a carving he brings five small ones home, each to the chair he chooses; outside, the first one he sat down is the first step.
 *
 *   1 THE CHAIR ON ITS BACK   he pushes; nothing; he steps aside, and it gets up where he stood
 *   2 THE FIRST CARVING       across the court between the giants' feet, five times
 *   3 HIS STAIR               five chairs, 480 up. They come out in his order, and stay
 *   4 THE TERRACE             a dry dip, and the toucan's chair in it: it feels him land, opens one eye, and goes. Nothing can happen to him. Then a flag, and the look along the next beat
 *   5 THE CHANNEL             the one place that costs a heart: frog, elephant, monkey, and down his own five, last one in, first one down. No ground, water under all of it
 *   6 THE BANK                a bench, a flag, nothing asked
 *   7 THE SECOND CARVING      feet, then slabs and turtles: the five he has just met sitting alone out here
 *   8 THE TEN                 who did I sit down next?
 *   9 THE ELEVENTH            nobody sits there, and it does not go. The door
 *
 * Painted 12-24 (ENG-W6MUD, ART-W6; its hour SCOUT-W6's). Easy: the same asks, the channel's gaps narrower, the gentler carvings, and a miss costs the way back only.
 */
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { overDoor } from '../litWord.ts';
import { CHAIR, CHAIR_MOMENTS, ledgeUp, rowsUp } from '../chairWall.ts';

/** its number till it takes its place in the registry (REL-52's rule: a whole level is 7-5N) */
export const CROWNS_TOY = '7-53';
/** the lead's words (reference/design/v2/w7-words.md), one place each */
export const WORDS_73 = { name: 'The Hollow Crowns', goal: 'Give everybody back their chair.', court: "That's this court. That's me.", first: 'First one in, first one up.', next: 'Who did I sit down next?' } as const;

/** (300 px of sky over the last ledge: held upright, the last word hung behind the goal sign, for the view stops at the world's top)
 *  the court's floor; the terrace, a flight over it; the wall's width */
const F = 1700, BED = F + 300, T0 = F - ledgeUp(1), W = CHAIR.cols * CHAIR.col;
/** the ten, in the order he carries them */
const FROG = 5, ELEPHANT = 6, TOUCAN = 7, MONKEY = 8, PIG = 9;
/** THE CHANNEL's hops (px, middle to middle): the terrace's end to the frog, on to the elephant, on to the monkey; and how far left of the wall the monkey sits, its seat 60 over the top chair: so the
 *  hop on to his own five is 100 px in one run and 300 in the next, by the chair HE gave the last one (ENG-W6LIGHTS flew it: every one lands). If it costs too little or too much, these move:
 *  never the breath */
export const CHANNEL = { normal: { hops: [200, 150, 260], wall: 75 }, easy: { hops: [140, 175, 180], wall: 65 } } as const;
/** the dry dip before it: too wide to jump, its far side too high to climb, and the toucan's chair before that side, low enough to get on from the floor: it stands where he HAS to land (READ-1 ran under
 *  it, and learned nothing). A step on the near side leads back up. (px: how wide, how deep; the step; the seat under the terrace, and how far before the far side) */
const DIP = { w: 410, deep: 240, step: 90, seat: 110, before: 62 } as const;
/** HIS OWN CHAIR is the plug of a shaft (px from the last wall's side, and over the court): nobody can miss it, or fly past it from the tenth. It holds him a breath, all ten look at him, and it goes down
 *  with him to a room with the door. `rim` the shaft's left wall, level with the seat; `mass` where the solid begins on its right, and how high; the room's floor and its ceiling */
const SHAFT = { at: 390, seat: 1011, rim: 284, mass: 432, top: 1250, floor: 700, ceiling: 1000, end: 1000 } as const;
/** THE GATE: the thick wall of the second court, right behind his five, its way in at the foot. Without it one double jump from the monkey carried him over the whole of his stair (READ-1, both ways up): no
 *  spacing cures that, from that height he comes further than any bank he could reach off his lowest chair. How high it stands, how high its way in is, how thick it is (px) */
const GATE = { top: 760, way: 230, w: 100 } as const;
const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
const petals = (...at: Array<readonly [number, number]>) => at.map(([x, y]) => ({ x, floor: y, n: 1 }));

function lay73(s: Setting, seed = 1) {
  const easy = s === 'easy', C = CHANNEL[s], up = 1060, dip = 1540, edge = dip + DIP.w + 210;
  const low = F - rowsUp(CHAIR.cols - 1) * CHAIR.row - 60, frog = { x: edge + C.hops[0], y: low, animal: FROG }, elephant = { x: frog.x + C.hops[1], y: low - 20, animal: ELEPHANT }, monkey = { x: elephant.x + C.hops[2], y: low, animal: MONKEY };
  const down = monkey.x + C.wall, bank = down + W + 17, second = down + W + 297, ten = second + 160, end = ten + SHAFT.end, room = F - SHAFT.floor, eleventh = { x: ten + SHAFT.at, y: F - SHAFT.seat };
  const layout: DirectLayout = {
    width: end, height: F + 400, spawn: { x: 200, floor: F }, exit: { x: ten + 860, floor: room }, lean: true, dotAway: true, fall: 'heart',
    beats: [
      {
        name: '1 the chair on its back', x0: 0, x1: up,
        floors: [slab(0, up + W + 20, F)],
        fallenChairs: [{ x: 480, floor: F, animal: PIG }], flags: [{ x: 700, floor: F }],
        pictures: [{ id: 'first', x: 900, floor: F, kind: easy ? 'cross-easy' : 'cross', seed, keeps: true }],
        says: [{ x: 700, text: WORDS_73.court, story: 'Pokey' }],
      },
      {
        name: '3 his stair', x0: up, x1: edge,
        // (the terrace is the court's old wall: solid to the ground, so nobody walks past his own stair under it)
        floors: [slab(up + W + 20, dip, T0), slab(dip, dip + DIP.w, T0 + DIP.deep), slab(dip, dip + DIP.step, T0 + DIP.deep / 2), { ...slab(dip + DIP.w, edge, T0), stone: 'terrace' as const /* (ENG-W6MUD) */ }, slab(up + W - 66, up + W + 20, T0, 40)],
        chairWalls: [{ x: up, floor: F, from: ['first'], mode: 'stays', shows: true }], flags: [{ x: edge - 110, floor: T0 }],
        loneChairs: [{ x: dip + DIP.w - DIP.before, y: T0 + DIP.seat, animal: TOUCAN }],
        // (HE SEES THE WHOLE ROW before he leaves the ground (the lead): upright the picture holds only the first chair, so it goes along to his five once, and comes home)
        lookAlong: [{ at: edge - 110, floor: T0, path: [[elephant.x, T0 + 20], [down + 40, T0 + 140]], speed: 760 }],
        says: [{ x: up + W + 30, text: WORDS_73.first, story: 'Pokey', band: [T0 - 200, T0 + 20] }],
      },
      {
        name: '5 the channel', x0: edge, x1: bank,
        // (the bed is the one floor under it all: chairs and wall stand in the water, ENG-W6LIGHTS' chairWall.ts. Whoever misses is back at the flag, a heart poorer)
        // (its soil stood out past the water's end under the bank's ragged side, a pale strip: SCOUT-W6, 12-24)
        floors: [{ ...slab(edge, bank, BED), stone: 'sunk' as const }], water: [{ kind: 'gray', x0: edge, x1: bank, y: F + 40, bed: BED, look: 'channel', drains: [(edge + frog.x) / 2, (elephant.x + monkey.x) / 2] /* (ENG-W6MUD: in its far wall, between the chairs) */ }],
        loneChairs: [frog, elephant, monkey],
        chairWalls: [{ x: down, floor: F, from: ['first'], mode: 'goes', way: 'down', petals: true, shakes: 3 /* (over the first, the middle and the last: with the ten's three never more than six on a screen, petals.ts PER_SCREEN) */ }],
      },
      {
        name: '6 the bank', x0: bank, x1: ten,
        // (the flag stands clear between the gate and the second carving, out of its reach: the painted cloth went behind the arch's pier, 12-24)
        floors: [slab(bank, ten + W + 20, F), { ...slab(bank - 6, bank - 6 + GATE.w, F - GATE.top, GATE.top - GATE.way), stone: 'gate' }], flags: [{ x: bank + 106, floor: F }],
        pictures: [{ id: 'second', x: second, floor: F, kind: easy ? 'cross-water-easy' : 'cross-water', seed, keeps: true }],
      },
      {
        name: '8 the ten', x0: ten, x1: end, lessonsWait: true, /* (ten friends look at him, and then his own chair: nobody says "Reach the shrine" over that; the lead's play, 12-24) */
        // (solid under the sill past the ten: walking right under them led to an empty end)
        floors: [
          slab(ten, ten + W + 20, T0, 24), slab(ten + W + 20, ten + SHAFT.mass, T0), { ...slab(ten + SHAFT.rim, ten + SHAFT.at - CHAIR.w / 2, eleventh.y, SHAFT.seat - ledgeUp(1)), stone: 'shaft' },
          slab(ten + SHAFT.mass, end, room), { ...slab(ten + SHAFT.mass, end, F - SHAFT.top, SHAFT.top - SHAFT.ceiling), stone: 'mass' },
        ],
        chairWalls: [{ x: ten, floor: F, from: ['first', 'second'], mode: 'asks', shows: true, shakes: 3, beyond: eleventh }], loneChairs: [{ ...eleventh, animal: null, down: SHAFT.seat - SHAFT.floor }],
        petals: petals([ten + 500, room], [ten + 560, room]),
        // (THE SNAIL: "Ten chairs, and not one is for him." On the sill between the two fives, at the foot of the shaft's wall: the way on goes straight up past him, nothing moves over him, and a fall ends there unhurt)
        finds: [{ x: ten + W + 14, floor: T0, id: 'w7_snail' }],
        // (the great voice's third word, on the lintel of the last door)
        words: [overDoor('STEP.', ten + 860, room)],
        // (three columns behind him carry the roof over his last door, and two of them this slab: nothing of stone hangs in the air; none at the roof's left end, where he comes down on his own chair. ENG-W6MUD, DIRECT-61; oldHouse.ts)
        houses: [{ x0: ten + 534, x1: ten + 955, y0: room - 300, y1: room - 300, legs: [ten + 534, ten + 634, ten + 955], foot: room }],
        // (only for one who can't find it: three wrong ones)
        says: [{ x: ten - 40, text: WORDS_73.next, story: 'Pokey', on: CHAIR_MOMENTS.wrong3 }],
      },
    ],
  };
  return { layout, marks: { court: F, terrace: T0, up, dip: [dip, dip + DIP.w] as const, edge, frog, elephant, monkey, down, bank, second, ten, eleventh, room } };
}
export const layout73 = (s: Setting, seed = 1): DirectLayout => lay73(s, seed).layout;
export const MARKS_73 = { normal: lay73('normal').marks, easy: lay73('easy').marks } as const;
export const LEVEL_73: DirectLevel = { id: '7-3', layouts: [{ normal: layout73('normal'), easy: layout73('easy') }] };
