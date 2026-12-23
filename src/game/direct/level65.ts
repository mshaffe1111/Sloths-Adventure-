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
export interface Marks65 { roots: Root[]; wall: { x: number; floor: number; crate: Root; top: number }; crux: { flag: number; x0: number; x1: number; breaks: number; end: number }; last: Array<{ x: number; floor: number }>; lunch: Array<[number, number]>; hops: Array<{ x0: number; x1: number }>; exit: number }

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
    says: [{ x: 230, text: LINES_65.joke, story: 'Dot', passX: 1250 }],
    petals: [...arc(600, 666, 60, 20), ...r1.slice(1).flatMap(([a, , u], i) => arc(r1[i][1], a, r1[i][2], u)), ...arc(1742, 1832, 30, 70)],
  });
  // HIDE 1, GET IN: the dock, and the sleepy one. One look, his, and it catches nobody
  beat('2 get in', 1990, 3040, {
    floors: [ground(2050, 2680, 110), ground(2680, 3040, 50, false, true)],
    // (the sleepy one well past where he is at the first look: his own basket must not hide him from an upright phone)
    lunch: [{ x0: 2410, x1: 2780, floor: up(110), at: [2330], otters: [{ x: 2610, sleepy: true }] }],
    says: [
      { x: 2210, text: LINES_65.still, teach: true, warn: true, does: 'still', on: BASKET_IN, passX: 4900 },
      { x: 2210, text: LINES_65.lunch, story: 'Pokey', on: BASKET_LOOKED, passX: 2820 },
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
  leaps('2b over', x, x + 860, [[110, 230, 40], [360, 480, 64], [610, 730, 68]], [], [[40, 140, 152], [290, 390, 218], [540, 640, 234]], [295, 545]);
  // HIDE 2, THE STEP DOWN: the look finds him half down the stair
  x += 860;
  beat('3 the step down', x, x + 980, {
    floors: [ground(x, x + 450, 120, true), ground(x + 450, x + 560, 92), ground(x + 560, x + 680, 64), ground(x + 680, x + 980, 34, false, true)], flags: [at(x + 70, 120)],
    lunch: [{ x0: x + 400, x1: x + 750, floor: up(120), at: [x + 345], otters: [{ x: x + 702, floor: up(34) }, { x: x + 420, floor: up(120) }] }],
    petals: [petal(x + 200, 120), ...trail(x + 480, 92, 2, 130), petal(x + 860, 34)],
  });
  x += 980;
  leaps('3b up', x, x + 860, [], [[130, 260, 84], [380, 490, 162], [620, 740, 128]], [[15, 95, 132], [215, 300, 228], [500, 590, 262]], [325, 555], {}, 225);
  // HIDE 3, OUT, OVER, IN: two gaps, an otter on a post in each, and he goes over his head. THE BRAVE WAY: from the first lip over the middle basket and out of the watch in one free time
  x += 860;
  beat('4 out and over', x, x + 1340, {
    floors: [ground(x, x + 170, 110, true), ground(x + 170, x + 580, 90, false, true), isle(x + 700, x + 1000, 50), ground(x + 1126, x + 1340, 84, true, true)], flags: [at(x + 60, 110)],
    water: [gray(x + 580, x + 700), gray(x + 1000, x + 1126)],
    lunch: [{ x0: x + (easy ? 420 : 440), x1: x + 1130, floor: up(80), ...(easy ? {} : { free: FREE }), at: [[x + 370, up(90)], [x + (easy ? 750 : 805), up(50)]], otters: [{ x: x + 722, floor: up(50) }, { x: x + (easy ? 615 : 640), floor: up(28), post: 62 }, { x: x + 1063, floor: up(28), post: 62 }] }],
    says: [{ x: x + 375, text: LINES_65.hop, teach: true, warn: true, does: 'over', passX: x + 1330 }],
    petals: [petal(x + 250, 90), petal(x + 480, 90), ...arc(x + 580, x + 700, 90, 50), ...arc(x + 1000, x + 1126, 50, 84), petal(x + 1250, 84)],
  });
  x += 1340;
  leaps('4b posts', x, x + 900, [[130, 250, 58]], [[390, 500, 120], [650, 770, 70]], [[90, 180, 190], [360, 450, 268], [640, 730, 214]], [325, 575], {}, 200);
  // HIDE 4, BEHIND THE LIGHT: no basket near enough. His lamp lights one side of him at a time: behind his back it is dark
  x += 900;
  beat('5 behind the light', x, x + 860, {
    floors: [ground(x, x + 860, 90, true, true)], flags: [at(x + 70, 90)],
    lunch: [{ x0: x + 190, x1: x + 760, floor: up(90), at: [], otters: [{ x: x + 490 }], sweep: { reach: 260, hold: 1.5, first: [-1], late: [0] } }],
    petals: [petal(x + 188, 90), petal(x + 340, 90), petal(x + 640, 90), petal(x + 800, 90)],
  });
  x += 860;
  leaps('5b low', x, x + 780, [[120, 240, 34], [610, 710, 52]], [[360, 480, 96]], [[215, 302, 170], [538, 618, 196]], [300, 550]);
  // HIDE 5, SOMEBODY ELSE'S BASKET: it comes along the other way, a glow in it, and stops as they stop. Then the wall: out, the crate over his shoulder, up, and nobody watches there
  x += 780;
  const crate: Root = [x + 565, x + 695, 168], WALL = 262, wall = x + 780;
  beat('6 back and up', x, x + 1080, {
    floors: [ground(x, x + 460, 100, true), ground(x + 460, wall, 50), ground(wall, x + 1080, WALL, false, true), { ...bough(crate[0], crate[1], crate[2]), thin: 26, style: 'log' }], flags: [at(x + 70, 100)],
    lunch: [{ x0: x + 560, x1: wall + 30, floor: up(100), ...(easy ? {} : { free: FREE }), at: [[x + 400, up(100)], [wall + 130, up(WALL)]], otters: [{ x: wall + 40, floor: up(WALL) }, { x: x + 520, floor: up(50) }], passer: [x + 688, x + 230] }],
    petals: [petal(x + 215, 100), petal(x + 640, 168), petal(x + 728, 168, 122), petal(x + 990, WALL)],
  });
  x += 1080;
  // (down over posts, and up a hill on good earth, for the roll)
  leaps('6b down', x, x + 620, [], [[110, 220, 172], [350, 470, 108]], [[362, 458, 262], [530, 600, 210]], [285, 525], {}, 230);
  x += 620;
  // HIDE 6, THE ROLL: over the lip with both of them in it, down the stair, and to a stop under an otter's nose. The only thing to do is nothing
  const lip = x + 640, down = [196, 160, 122, 86, 58], step = 116, stop = lip + down.length * step + 90;
  beat('7 the roll', x, stop + 420, {
    floors: [ground(x, x + 190, 90, true), ground(x + 190, x + 340, 164), ground(x + 340, lip, 232), ...down.map((u, i) => ground(lip + i * step, lip + (i + 1) * step, u)), ground(lip + down.length * step, stop + 420, 30, false, true)], flags: [at(x + 70, 90), at(stop + 250, 30)],
    lunch: [{ x0: lip - 20, x1: stop + 60, floor: up(110), at: [[lip - 130, up(232)]], otters: [{ x: lip + 150, floor: up(160) }, { x: lip + 400, floor: up(86) }, { x: stop + 145, floor: up(30) }], roll: { from: lip, to: stop, otter: 2 }, blind: 'basket:rolled' }],
    says: [{ x: x + 340, text: LINES_65.look, story: 'Dot', on: 'basket:rolled', passX: stop + 900 }],
    petals: [petal(x + 265, 164), petal(x + 420, 232), petal(stop + 375, 30)],
  });
  x = stop + 420;
  leaps('7b on', x, x + 760, [[110, 230, 50]], [[360, 470, 110], [590, 690, 150]], [[70, 160, 170], [368, 462, 252]], [295, 530], {}, 210);
  // HIDE 7, INTO THE BASKET: one otter, close, alone. He looks long, comes over, lifts the lid, puts his fruit in, and looks round to see that nobody saw where he hid it
  x += 760;
  beat('8 into the basket', x, x + 880, {
    floors: [ground(x, x + 880, 100, true, true)], flags: [at(x + 70, 100)],
    lunch: [{ x0: x + 410, x1: x + 660, floor: up(100), at: [x + 330], otters: [{ x: x + 608 }], gift: 0 }],
    // (the wooden rattle behind its fern, past him, on good earth)
    finds: [{ ...at(x + 790, 100), id: 'w6_keepsake' }], petals: [petal(x + 215, 100)],
  });
  x += 880;
  leaps('8b over', x, x + 720, [[100, 210, 40], [550, 650, 44]], [[320, 440, 104]], [[180, 262, 158], [500, 580, 214]], [265, 500], {}, 200);
  // HIDE 8, THE RAFT: it drifts while they sit. Still IS how he travels
  x += 720;
  const dr = { x0: x + 330, x1: x + 330 + 760, floor: up(RAFT_UP) };
  beat('9 the raft', x, dr.x1 + 420, {
    floors: [ground(x, dr.x0, RAFT_UP, true), ground(dr.x1, dr.x1 + 260, RAFT_UP), ground(dr.x1 + 260, dr.x1 + 420, 66, false, true)], flags: [at(x + 70, RAFT_UP)], water: [{ ...gray(dr.x0, dr.x1), x0: dr.x0, x1: dr.x1 }],
    lunch: [{ x0: dr.x0 + 138, x1: dr.x1 - 10, floor: dr.floor, at: [], otters: [{ x: dr.x0 + 335, post: 62 }, { x: dr.x0 + 640, post: 62 }], drift: dr }],
    petals: [petal(x + 192, RAFT_UP), petal(dr.x0 + 487, RAFT_UP, 128), petal(dr.x1 + 170, RAFT_UP)],
  });
  x = dr.x1 + 420;
  // HIDE 9, ONE BREATH: a basket on the first little root, none on the second: over it and gone before the ears
  beat('10 one breath', x, x + 1220, {
    floors: [ground(x + 120, x + 420, 90, true, true), ground(x + 1010, x + 1220, 90, true, true)], flags: [at(x + 160, 90)],
    water: [gray(x, x + 120), gray(x + 420, x + 1010, [[x + 530, x + 690, 48], [x + 800, x + 910, 70]])],
    lunch: [{ x0: x + 520, x1: x + 900, floor: up(60), at: [[x + 270, up(90)], [x + 566, up(48)]], otters: [{ x: x + 475, floor: up(28), post: 62 }, { x: x + 745, floor: up(28), post: 62 }], ...(easy ? {} : { free: SHORT }) }],
    petals: [...arc(x + 420, x + 530, 90, 48), ...arc(x + 690, x + 800, 48, 70)],
  });
  x += 1220;
  leaps('10b posts', x, x + 640, [[120, 230, 60]], [[350, 460, 128]], [[205, 292, 200], [518, 598, 240]], [290, 530], {}, 210);
  // HIDE 10, TWO LIGHTS CROSS: number 4 from both sides; through as they part
  x += 640;
  beat('11 two lights', x, x + 1240, {
    floors: [ground(x, x + 1240, 100, true, true)], flags: [at(x + 70, 100)],
    lunch: [{ x0: x + 190, x1: x + 1110, floor: up(100), at: [], otters: [{ x: x + 490 }, { x: x + 840 }], sweep: { reach: 260, hold: 1.5, first: [-1, 1], late: [0, 0.5] } }],
    petals: [petal(x + 188, 100), petal(x + 340, 100), petal(x + 665, 100), petal(x + 990, 100), petal(x + 1170, 100)],
  });
  x += 1240;
  // HIDE 11, THE LINE, the crux: the spear is AHEAD: each bite draws the line, and him, one raft on toward it. The way out is up: a board hung over the rafts, a basket on it;
  // out over the spear as it takes the front one, and down
  const B = x, q2 = { x0: B + 500, x1: B + 500 + 5 * 130, pitch: 130, floor: up(RAFT_UP), eats: 'far' as const }, E = q2.x1, flag = B + 240, board: Root = [E - (easy ? 515 : 460), E - 156, RAFT_UP + 154];
  beat('12 the line', B, E + 420, {
    floors: [{ x0: board[0], x1: board[1], y: up(board[2]), thin: 24, style: 'branch', hung: 'board' }, ground(B, B + 260, 90, true), ground(B + 260, B + 500, 60), ground(E, E + 260, 28, false, true)],
    flags: [at(flag, 90)], water: [{ ...gray(q2.x0, q2.x1), x0: q2.x0, x1: q2.x1 }, gray(E + 260, E + 380)],
    // (none under the board, his lantern would stand up through it: one is ON it)
    lunch: [{ x0: q2.x0 - (easy ? 60 : 10), x1: E + 40, floor: q2.floor, at: [[B + 390, up(60)], [board[0] + (easy ? 50 : 90), up(board[2])]], queue: q2,
      otters: [{ x: q2.x0 + 110, post: 62 }, { x: board[1] - 34, floor: up(board[2]) }, { x: E + 30 }] }],
    // (upright the picture goes along the line to its front once and back, before he sets off: the spear is there)
    lookAlong: [{ at: flag, floor: up(90), path: [[E - 130, up(110)]], speed: 760 }],
    petals: [petal(B + 90, 90), petal(B + 600, RAFT_UP), petal(board[0] + 170, board[2]), petal(board[0] + 260, board[2], 54), petal(E - 70, board[2], 40), ...arc(E + 260, E + 380, 28, 28)],
  });
  // HIDE 12, THE LID: one look before a gap; into the next one, and it breaks; and he runs for the roots, two of the leaps wide and high, the spear in the first two gaps
  const R = E + 1130, breaks = R - 90;
  beat('13 the lid', E + 420, R + 930, {
    floors: [ground(E + 380, E + 770, 28, true, true), ground(E + 890, R, 28, true, true), pier(R + 400, R + 530, 117), pier(R + 680, R + 810, 194)], flags: [at(E + 425, 28), at(R - 45, 28)],
    water: [gray(E + 770, E + 890), gray(R, R + 930, [[R + 110, R + 250, 40]])], rings: [{ at: [R + 55, R + 325], up: 'spear' }],
    lunch: [{ x0: E + (easy ? 618 : 640), x1: R - 70, floor: up(28), at: [[E + 500, up(28)], [E + 950, up(28)]], otters: [{ x: E + (easy ? 812 : 830), floor: up(28), post: 62 }, { x: E + 1100 }], breaks, ...(easy ? {} : { free: SHORT }) }],
    petals: [petal(E + 640, 28), ...arc(E + 770, E + 890, 28, 28), petal(R + 180, 40), petal(R + 465, 117), petal(R + 605, 194, 84), petal(R + 745, 194)],
  });
  // 9 SHE STAYS. No card, no petal, no flag past the first hop
  const z = R + 1350, r9: Root[] = [[z + 130, z + 265, 210], [z + 355, z + 450, 230], [z + 512, z + 2230, 214]];
  const last = [at(z - 60, 240), at(z + 200, 210), at(z + 430, 230), at(z + 630, 214)];
  beat('9 she stays', R + 930, z + 2230, {
    floors: [ground(R + 930, z, 240, true, true), ...r9.slice(0, 2).map((q) => pier(...q)), ground(r9[2][0], r9[2][1], r9[2][2], true)], flags: [at(z - 95, 240)], water: [gray(z, r9[2][0])],
    dot: [{ x0: z - 160, x1: z + 2220, first: last }],
    petals: [petal(R + 1130, 240)],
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
    layout: { width: z + 2230, height: HEIGHT, deeds: true, spawn: at(170, 60), exit: at(exit, 214), beats },
    marks: { roots: r1, wall: { x: wall, floor: 50, crate, top: WALL }, crux: { flag, x0: q2.x0, x1: q2.x1, breaks, end: R - 100 }, last, lunch: beats.flatMap((b) => b.lunch ?? []).map((w) => [w.x0, w.x1]), hops, exit },
  };
}
export const build65 = (s: Setting): DirectLayout => lay65(s).layout;
export const MARKS_65 = { normal: lay65('normal').marks, easy: lay65('easy').marks } as const;
export const LEVEL_65: DirectLevel = { id: '6-5', layouts: [{ normal: build65('normal'), easy: build65('easy') }] };
