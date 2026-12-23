/**
 * 7-3 "The Hollow Crowns" (World 7; DIRECT-61; the lead's yes of 12-23, 6:09 PM: reference/qa-reports/DIRECT-61/7-3/PAGE.md, on DIRECT-54's road, DIRECT-73/ONE-ROAD.md).
 * One idea: HE CLIMBS A STAIR HE MADE HIMSELF. In a carving he brings five small ones home, each to the chair he chooses; outside, the first one he sat down is the first step.
 *
 *   1 THE CHAIR ON ITS BACK   he pushes; nothing; he steps aside, and it gets up where he stood
 *   2 THE FIRST CARVING       across the court between the giants' feet, five times
 *   3 HIS STAIR               five chairs, 480 up. They come out in his order, and stay
 *   4 THE TERRACE             short: a flag, and from its end he sees all of the next beat
 *   5 THE CHANNEL             the one place that costs a heart: chair, chair, and down his own five, last one in, first one down. No ground, water under all of it
 *   6 THE BANK                a bench, a flag, nothing asked
 *   7 THE SECOND CARVING      feet, then slabs and turtles: the five he has just met sitting alone out here
 *   8 THE TEN                 who did I sit down next?
 *   9 THE ELEVENTH            nobody sits there, and it does not go. The door
 *
 * Gray. Easy: the same asks, the channel's gaps narrower, the gentler carvings, and a miss costs the way back only.
 */
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import { CHAIR, ledgeUp, rowsUp } from '../chairWall.ts';

/** its number till it takes its place in the registry (REL-52's rule: a whole level is 7-5N) */
export const CROWNS_TOY = '7-53';
/** the lead's words (reference/design/v2/w7-words.md), one place each */
export const WORDS_73 = { name: 'The Hollow Crowns', goal: 'Give everybody back their chair.', court: "That's this court. That's me.", first: 'First one in, first one up.', next: 'Who did I sit down next?' } as const;

/** the court's floor; the terrace, a flight over it; the wall's width */
const F = 1400, T0 = F - ledgeUp(1), W = CHAIR.cols * CHAIR.col;
/** the ten, in the order he carries them */
const FROG = 5, ELEPHANT = 6, PIG = 9;
/** THE CHANNEL's hops (px): the terrace's end to the middle of the first chair, that to the second's, and how far left of the wall the second stands. Its seat is 60 over the top chair, so the
 *  hop on to his own five is 100 px in one run and 300 in the next, by the chair HE gave the last one (ENG-W6LIGHTS flew it: every one lands). If it costs too little or too much, these move:
 *  never the breath */
export const CHANNEL = { normal: { first: 180, second: 230, wall: 75 }, easy: { first: 150, second: 200, wall: 65 } } as const;
const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
const petals = (...at: Array<readonly [number, number]>) => at.map(([x, y]) => ({ x, floor: y, n: 1 }));

function lay73(s: Setting, seed = 1) {
  const easy = s === 'easy', C = CHANNEL[s], up = 1060, edge = 1600;
  const frog = { x: edge + C.first, y: T0, animal: FROG }, elephant = { x: frog.x + C.second, y: F - rowsUp(CHAIR.cols - 1) * CHAIR.row - 60, animal: ELEPHANT };
  const down = elephant.x + C.wall, bank = down + W + 17, second = bank + 210, ten = second + 160, end = ten + 980, top = F - 1051, eleventh = { x: ten + 390, y: F - 1011 };
  const layout: DirectLayout = {
    width: end, height: 1800, spawn: { x: 200, floor: F }, exit: { x: ten + 740, floor: top }, gray: true, dotAway: true, fall: 'heart',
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
        floors: [slab(up + W + 20, edge, T0), slab(up + W - 66, up + W + 20, T0, 40)],
        chairWalls: [{ x: up, floor: F, from: ['first'], mode: 'stays', shows: true }], flags: [{ x: edge - 110, floor: T0 }],
        // (HE SEES THE WHOLE ROW before he leaves the ground (the lead): upright the picture holds only the first chair, so it goes along to his five once, and comes home)
        lookAlong: [{ at: edge - 110, floor: T0, path: [[elephant.x, T0 + 20], [down + W / 2, T0 + 160]] }],
        says: [{ x: up + W + 30, text: WORDS_73.first, story: 'Pokey', band: [T0 - 200, T0 + 20] }],
      },
      {
        name: '5 the channel', x0: edge, x1: bank,
        // INTERIM, till ENG-W6LIGHTS' wall may begin from a lone chair and stand in water: a stub of ledge in the elephant's place, and dry ground under it
        floors: [slab(edge, bank, F), slab(elephant.x - 60, down - 17, T0, 24)],
        loneChairs: [frog],
        chairWalls: [{ x: down, floor: F, from: ['first'], mode: 'goes', way: 'down', petals: true }],
      },
      {
        name: '6 the bank', x0: bank, x1: ten,
        floors: [slab(bank, ten + 560, F)], flags: [{ x: bank + 60, floor: F }],
        pictures: [{ id: 'second', x: second, floor: F, kind: easy ? 'cross-water-easy' : 'cross-water', seed, keeps: true }],
      },
      {
        name: '8 the ten', x0: ten, x1: end,
        floors: [slab(ten, ten + 560, T0, 24), slab(ten + 560, end, top)],
        chairWalls: [{ x: ten, floor: F, from: ['first', 'second'], mode: 'asks', shows: true, beyond: eleventh }], loneChairs: [{ ...eleventh, animal: null }],
        petals: petals([ten + 620, top], [ten + 660, top]),
      },
    ],
  };
  return { layout, marks: { up, edge, frog, elephant, down, bank, second, ten, eleventh, top } };
}
export const layout73 = (s: Setting, seed = 1): DirectLayout => lay73(s, seed).layout;
export const MARKS_73 = { normal: lay73('normal').marks, easy: lay73('easy').marks } as const;
export const LEVEL_73: DirectLevel = { id: '7-3', layouts: [{ normal: layout73('normal'), easy: layout73('easy') }] };
