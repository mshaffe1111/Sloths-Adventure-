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
export const LINE_IDS_65 = { joke: 'say.6-5.joke', still: 'say.6-5.still', lunch: 'say.6-5.lunch', hop: 'say.6-5.hop', off: 'say.6-5.off' } as const;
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
    const hearts = [...(r.hearts ?? []), ...(easy ? (r.flags ?? []).map((q) => ({ x: q.x + (q.x === 5660 ? -52 : 58), floor: q.floor })) : [])];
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
  // 3 BE STILL: the dock, the sleepy one, and one who is awake
  beat('3 be still', 1990, 3040, {
    floors: [ground(2050, 2680, 110), ground(2680, 3040, 50, false, true)],
    // (the sleepy one well past where he is at the first look: his own basket must not hide him from an upright phone)
    lunch: [{ x0: 2410, x1: 2960, floor: up(110), at: [2270], otters: [{ x: 2610, sleepy: true }, { x: 2800, floor: up(50) }] }],
    says: [
      { x: 2210, text: LINES_65.still, teach: true, warn: true, does: 'still', on: BASKET_IN, passX: 4980 },
      { x: 2210, text: LINES_65.lunch, story: 'Pokey', on: BASKET_LOOKED, passX: 2820 },
    ],
    petals: [petal(2160, 110), ...trail(2420, 110, 2), ...trail(2760, 50, 2)],
  });
  // the first hop: two roots, a spear between them; over them the boughs
  beat('3b over', 3040, 3640, {
    water: [gray(3040, 3640, [[3150, 3270, 40], [3400, 3520, 64]])], rings: [{ at: 3335, up: 'spear' }], floors: [bough(3080, 3180, 152), bough(3330, 3430, 218)],
    petals: [petal(3130, 152), petal(3380, 218)],
  });
  // 4 BY TURNS, down onto the rafts
  beat('4 by turns', 3640, 4990, {
    floors: [ground(3640, 4370, 120, true), ground(4370, 4700, 70), ground(4700, 4990, 30, false, true)], flags: [at(3710, 120)],
    lunch: [{ x0: 4040, x1: 4900, floor: up(120), at: [3930], otters: [{ x: 4210 }, { x: 4580, floor: up(70) }, { x: 4820, floor: up(30) }] }],
    petals: [petal(3850, 120), ...trail(4090, 120, 2, 130), ...trail(4450, 70, 2, 130), petal(4800, 30)],
  });
  beat('4b up', 4990, 5600, {
    floors: [pier(5120, 5250, 80), pier(5370, 5480, 160), bough(5005, 5085, 132), bough(5205, 5290, 226)], water: [gray(4990, 5600)], rings: [{ at: [5315, 5540], up: 'spear', high: 225, turn: 1.2 }],
    petals: [petal(5045, 132), petal(5248, 226), petal(5325, 160, 96)],
  });
  // 5 OUT, OVER, IN; and the other basket, going the other way
  // THE BRAVE WAY: from the second lip right over the middle basket, along the two high petals, and into the last one in one free time: 2.5 to 3.0 s flown, and
  // he is seen after 3.6 (its looks are 2.4 apart, the ears 1, the otter's grace 0.2). Whoever takes the middle one goes under them
  // (the lips stand where he comes to them with time to go on or none at all: nobody who does right waits over 3 s. Found by trying: tools of DIRECT-65)
  const c: Root[] = [[6180, 6300, 50], [6670, 6796, 84], [7100, 7230, 70]];
  beat('5 out and over', 5600, 7920, {
    floors: [ground(5600, 5770, 110, true), ground(5770, 6180, 90, false, true), isle(6300, 6670, 50), isle(6796, 7100, 84), ground(7230, 7470, 70, true), ground(7470, 7800, 30, false, true)], flags: [at(5660, 110), at(7720, 30)],
    water: [...c.map(([a, b]) => gray(a, b)), gray(7800, 7920)],
    lunch: [{ x0: easy ? 5960 : 5985, x1: 7560, floor: up(80), ...(easy ? {} : { free: FREE }), at: [[5830, up(90)], [easy ? 6400 : 6345, up(50)], [easy ? 6900 : 6860, up(84)], [7310, up(70)]], otters: [[6110, 90], [6490, 50], [6880, 84], [7250, 70], [7400, 70]].map(([x, u]) => ({ x, floor: up(u) })) }],
    says: [{ x: 5970, text: LINES_65.hop, teach: true, warn: true, does: 'over', passX: 7110 }],
    petals: [petal(6080, 90), ...arc(6180, 6300, 90, 50), ...arc(6670, 6796, 50, 84), petal(6890, 84, 132), ...arc(7100, 7230, 84, 70), petal(7410, 70), petal(7640, 30)],
  });
  // 6 BACK AND UP. And as he sets off the other basket goes by, the other way, a glow in it: it stops as they stop, and nobody says a word
  const crate: Root = [8485, 8615, 168], WALL = 262;
  beat('6 back and up', 7920, 9500, {
    floors: [ground(7920, 8380, 100, true), ground(8380, 8700, 50), ground(8700, 9090, WALL), ground(9090, 9500, 200, false, true), { ...bough(crate[0], crate[1], crate[2]), thin: 26, style: 'log' }], flags: [at(9440, 200)],
    lunch: [{ x0: easy ? 8165 : 8260, x1: 9220, floor: up(170), ...(easy ? {} : { free: FREE }), at: [[easy ? 8060 : 8170, up(100)], [8790, up(WALL)]], otters: [{ x: 8360, floor: up(100) }, { x: 8545, floor: up(50) }, { x: 8900, floor: up(WALL) }, { x: 9140, floor: up(200) }], passer: [8300, 7950] }],
    petals: [petal(8010, 100), petal(8560, 168), petal(8648, 168, 122), ...trail(8860, WALL, 2), ...trail(9130, 200, 2)],
  });
  beat('6b down', 9500, 9870, {
    floors: [pier(9620, 9740, 180), bough(9565, 9660, 304), bough(9800, 9890, 262)], water: [gray(9500, 9870)], rings: [{ at: 9772, up: 'spear', high: 235 }],
    // (the wooden rattle, behind a fern up on the second road)
    finds: [{ ...at(9612, 304), id: 'w6_keepsake' }], petals: [petal(9845, 262)],
  });
  /** the otters over a line of rafts, on posts */
  const posts = (x: number, n: number, pitch: number) => Array.from({ length: Math.ceil(n / 2) }, (_, i) => ({ x: Math.round(x + (0.9 + i * 2.1) * pitch), post: 62 })).filter((o) => o.x < x + n * pitch - 30);
  // 7 ONLY TASTING: the spear AHEAD, seen here for the first time and kindly: four rafts, the board hangs just past the dock, and he comes down out of everybody's sight. (DIRECT-57 was
  // bored by five rafts of the spear behind him; the crux asks the same in full: the lead, 12-23)
  const q1 = { x0: 10260, x1: 10260 + 4 * 140, pitch: 140, floor: up(RAFT_UP), eats: 'far' as const }, T = q1.x1, hang: Root = [T - 418, T - 156, RAFT_UP + 154];
  beat('7 only tasting', 9870, 11360, {
    floors: [ground(9870, 10260, 60, true, true), ground(T, 11360, 28, true, true), { x0: hang[0], x1: hang[1], y: up(hang[2]), thin: 24, style: 'branch', hung: 'board' }], flags: [at(9930, 60)], water: [{ ...gray(q1.x0, q1.x1), x0: q1.x0, x1: q1.x1 }],
    lunch: [{ x0: easy ? 10190 : 10250, x1: T + 40, floor: q1.floor, at: [[easy ? 10080 : 10150, up(60)], [hang[0] + (easy ? 138 : 70), up(hang[2])]], otters: [{ x: 10236, floor: up(60) }, { x: hang[1] - 34, floor: up(hang[2]) }, { x: T + 30 }], queue: q1 }],
    lookAlong: [{ at: 9930, floor: up(60), path: [[T - 110, up(100)]], speed: 700 }],
    petals: [petal(10040, 60), petal(hang[0] + 175, hang[2]), petal(T - 70, hang[2], 40), petal(T + 280, 28), petal(T + 430, 28)],
  });
  beat('7b up', 11360, 11700, {
    floors: [pier(11456, 11590, 96), bough(11300, 11385, 128), bough(11500, 11590, 226), bough(11705, 11790, 216)], water: [gray(11360, 11700)], rings: [{ at: [11424, 11646], up: 'spear', high: 190, turn: 1.2 }],
    petals: [petal(11342, 128), petal(11545, 226), petal(11747, 216), petal(11520, 96)],
  });
  // 7c ONE BREATH: the two of them on posts, both on an upright screen; from one basket to the next is one hop, and a hop is all there is time for.
  // And then the surprise: on the second root no basket stands. Out in the open, over it and gone, before the ears (what the brave way in 5 taught whoever took it)
  const o = 11700, B = o + 1070;
  beat('7c one breath', o, B, {
    floors: [ground(o, o + (easy ? 442 : 420), 90, true, true)], flags: [at(o + 95, 90)],
    water: [gray(o + (easy ? 442 : 420), B, [[o + 530, o + 690, 48], [o + 800, o + 960, 70]])],
    lunch: [{ x0: o + (easy ? 276 : 300), x1: o + 940, floor: up(60), at: [[o + (easy ? 178 : 270), up(90)], [o + 575, up(48)]], otters: [{ x: o + 475, floor: up(28), post: 62 }, { x: o + 745, floor: up(28), post: 62 }], ...(easy ? {} : { free: SHORT }) }],
    petals: [ ...arc(o + 420, o + 530, 90, 48), ...arc(o + 690, o + 800, 48, 70), petal(o + 1015, 90, 100)],
  });
  // 8 THE CRUX. The line again, and this time the spear is AHEAD: each bite draws the line, and him, one raft on toward it. The way out is up: a board hung over the rafts, a
  // basket on it; a shuffle; out over the spear as it takes the front one; in again. Then the gap, the lid, the roots
  const q2 = { x0: B + 500, x1: B + 500 + 7 * 130, pitch: 130, floor: up(RAFT_UP), eats: 'far' as const }, E = q2.x1, flag = B + 240, board: Root = [E - (easy ? 530 : 460), E - 156, RAFT_UP + 154];
  beat('8 the crux', B, E + 420, {
    floors: [{ x0: board[0], x1: board[1], y: up(board[2]), thin: 24, style: 'branch', hung: 'board' }, ground(B, B + 260, 90, true), ground(B + 260, B + 500, 60), ground(E, E + 260, 28, false, true)],
    flags: [at(flag, 90)], water: [{ ...gray(q2.x0, q2.x1), x0: q2.x0, x1: q2.x1 }, gray(E + 260, E + 380)],
    // (none under the board, his lantern would stand up through it: one is ON it)
    lunch: [{ x0: q2.x0 - (easy ? 60 : 10), x1: E + 240, floor: q2.floor, at: [[B + 390, up(60)], [board[0] + (easy ? 50 : 90), up(board[2])], [E + 110, up(28)]], queue: q2,
      otters: [{ x: q2.x0 + 110, post: 62 }, { x: q2.x0 + 345, post: 62 }, { x: board[1] - 34, floor: up(board[2]) }, { x: E + 160 }] }],
    // (upright the picture goes along the line to its front once and back, before he sets off: the spear is there)
    lookAlong: [{ at: flag, floor: up(90), path: [[E - 130, up(110)]], speed: 760 }],
    petals: [petal(B + 90, 90), ...trail(B + 680, RAFT_UP, 2, 150), petal(board[0] + 170, board[2]), petal(board[0] + 260, board[2], 54), petal(E - 70, board[2], 40), ...arc(E + 260, E + 380, 28, 28)],
  });
  // 8b THE LID: a clock of its own, the shortest there is (the line's own business takes 3.1 s, so it cannot be hurried); a gap; then it breaks. And the roots, two of the leaps wide
  // and high, the spear in the first two gaps
  const R = E + 1260, breaks = R - 150;
  beat('8b the lid', E + 420, R + 930, {
    floors: [ground(E + 380, E + 770, 28, true, true), ground(E + 890, R, 28, true, true), pier(R + 400, R + 530, 117), pier(R + 680, R + 810, 194)], flags: [at(E + 425, 28), at(R - 45, 28)],
    water: [gray(E + 770, E + 890), gray(R, R + 930, [[R + 110, R + 250, 40]])], rings: [{ at: [R + 55, R + 325], up: 'spear' }],
    lunch: [{ x0: E + 570, x1: R - 100, floor: up(28), at: [[E + 500, up(28)], [E + 950, up(28)]], otters: [{ x: E + 720 }, { x: E + 1060 }], breaks, ...(easy ? {} : { free: SHORT }) }],
    petals: [petal(E + 640, 28), ...arc(E + 770, E + 890, 28, 28), petal(R + 180, 40), petal(R + 465, 117), petal(R + 605, 194, 84), petal(R + 745, 194)],
  });
  // 9 SHE STAYS. No card, no petal, no flag past the first hop
  const z = R + 1350, r9: Root[] = [[z + 130, z + 250, 210], [z + 350, z + 460, 230], [z + 545, z + 665, 200], [z + 750, z + 2180, 214]];
  const last = [at(z - 40, 240), ...r9.map(([a, b, u], i) => at(i === 3 ? a + 28 : (a + b) / 2, u))];
  beat('9 she stays', R + 930, z + 2180, {
    floors: [ground(R + 930, z, 240, true, true), ...r9.slice(0, 3).map((q) => pier(...q)), ground(r9[3][0], r9[3][1], r9[3][2], true)], flags: [at(R + 1010, 240)], water: [gray(z, r9[3][0])],
    dot: [{ x0: z - 160, x1: z + 2170, first: last }],
    petals: [petal(R + 1130, 240)],
  });
  // (between: at his ear while they are out of the basket. Never on a basket's stretch: there she sits in it with him, and a second Dot in the air spoils the joke)
  const W = beats.flatMap((b) => b.lunch ?? []).map((w) => ({ x0: Math.min(...w.at.map((q) => (typeof q === 'number' ? q : q[0]))) - 60, x1: w.x1 + (w.breaks ? 0 : 330) })); // (past the broken lid she is out with him at once)
  for (const [i, w] of W.entries()) { const x0 = w.x1, x1 = W[i + 1]?.x0 ?? z - 160; if (x1 - x0 > 100) beats[i + 1].dot = [...(beats[i + 1].dot ?? []), { x0, x1, near: NEAR.ear }]; }

  // THE PLACES: mooring posts and reeds along the dock and the line, braided roots behind the hops; nothing in them touches him
  const braid = (x: number, w: number, flip = false): Pic => ({ n: 'root-arch', x, b: up(-26), w, flip }), reeds = (x: number, w: number, flip = false): Pic => ({ n: 'cattails', x, b: up(-8), w, flip }), mooring = (x: number, u: number): Pic => ({ n: 'mooring-post', x, b: up(u), w: 74 });
  const put = (name: string, ...pics: Pic[]) => { const w = beats.find((b) => b.name.startsWith(name))!.water![0] as { dress?: readonly Pic[] }; w.dress = [...(w.dress ?? []), ...pics]; };
  put('1', reeds(640, 100), braid(980, 520), reeds(1300, 110, true));
  put('3b', reeds(3110, 90), reeds(3600, 100, true)); put('4b', reeds(5060, 90)); put('5', reeds(6240, 100), reeds(7100, 100, true), mooring(5790, 90));
  put('7 ', mooring(10200, 60), reeds(11000, 100)); put('8', mooring(B + 460, 60), reeds(E + 320, 90));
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
  const exit = z + 1850;
  return {
    layout: { width: z + 2180, height: HEIGHT, deeds: true, spawn: at(170, 60), exit: at(exit, 214), beats },
    marks: { roots: r1, wall: { x: 8700, floor: 50, crate, top: WALL }, crux: { flag, x0: q2.x0, x1: q2.x1, breaks, end: R - 100 }, last, lunch: beats.flatMap((b) => b.lunch ?? []).map((w) => [w.x0, w.x1]), hops: [[3040, 3640], [4990, 5600], [9500, 9870], [11360, 11700]].map(([x0, x1]) => ({ x0, x1 })), exit },
  };
}
export const build65 = (s: Setting): DirectLayout => lay65(s).layout;
export const MARKS_65 = { normal: lay65('normal').marks, easy: lay65('easy').marks } as const;
export const LEVEL_65: DirectLevel = { id: '6-5', layouts: [{ normal: build65('normal'), easy: build65('easy') }] };
