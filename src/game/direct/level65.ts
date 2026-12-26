/**
 * 6-5 "The Spear" (World 6; reference/design/v2/w6-plan.md, the lead's brief direct-65.txt, his GO of 12-23 11:49 AM; the row and its measuring:
 * reference/qa-reports/DIRECT-65/PLAN-A.md). One joke, told well: TWO IN ONE BASKET, and her giggle is the warning. Each stretch asks one new thing:
 *
 *   1 FOLLOW DOT       five roots over gray; she lands, he jumps to her, she flies on
 *   3 BE STILL         the dock: into a basket, both; the sleepy otter's look catches nobody (whoever runs it learns it in 4)
 *   4 BY TURNS         the otters look by turns; the basket bumps down onto the rafts
 *   5 OUT, OVER, IN    three gaps, each to another height
 *   6 BACK AND UP      another basket goes by, a glow in it, and nobody says a word; then his basket meets a wall no double jump clears: out, back onto the crate over his shoulder, up and in again
 *   7 ONLY TASTING     four rafts, the spear AHEAD: each bite draws the line, and him, toward it; up onto a hung board and over it
 *   7c ONE BREATH      two otters, turn about, over two little roots: 2.2 s between their looks, and one hop is what fits in it
 *   8 THE CRUX         seven rafts, and the spear AHEAD, the line drawn to it; up over a hung board and over its head; then 2.2 s looks, a gap, the lid breaks, up the roots
 *   9 SHE STAYS        her hops get shorter; on the last root she does not fly on. Nothing else is there, and nobody says why
 *
 * Between them the four hops, each with a second road over it: boughs on stilts, higher and wider apart, the better petals on them.
 * One sea level (SEA); every height is px OVER THE WATER. Easy: the same row, gaps EASY px narrower at each side and roots as much wider, a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { StiltDecor } from '../w6StiltArt.ts';
import { BASKET_IN, BASKET_LOOKED } from '../basketRow.ts';
import { NEAR } from '../dotPlace.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_65 = { joke: 'say.6-5.joke', still: 'say.6-5.still', lunch: 'say.6-5.lunch', hop: 'say.6-5.hop', off: 'say.6-5.off', look: 'say.6-5.look' } as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-5: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_65 = Object.fromEntries(Object.entries(LINE_IDS_65).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_65, string>;

/** the world ends a little under the water's bed and the view never looks past it, so the gray has a quarter of an upright picture, not nearly half (the lead, 12-23; 6-2 does the same) */
export const SEA = 1600, BED = SEA + 200, HEIGHT = SEA + 255;
/** Easy's share: a gap this much narrower at each side (px) */
export const EASY = 12;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;
type Root = readonly [x0: number, x1: number, up: number];
type Pic = StiltDecor;
const up = (u: number): number => SEA - u;
const at = (x: number, u: number) => ({ x: Math.round(x), floor: up(u) });
const petal = (x: number, u: number, over = PETAL) => ({ x: Math.round(x), floor: Math.round(up(u) - (over - PETAL)), n: 1 });
/** petals over a hop from height a to height b, x0 to x1: up, over, down */
const arc = (x0: number, x1: number, a: number, b: number) => (x1 - x0 < 106 ? [petal((x0 + x1) / 2, Math.max(a, b), 96)] : [petal(x0 + (x1 - x0) * 0.2, Math.max(a, b), 78), petal(x0 + (x1 - x0) * 0.62, Math.max(a, b), 104)]);
/** petals he walks through in his basket, a little wave of them */
const trail = (x: number, u: number, n: number, apart = 90) => Array.from({ length: n }, (_, i) => petal(x + i * apart, u, PETAL + (i % 2) * 20));

/** in 5 and 6 they look sooner again: seconds between two looks (Normal; everywhere else the piece's own 2.8) */
export const FREE = 2.4;
/** and once, late, hardly at all: the least a row may give */
export const SHORT = 2.2;
/** the queue: its rafts' tops over the water, and the wall he cannot jump: over the floor before it */
export const RAFT_UP = 28;
/** beat 9: from each of her places to the next, shorter every time */
export interface Marks65 { roots: Root[]; wall: { x: number; floor: number; /** (not `crate`: the art tool takes a variable of a picture's name for the picture, artuse.mjs) */ crateAt: Root; top: number }; crux: { flag: number; x0: number; x1: number; breaks: number; end: number }; last: Array<{ x: number; floor: number }>; lunch: Array<[number, number]>; hops: Array<{ x0: number; x1: number }>; exit: number }

function lay65(s: Setting): { layout: DirectLayout; marks: Marks65 } {
  const easy = s === 'easy', e = easy ? EASY : 0, beats: Beat[] = [];
  /** ground with water at its left (`l`) or right end (`r`): Easy reaches further out over it */
  const ground = (x0: number, x1: number, u: number, l = false, r = false): Floor => ({ x0: x0 - (l ? e : 0), x1: x1 + (r ? e : 0), y: up(u), style: 'moss_stone' });
  const isle = (x0: number, x1: number, u: number) => ground(x0, x1, u, true, true);
  const bough = (x0: number, x1: number, u: number): Floor => ({ ...isle(x0, x1, u), thin: 24 });
  /** a little one on two posts: earth under 200 px wide would end in a string under the water */
  const pier = bough;
  const gray = (x0: number, x1: number, roots: readonly Root[] = []) => ({ kind: 'gray' as const, x0: x0 + e, x1: x1 - e, y: SEA, bed: BED, ...(roots.length ? { roots: roots.map(([a, b, u]) => ({ x0: a - e, x1: b + e, up: u })) } : {}) });
  const beat = (name: string, x0: number, x1: number, r: Partial<Beat>) => {
    const hearts = [...(r.hearts ?? []), ...(easy ? (r.flags ?? []).map((q) => ({ x: q.x + (name.startsWith('9 she') ? -58 : 58), floor: q.floor })) : [])];
    beats.push({ name, x0, x1, ...r, ...(hearts.length ? { hearts } : {}) });
  };

  // 1 FOLLOW DOT
  const r1: Root[] = [[666, 816, 20], [900, 1030, 44], [1134, 1254, 26], [1346, 1466, 60], [1592, 1742, 30]];
  beat('1 follow dot', 0, 1990, {
    floors: [ground(0, 600, 60, false, true), ground(1832, 2050, 70, true)], flags: [at(300, 60), at(1960, 70)], water: [gray(600, 1832, r1)],
    dot: [{ x0: 460, x1: 1990, first: [at(570, 60), ...r1.map(([a, b, u]) => at((a + b) / 2, u)), at(1890, 70)] }],
    petals: [...arc(600, 666, 60, 20), ...r1.slice(1).flatMap(([a, , u], i) => arc(r1[i][1], a, r1[i][2], u)), ...arc(1742, 1832, 30, 70)],
  });
  // HIDE 1, GET IN: the dock, and the sleepy one. One look, his, and it catches nobody
  beat('2 get in', 1990, 3040, {
    floors: [ground(2050, 2680, 110), ground(2680, 3040, 50, false, true)],
    // (the sleepy one well past where he is at the first look: his own basket must not hide him from an upright phone)
    lunch: [{ x0: 2410, x1: 2780, floor: up(110), at: [2330], otters: [{ x: 2610, sleepy: true }] }],
    says: [
      { x: 2210, text: LINES_65.still, teach: true, warn: true, does: 'still', on: BASKET_IN, passX: 4900 },
      { x: 2210, text: LINES_65.lunch, story: 'Pokey', on: BASKET_LOOKED, passX: 3040 },
    ],
    petals: [petal(2190, 110), ...trail(2430, 110, 2), ...trail(2760, 50, 2)],
  });
  /** a run of leaps from `x`: what stands in the gray (`r` roots, `p` on posts), the spears, the second road over it. Its far bank begins at `to` */
  const hops: Array<{ x0: number; x1: number }> = [];
  const leaps = (name: string, x: number, to: number, r: Root[], p: Root[], over: Root[], spears: number[], more: Partial<Beat> = {}, high?: number) => { hops.push({ x0: x, x1: to }); beat(name, x, to, {
    water: [gray(x, to, r.map(([a, b, u]) => [x + a, x + b, u]))], floors: [...p, ...over].map(([a, b, u]) => bough(x + a, x + b, u)),
    ...(spears.length ? { rings: [{ at: spears.length > 1 ? spears.map((q) => x + q) : x + spears[0], up: 'spear' as const, ...(spears.length > 1 ? { turn: 1.2 } : {}), ...(high ? { high } : {}) }] } : {}),
    petals: over.map(([a, b, u]) => petal(x + (a + b) / 2, u)), ...more,
  }); };
  let x = 3040;
  leaps('2b over', x, x + 860, [[110, 230, 40], [360, 480, 64], [610, 730, 68]], [], [[40, 140, 152], [290, 390, 218], [540, 640, 234]], [295],
    // (the wooden rattle, in plain sight up on the second road)
    { finds: [{ ...at(x + 590, 234), id: 'w6_keepsake', plain: true }], petals: [petal(x + 90, 152), petal(x + 340, 218)] });
  // HIDE 2, THE STEP DOWN: the look finds him half down the stair
  x += 860;
  beat('3 the step down', x, x + 980, { water: [gray(x + 870, x + 980)],
    floors: [ground(x, x + 450, 120, true), ground(x + 450, x + 560, 92), ground(x + 560, x + 680, 64), ground(x + 680, x + 870, 34, false, true)], flags: [at(x + 70, 120)],
    lunch: [{ x0: x + 400, x1: x + 750, floor: up(120), at: [x + 345], otters: [{ x: x + 702, floor: up(34) }, { x: x + 420, floor: up(120) }] }],
    // (her joke here, on the long bank: over the roots her card hopped about with him and lay on him as he leaped)
    says: [{ x: x + 30, text: LINES_65.joke, story: 'Dot', passX: x + 960 }],
    petals: [petal(x + 230, 120), ...trail(x + 480, 92, 2, 130), ...arc(x + 870, x + 980, 34, 110)],
  });
  x += 980;
  // HIDE 3, OUT, OVER, IN: two gaps, an otter on a post in each, and he goes over his head. THE BRAVE WAY: from the first lip over the middle basket and out of the watch in one free time
  beat('4 out and over', x, x + 1340, {
    floors: [ground(x, x + 170, 110, true), ground(x + 170, x + 580, 90, false, true), isle(x + 664, x + 1000, 50), ground(x + 1126, x + 1486, 84, true, true)], flags: [at(x + 60, 110)],
    // (the first gap is 84 px: out of the basket he sets off from a stand, and with a light tap on the Jump button he comes down 98 px on. It was 120, and everybody who tapped fell there: READ-1, 12-23)
    water: [gray(x + 580, x + 664), gray(x + 1000, x + 1126)],
    lunch: [{ x0: x + (easy ? 420 : 440), x1: x + 1130, floor: up(80), ...(easy ? {} : { free: FREE }), at: [[x + 370, up(90)], [x + (easy ? 750 : 805), up(50)]], otters: [{ x: x + 722, floor: up(50) }, { x: x + (easy ? 615 : 640), floor: up(28), post: 62 }, { x: x + 1063, floor: up(28), post: 62 }] }],
    says: [{ x: x + 375, text: LINES_65.hop, teach: true, warn: true, does: 'over', passX: x + 1330 }],
    petals: [petal(x + 250, 90), petal(x + 480, 90), ...arc(x + 580, x + 700, 90, 50), ...arc(x + 1000, x + 1126, 50, 84), petal(x + 1250, 84)],
  });
  x += 1340;
  // HIDE 4, BEHIND THE LIGHT: no basket at all. His lamp stands on the pillars over the gray and lights one side of him at a time: behind his back it is dark
  const c4 = x + 412;
  beat('5 behind the light', x, c4 + 270, {
    floors: [bough(c4 - 212, c4 - 112, 84), bough(c4 - 60, c4 + 60, 84), bough(c4 + 112, c4 + 212, 84)], flags: [at(x + 30, 84)], water: [gray(x + 146, c4 + 270)],
    lunch: [{ x0: c4 - 290, x1: c4 + 266, floor: up(84), at: [], otters: [{ x: c4 }], sweep: { reach: 260, hold: 1.5, first: [-1], late: [0] } }],
    petals: [petal(c4 - 162, 84), petal(c4 + 162, 84)],
  });
  // HIDE 5, SOMEBODY ELSE'S BASKET: it comes along the other way, a glow in it, and stops as they stop. Then the wall: out, the crate over his shoulder, up, and nobody watches there
  x = c4 + 270;
  const crateAt: Root = [x + 565, x + 695, 168], WALL = 262, wall = x + 780, lip = wall + 440;
  beat('6 back and up', x, lip, {
    floors: [ground(x, x + 460, 100, true), ground(x + 460, wall, 50), ground(wall, lip, WALL), { ...bough(crateAt[0], crateAt[1], crateAt[2]), thin: 26, style: 'log' }], flags: [at(x + 70, 100)],
    lunch: [{ x0: x + 560, x1: wall + 30, floor: up(100), ...(easy ? {} : { free: FREE }), at: [[x + 400, up(100)], [wall + 130, up(WALL)]], otters: [{ x: wall + 40, floor: up(WALL) }, { x: x + 520, floor: up(50) }], passer: [x + 688, x + 230] }],
    petals: [petal(x + 215, 100), petal(x + 640, 168), petal(x + 728, 168, 122), petal(wall + 215, WALL)],
  });
  // HIDE 6, THE ROLL: he has worked his way up, and it throws him down again: over the lip with both of them in it, and to a stop under an otter's nose. The only thing to do is nothing
  const down = [226, 190, 152, 116, 84, 56], step = 108, stop = lip + down.length * step + 80;
  beat('7 the roll', lip, stop + 420, {
    floors: [...down.map((u, i) => ground(lip + i * step, lip + (i + 1) * step, u)), ground(lip + down.length * step, stop + 420, 30, false, true)], flags: [at(stop + 250, 30)],
    lunch: [{ x0: lip - 20, x1: stop + 60, floor: up(110), at: [[lip - 110, up(WALL)]], otters: [{ x: lip + 160, floor: up(190) }, { x: lip + 480, floor: up(84) }, { x: stop + 145, floor: up(30) }], roll: { from: lip, to: stop, otter: 2 }, blind: 'basket:rolled' }],
    says: [{ x: lip, text: LINES_65.look, story: 'Dot', on: 'basket:rolled', passX: stop + 900 }],
    petals: [petal(stop + 375, 30)],
  });
  x = stop + 420;
  // THE SECOND CROSSING: up through rings comes an otter, misses, and sits on the very stump he needs; and a spear past him
  // (whoever leaps over him instead, from the first root, comes down on the boards past him: they stand near and low. 3 bots of 360 fell there, three times running)
  leaps('7b sitter', x, x + 820, [[110, 230, 44], [352, 452, 62]], [[528, 668, 58]], [], [easy ? 748 : 742], { sits: [{ from: x + 291, stump: x + 402, every: 7, near: 560, stay: 2.4 }], petals: [petal(x + 170, 44), petal(x + 598, 58), petal(x + 742, 100, 90)] }, easy ? 150 : 185);
  // (RULED, the lead, 12-23, 5:36 PM: his 4.4 s in the basket here stays. He watches somebody hide his lunch; it is no idle wait. Every other stand on this level is under 4 s)
  // HIDE 7, INTO THE BASKET: one otter, close, alone. He looks long, comes over, lifts the lid, puts his fruit in, and looks round to see that nobody saw where he hid it
  x += 820;
  beat('8 into the basket', x, x + 880, {
    floors: [ground(x, x + 880, 100, true, true)], flags: [at(x + 70, 100)],
    lunch: [{ x0: x + 410, x1: x + 660, floor: up(100), at: [x + 330], otters: [{ x: x + 608 }], gift: 0 }],
    petals: [petal(x + 215, 100)],
  });
  x += 880;
  // HIDE 8, THE RAFT: it drifts while they sit. Still IS how he travels
  // (590 px of way: he sits 3.9 s at the most, both settings; the lead, 12-23, 5:22 PM)
  const dr = { x0: x + 370, x1: x + 370 + 590, floor: up(RAFT_UP) }, land = x + 1450;
  beat('9 the raft', x, land, {
    floors: [ground(x + 110, dr.x0, RAFT_UP, true), ground(dr.x1, land - 160, RAFT_UP), ground(land - 160, land, 66, false, true)], flags: [at(x + 170, RAFT_UP)], water: [gray(x, x + 110), { ...gray(dr.x0, dr.x1), x0: dr.x0, x1: dr.x1 }],
    lunch: [{ x0: dr.x0, x1: dr.x1 - 10, floor: dr.floor, at: [], otters: [{ x: dr.x0 + 200, post: 62 }, { x: dr.x0 + 428, post: 62 }], drift: dr }],
    petals: [petal(x + 300, RAFT_UP), petal(dr.x0 + 314, RAFT_UP, 128), petal(land - 250, RAFT_UP)],
  });
  x = land;
  // HIDE 9, ONE BREATH: a basket on the first little root and none on the four after it: over them all and gone, two thirds of a second to spare (the lead, 12-23, 3:30 PM: half a second; ENG-BOTS2 at 4:46: a child's own run over the little roots is slower, so a little shorter).
  // (Easy: the same road with all the time the piece gives it, 3.3 s and a longer warning)
  beat('10 one breath', x, x + 1790, {
    // (the flag right past the watch: from his basket he sees where he is safe, and no otter stands there)
    floors: [ground(x + 120, x + 420, 90, true, true), ground(x + 1350, x + 1790, 90, true, true)], flags: [at(x + 160, 90), at(x + 1425, 90)],
    water: [gray(x, x + 120), gray(x + 420, x + 1350, [[x + 530, x + 690, 48], [x + 790, x + 880, 68], [x + 975, x + 1068, 46], [x + 1164, x + 1254, 70]])],
    lunch: [{ x0: x + 520, x1: x + (easy ? 1290 : 1387), floor: up(60), at: [[x + 270, up(90)], [x + 566, up(48)]], otters: [{ x: x + 475, floor: up(28), post: 62 }, { x: x + 740, floor: up(28), post: 62 }, { x: x + 1116, floor: up(28), post: 62 }, { x: x + 1302, floor: up(28), post: 62 }], ...(easy ? {} : { free: SHORT, dash: true }) }],
    petals: [...arc(x + 420, x + 530, 90, 48), petal(x + 835, 68), petal(x + 1021, 46, 60), petal(x + 1209, 70)],
  });
  x += 1790;
  // HIDE 10, TWO LIGHTS CROSS: number 4 from both sides, on pillars of two heights; through as they part
  const c1 = x + 266, c2 = c1 + 350;
  beat('11 two lights', x, c2 + 276, {
    floors: [bough(c1 - 200, c1 - 112, 132), bough(c1 - 56, c1 + 56, 96), bough(c1 + 128, c1 + 222, 142), bough(c2 - 56, c2 + 56, 96), bough(c2 + 116, c2 + 204, 132)], water: [gray(x, c2 + 276)],
    lunch: [{ x0: c1 - 290, x1: c2 + 266, floor: up(96), at: [], otters: [{ x: c1 }, { x: c2 }], sweep: { reach: 260, hold: 1.5, first: [-1, 1], late: [0, 0.5] } }],
    petals: [petal(c1 - 156, 132), petal(c1 + 175, 142), petal(c2 + 160, 132)],
  });
  x = c2 + 276;
  // HIDE 11, THE LINE, the crux: the spear is AHEAD: each bite draws the line, and him, one raft on toward it. The way out is up: a board hung over the rafts, a basket on it;
  // out over the spear as it takes the front one, and down
  const B = x, q2 = { x0: B + 500, x1: B + 500 + 5 * 130, pitch: 130, floor: up(RAFT_UP), eats: 'far' as const }, E = q2.x1, flag = B + 240, board: Root = [E - (easy ? 515 : 460), E - 156, RAFT_UP + 154];
  beat('12 the line', B, E + 420, {
    floors: [{ x0: board[0], x1: board[1], y: up(board[2]), thin: 24, style: 'branch', hung: 'board' }, ground(B, B + 260, 90, true), ground(B + 260, B + 500, 60), ground(E, E + 260, 28, false, true)],
    flags: [at(flag, 90)], water: [{ ...gray(q2.x0, q2.x1), x0: q2.x0, x1: q2.x1 }, gray(E + 260, E + 380)],
    // (none under the board, his lantern would stand up through it: one is ON it)
    lunch: [{ x0: q2.x0 - (easy ? 60 : 10), x1: E + 240, floor: q2.floor, at: [[B + 390, up(60)], [board[0] + (easy ? 50 : 90), up(board[2])]], queue: q2,
      otters: [{ x: q2.x0 + 110, post: 62 }, { x: board[1] - 34, floor: up(board[2]) }, { x: E + 165 }] }],
    // (upright the picture goes along the line to its front once and back, before he sets off: the spear is there)
    lookAlong: [{ at: flag, floor: up(90), path: [[E - 130, up(110)]], speed: 760 }],
    petals: [petal(B + 90, 90), petal(B + 600, RAFT_UP), petal(board[0] + 170, board[2]), petal(board[0] + 260, board[2], 54), petal(E - 70, board[2], 40), ...arc(E + 260, E + 380, 28, 28)],
  });
  // HIDE 12, THE LID: one look before a gap; into the next one, and it breaks; and he runs for the roots, two of the leaps wide and high, the spear in the first two gaps
  // (Easy: the first gap is one a light tap clears from where he stood still, a step back from the lip: 20 plays of 20 fell there eight times and were lifted over, 12-23)
  const R = E + 1690, breaks = R - 90, lid = E + (easy ? 855 : 890);
  beat('13 the lid', E + 420, R + 930, {
    floors: [ground(E + 380, E + 770, 28, true, true), ground(lid, E + 1100, 28, true, true), ground(E + 1320, R, 28, true, true), pier(R + 385, R + 520, 104), pier(R + 648, R + 783, 166)], flags: [at(E + 425, 28), at(R - 45, 28)],
    water: [gray(E + 770, lid), gray(E + 1100, E + 1320, [[E + 1164, E + 1256, 50]]), gray(R, R + 930, [[R + 110, R + 250, 40]])], rings: [{ at: [R + 55, R + 318], up: 'spear' }],
    lunch: [{ x0: E + (easy ? 618 : 640), x1: R - 70, floor: up(28), at: [[E + 500, up(28)], [E + (easy ? 1380 : 1470), up(28)]], otters: [{ x: E + (easy ? 812 : 830), floor: up(28), post: 62 }, { x: E + (easy ? 1210 : 1235), floor: up(50) }, { x: E + (easy ? 1606 : 1634) }], breaks, ...(easy ? {} : { free: SHORT, dash: true }) }],
    petals: [petal(E + 640, 28), ...arc(E + 770, lid, 28, 28), petal(E + 1050, 28), petal(R + 180, 40), petal(R + 452, 104), petal(R + 584, 166, 84), petal(R + 715, 166)],
  });
  // 9 SHE STAYS. No card, no petal, no flag past the first hop
  const z = R + 1350, r9: Root[] = [[z + 130, z + 265, 96], [z + 355, z + 450, 118], [z + 512, z + 2230, 100]];
  const last = [at(z - 60, 120), at(z + 200, 96), at(z + 430, 118), at(z + 630, 100)];
  beat('9 she stays', R + 930, z + 2230, {
    floors: [ground(R + 930, z, 120, true, true), ...r9.slice(0, 2).map((q) => pier(...q)), ground(r9[2][0], r9[2][1], r9[2][2], true)], flags: [at(z - 95, 120)], water: [gray(z, r9[2][0])],
    dot: [{ x0: z - 160, x1: z + 2220, first: last }],
    // (halfway from her to the door one small thing to do, and no danger: an otter fast asleep, a petal on his nose. The lead, 12-23, 2:52 PM)
    naps: [{ x: z + 1335, floor: up(100), petal: true }],
    petals: [petal(R + 1130, 120)],
  });
  // (between: at his ear while they are out of the basket. Never on a basket's stretch: there she sits in it with him, and a second Dot in the air spoils the joke)
  const W = beats.flatMap((b) => b.lunch ?? []).map((w) => ({ x0: Math.min(w.x0, w.drift?.x0 ?? Infinity, ...w.at.map((q) => (typeof q === 'number' ? q : q[0]))) - 60, x1: w.x1 + (w.breaks ? 0 : 330) })); // (past the broken lid she is out with him at once)
  for (const [i, w] of W.entries()) { const x0 = w.x1, x1 = W[i + 1]?.x0 ?? z - 160; if (x1 - x0 > 100) beats[i + 1].dot = [...(beats[i + 1].dot ?? []), { x0, x1, near: NEAR.ear }]; }

  // THE PLACES: mooring posts and reeds along the dock and the line, braided roots behind the hops; nothing in them touches him
  const braid = (x: number, w: number, flip = false): Pic => ({ n: 'root-arch', x, b: up(-26), w, flip }), reeds = (x: number, w: number, flip = false): Pic => ({ n: 'cattails', x, b: up(-8), w, flip }), mooring = (x: number, u: number): Pic => ({ n: 'mooring-post', x, b: up(u), w: 74 });
  const put = (name: string, ...pics: Pic[]) => { const w = beats.find((b) => b.name.startsWith(name))!.water![0] as { dress?: readonly Pic[] }; w.dress = [...(w.dress ?? []), ...pics]; };
  put('1', reeds(640, 100), braid(980, 520), reeds(1300, 110, true));
  put('2b', reeds(3110, 90), reeds(3860, 100, true)); put('12 ', mooring(B + 460, 60), reeds(E + 320, 90));
  // (the boughs grow: stilts from each one's underside down to what stands under it)
  const every = beats.flatMap((b) => b.floors ?? []);
  for (const b of beats) for (const f of (b.floors ?? []).filter((q) => q.thin && !q.hung)) {
    const w = (b.water ?? beats.find((q) => q.water)!.water!)[0] as { dress?: readonly Pic[] };
    w.dress = [...(w.dress ?? []), ...[0.2, 0.8].map((k, i): Pic => {
      const x = Math.round(f.x0 + (f.x1 - f.x0) * k), under = every.filter((q) => !q.thin && q.y > f.y + 24 && x > q.x0 - 10 && x < q.x1 + 10).map((q) => q.y);
      return { n: 'stilt', x, b: f.y + 14, w: 28, foot: under.length ? Math.min(...under) + 6 : SEA + 26, v: i as 0 | 1 };
    })];
  }
  // (the door is a walk past her, out of the picture held either way: the last root is hers)
  // (caught, the otter who caught him says it: once a play, whichever stretch that is)
  for (const w of beats.flatMap((b) => b.lunch ?? [])) (w as { caughtSay?: string }).caughtSay = LINES_65.off;
  const exit = z + 1900;
  return {
    layout: { width: z + 2230, height: HEIGHT, deeds: true, spawn: at(170, 60), exit: at(exit, 100), beats },
    marks: { roots: r1, wall: { x: wall, floor: 50, crateAt, top: WALL }, crux: { flag, x0: q2.x0, x1: q2.x1, breaks, end: R - 100 }, last, lunch: beats.flatMap((b) => b.lunch ?? []).map((w) => [w.x0, w.x1]), hops, exit },
  };
}
export const build65 = (s: Setting): DirectLayout => lay65(s).layout;
export const MARKS_65 = { normal: lay65('normal').marks, easy: lay65('easy').marks } as const;
export const LEVEL_65: DirectLevel = { id: '6-5', layouts: [{ normal: build65('normal'), easy: build65('easy') }] };
