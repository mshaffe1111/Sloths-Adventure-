/**
 * 6-1 "The Root Maze" (World 6's first hand-made level; reference/design/v2/w6-plan.md, the lead's brief direct-61.txt, his GO of 12-23 10:31 AM).
 * One idea: THE FLOOR BREAKS, three times. A surprise (he falls, and the water is clear, and he is wonderful in it), then a choice (he sees the
 * clear water under the boards, and stands still on purpose), then a danger (one stump of the last six is a board, over gray: never on 5).
 *
 *   1 THE GATE          root steps up through it; the lunch bell; a hollow under the high root
 *   2 THE HIGH ROOT     safe: an otter pops up right under his feet, then a second one: rings first, then otter
 *   3 THREE STUMPS      the first gray, one step down; then stumps with rings in one gap at a time, or the high boughs, wider leaps, no otter
 *   4 THE STAIRS        up over gray, a fish through a gap: gray is the last water he sees
 *   5 THE FLOOR BREAKS  the boards go, all of them; the long clear pool, two arches to swim through
 *   6 THE BIG STAIR     an otter through each bend; low roots along the gray under it, and the hollow with the soft wall's place; then the
 *                       stump an otter will sit on, and two roads again
 *   7 BOARDS AGAIN      over clear water he can see; then mud from the far end, and out along the roots
 *   8 THE CRUX          six stumps, two otters turn about: stop on 2, stop on 4, never on 5
 *   9 ONCE MORE         three walks, each going behind him, a glide, a claw root that takes hold of him, the door
 *
 * One sea level (SEA); every height here is px OVER THE WATER. Gray costs what it costs (openWater.ts): a heart and the way back; Easy the way back.
 * Easy: the same asks, gaps narrower, stumps wider, one otter in the crux and its fifth stump holds, a heart by every flag.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Say, Setting } from './lay.ts';
import type { RingsRow } from '../ringsUp.ts';
import { SITTER_SEEN } from '../basketRow.ts';
import { DOT_LINES } from '../dotLinesData.ts';

/** the level's lines by their dotLinesData id (the lead's words, 12-23: a change is a text edit in that one row) */
export const LINE_IDS_61 = {
  bell: 'say.6-1.bell', gray: 'say.6-1.gray', rings: 'say.6-1.rings', swim: 'say.6-1.swim', dive: 'say.6-1.dive', good: 'say.6-1.good', leap: 'say.6-1.leap',
  sat: 'say.6-1.sat', mud: 'say.6-1.mud', feet: 'say.6-1.feet',
} as const;
const line = (id: string): string => {
  const r = DOT_LINES.find((q) => q[0] === id);
  if (!r?.[5]) throw new Error(`6-1: no line '${id}' in dotLinesData.ts`);
  return r[5];
};
export const LINES_61 = Object.fromEntries(Object.entries(LINE_IDS_61).map(([k, id]) => [k, line(id)])) as Record<keyof typeof LINE_IDS_61, string>;

/** the water's top, and its bed */
export const SEA = 1600, BED = SEA + 250;
/** the world ends a little under the sand and the view never looks past it: upright the gray under him is a quarter of the picture and not half (the lead, 12-23) */
const HEIGHT = BED + 40;
/** a petal floats this far over its floor (lay.ts PETAL_UP) */
const PETAL = 34;
type Pt = { x: number; floor: number };
type Root = { x0: number; x1: number; up: number };
const up = (u: number): number => SEA - u;
const at = (x: number, u: number): Pt => ({ x: Math.round(x), floor: up(u) });
const ground = (x0: number, x1: number, u: number): Floor => ({ x0, x1, y: up(u), style: 'moss_stone' });
const bough = (x0: number, x1: number, u: number): Floor => ({ ...ground(x0, x1, u), thin: 24 });
/** THE BOARDS: they go 1.1 s after his first step on them (the engine's own), all of one row at once */
const boards = (x0: number, x1: number, u: number): Floor => ({ ...bough(x0, x1, u), crumble: true, ...(x1 - x0 >= 140 ? { planks: true as const } : {}) });
const bed = (x0: number, x1: number): Floor => ({ x0, x1, y: BED });
/** one petal, its middle `over` px over a floor at height u */
const petal = (x: number, u: number, over = PETAL) => ({ x: Math.round(x), floor: Math.round(up(u) - (over - PETAL)), n: 1 });
/** the petals of a hop from height a to height b over a gap x0..x1: up, over, down */
const hop = (x0: number, x1: number, a: number, b: number) => { const w = x1 - x0, m = Math.max(a, b); return w < 120 ? [petal(x0 + w / 2, m, 100)] : [petal(x0 + w * 0.15, m, 80), petal(x0 + w * 0.5, m, 112), petal(x0 + w * 0.85, m, 80)]; };
/** a leap's top petal: his plain leap out of the water has it (petals at 140 were out of reach: flowerReach.test.ts) */
const LEAP = 125;
/** petals along a sine in or over the water: `n` of them, `every` px apart, `d(u)` px under its top */
const curve = (x0: number, n: number, every: number, d: (u: number) => number): Array<[number, number]> => Array.from({ length: n }, (_, i) => [x0 + i * every, Math.round(SEA + Math.min(d(i / (n - 1)), BED - SEA - 50))]);
/** THE GREAT ARCHES, four in the level and no two for the same thing (the lead, 12-23, READ-2's find 3): one he wades under, one he climbs over, two he swims through.
 *  An arch is a frame: both its feet end in something (the sea bed, a stump table), nothing he stands on is behind it, and no post before it. `w` wide, it is 0.628 of that tall */
const ARCH_TALL = 201 / 320;
const arch = (x: number, w = 470, deep = BED - SEA, flip = false): Pic => ({ n: 'root-arch', x: Math.round(x), b: SEA + deep + 6, w, flip });
/** THE STILTS that hold every high bough up, from its underside down to whatever stands under it, earth or water: nothing hangs in the air (the
 *  boards have none, at a glance: that is how they differ) */
const stilts = (floors: readonly Floor[]) => floors.filter((f) => f.thin === 24 && !f.crumble && f.y < SEA).flatMap((f) => (f.x1 - f.x0 > 260 ? [0.12, 0.5, 0.88] : [0.24, 0.76]).map((k, i) => {
  const x = Math.round(f.x0 + (f.x1 - f.x0) * k), under = floors.filter((q) => !q.thin && q.y > f.y + 24 && q.y < SEA && x > q.x0 - 10 && x < q.x1 + 10).map((q) => q.y);
  return { n: 'stilt' as const, x, b: f.y + 14, w: 16, foot: under.length ? Math.min(...under) + 6 : SEA + 26, v: (i % 2) as 0 | 1 };
}));
/** THE PLACES, so that every stretch can be named from one still (the lead, 12-23): pictures behind him, nothing in them touches him */
type Pic = NonNullable<NonNullable<Beat['water']>[number]['dress']>[number];
const reeds = (x: number, w: number, foot = -8, flip = false): Pic => ({ n: 'cattails', x: Math.round(x), b: up(foot), w, flip });
const pic = (n: 'mooring-post', x: number, u: number, w: number, flip = false): Pic => ({ n, x: Math.round(x), b: up(u), w, flip });
/** a post of the old boathouse from `u` over the water down into it, and a rope from one height to another */
const post = (x: number, u: number, w = 20): Pic => ({ n: 'stilt', x: Math.round(x), b: up(u), w, foot: SEA + 26 });
const rope = (x: number, top: number, low: number): Pic => ({ n: 'rope', x: Math.round(x), b: up(low), w: 8, top: up(top) });
/** (THE RHYTHM: a row's first one starts as he comes and he is past before it is up; `turn` brings the later ones up as a thumb that only runs on gets
 *  there, and a second of rings before that tells whoever looks. Laid evenly, a kid who never looked lost no more than one who did: the bots, 12-23) */
/** `n` roots `w` wide from x on, a gap `g` before each and after the last */
const row = (x: number, n: number, w: number, g: number, u: number): { roots: Root[]; gaps: number[]; end: number } => ({
  roots: Array.from({ length: n }, (_, i) => ({ x0: x + g + i * (w + g), x1: x + (i + 1) * (w + g), up: u })),
  gaps: Array.from({ length: n + 1 }, (_, i) => Math.round(x + g / 2 + i * (w + g))), end: x + n * (w + g) + g,
});

/** roots as wide as `ws` says with these gaps between them, one before the first and one after the last. AFTER A WIDE GAP A WIDE STUMP: two jumps carry
 *  him 270 to 300 px, so whoever takes them over a gap of 130 comes down past a stump of 90 (traced on the bots, 12-23): a trap, and no difficulty */
const uneven = (x: number, ws: readonly number[], gs: readonly number[], us: readonly number[]): { roots: Root[]; gaps: number[]; end: number } => {
  const roots: Root[] = [], gaps: number[] = [];
  let p = x;
  gs.forEach((g, i) => { gaps.push(Math.round(p + g / 2)); p += g; if (i < ws.length) { roots.push({ x0: p, x1: p + ws[i], up: us[i] }); p += ws[i]; } });
  return { roots, gaps, end: p };
};
/** the numbers the two settings differ in (and Easy has a stump more in three plain rows, 3, 6b and 6c, and no otter more: its gaps are so short that its quickest was under two minutes) */
export const EASE = {
  normal: { g: 146, first: 150, stump: 110, crux: { w: [100, 140, 118, 96, 150, 190], g: [96, 108, 142, 84, 78, 108, 100], every: 2.95, turn: 1.2, rings: 1, order: [4, 3], alone: [2], up: [22, 40, 22, 70, 24, 30] }, mud: 168 },
  easy: { g: 72, first: 110, stump: 140, crux: { w: [132, 140, 150, 140, 150, 190], g: [66, 72, 72, 72, 72, 66, 60], every: 3.4, turn: 3.4, rings: 1, order: [2], alone: [], up: [22, 22, 40, 22, 24, 40] }, mud: 120 },
} as const;
/** the boards of the fall: how long and how high they are (485: an upright phone shows about 430 under his feet, so nothing of the clear water); the ledge he drops onto them from,
 *  227 over them: whoever hears them creak and turns back cannot hop up again (a kid did, and stood over the hole: the bots, 12-23); their far end hangs from lianas, and whoever still flies past it comes down in the same clear water */
export const WALK = { long: 740, up: 485, ledge: 712 } as const;

export interface Marks61 { /** the soft wall of the brave way, its middle */ softWall: Pt; /** the stump the otter lands on (ENG-W6BASKET) */ sat: Root; /** the crux: the flag, its stumps and its gaps */ crux: { flag: number; roots: Root[]; gaps: number[]; end: number }; pools: Array<[number, number]>; /** the boards of the fall */ walk: [number, number]; second: [number, number]; /** the end: the last flag, the three walks, the claw root */ last: { flag: number; walks: Array<[number, number]>; claw: [number, number] }; exit: number }

function lay61(s: Setting): { layout: DirectLayout; marks: Marks61 } {
  const easy = s === 'easy', E = EASE[s], g = E.g;
  const beats: Beat[] = [];
  const gray = (x0: number, x1: number, roots?: Root[]) => ({ kind: 'gray' as const, x0, x1, y: SEA, bed: BED, ...(roots ? { roots } : {}) });
  const beat = (name: string, x0: number, x1: number, r: Partial<Beat>) => {
    // (Easy: a heart by every flag: just past it, or just before it where the ground ends)
    const hearts = [...(r.hearts ?? []), ...(easy ? (r.flags ?? []).map((q) => ({ x: q.x + ((r.floors ?? []).some((f) => f.y === q.floor && q.x >= f.x0 && q.x + 90 <= f.x1) ? 70 : -70), floor: q.floor })) : [])];
    beats.push({ name, x0, x1, ...r, ...(hearts.length ? { hearts } : {}) });
  };
  const dot = (x: number, text: string, more: Partial<Say> = {}): Say => ({ x, text, story: 'Dot', ...more });

  // 1 THE GATE. CLEAR WATER BEFORE ANY GRAY, on the only road: a sunken limb across it, knee deep, fish and sand far under it, in and out as he likes (the lead, 12-23: "blue is
  //   fine" before "gray is not", without a word). He wades here and never swims: his surprise is kept for the fall. Then up the root steps, and
  //   the high root starts with two gaps over more of it: a miss is a splash
  const KNEE = SEA + 40, DEEP = SEA + 200, clear = (x0: number, x1: number, fish: number, petals: Array<[number, number]>) => ({ kind: 'clear' as const, x0, x1, y: SEA, bed: DEEP, fish, petals });
  const knee = (x0: number, x1: number): Floor[] => [{ ...bough(x0, x1, SEA - KNEE) }, { x0, x1, y: DEEP }];
  const high = [bough(1270, 1480, 150), bough(1590, 1790, 150), bough(1900, 2220, 150), bough(2220 + (easy ? 60 : 90), 2560, 164), bough(2560 + E.first, 3140, 137)];
  beat('1 the gate', 0, 2100, {
    floors: [ground(0, 340, 60), ...knee(340, 830), ground(830, 1090, 60), ground(1090, 1270, 137), ...knee(1270, 1840), ground(1840, 2100, 60), ...high.slice(0, 4)],
    water: [clear(340, 830, 4, [[600, SEA + 4]]), clear(1270, 1840, 4, [[1535, SEA + 4], [1680, SEA + 4]])],
    bell: { x: 240, side: 1, birds: true },
    says: [dot(300, LINES_61.bell, { passX: 3600 })],
    petals: [petal(900, 60), petal(1080, 60, 90), petal(1180, 137), ...hop(1480, 1590, 150, 150), ...hop(1790, 1900, 150, 150), ],
  });
  // 2 THE HIGH ROOT, low enough that a phone held sideways shows the water under it: the first otter comes up right under his feet, and cannot reach him; the next
  //   comes up through the one gap in the root, and can (the lead, 12-23: a hard place early, one otter and one gap)
  beat('2 the high root', 2100, 3140, {
    floors: [high[4]], water: [gray(2100, 3140)],
    rings: [{ at: 2400, up: 'otter', high: 112 }, { at: 2560 + E.first / 2, up: 'otter', high: 270, every: 3, from: 430 }],
    flags: [at(2160, 150)],
    petals: [petal(2400, 164), petal(2800, 137), petal(3060, 137)],
  });
  // 3 THREE STUMPS. The first gray is narrow and a step down. Low: the stumps, rings in one gap at a time. High: wider leaps over the same gray, out of any otter's reach
  const s3 = 3900, r3 = row(s3, easy ? 4 : 3, E.stump, g, 22), e3 = r3.end;
  const up3 = [bough(s3 + 24, s3 + 144, 150), bough(s3 + 274, s3 + 390, 200), bough(s3 + 530, e3 + 40, 200)];
  beat('3 three stumps', 3140, e3, {
    floors: [ground(3140, 3360, 124), ground(3360, 3600, 100), ground(3666, s3, 60), bough(3210, 3350, 215), bough(3450, 3610, 262), ...up3],
    flags: [at(3460, 100)], water: [gray(3600, 3666), gray(s3, e3, r3.roots)], rings: [{ at: [r3.gaps[1], r3.gaps[3], r3.gaps[2]], up: 'otter', every: 3.6, turn: 1.2 }],
    // (every line whole before the next one: tools/inspect/linesSaid.ts 6-1, the lead's rule of 12-23. The bell's runs till here; this one is his gray, just before he hops over it; and the
    //  rings' line, which died with the otter's place as he ran on, comes on the stairs, after the three stumps where he has learned it)
    says: [{ x: 3680, text: LINES_61.gray, teach: true, warn: true, passX: 4950 }, dot(4960, LINES_61.rings, { passX: 6240 })],
    petals: [petal(3280, 215), petal(3400, 262, 80), petal(3530, 262), petal(s3 + 84, 150), petal(s3 + 335, 200), petal(e3 - 40, 200), petal(e3 + 40, 40)],
  });
  // 4 THE STAIRS: three steps up, gray in every gap and something in each, then a root to climb: the last water he sees before the boards is gray
  const b4 = e3 + 250, g4 = easy ? 68 : 98, H4 = [125, 213, 301], steps4: Floor[] = [], gaps4: Array<[number, number]> = [];
  let x4 = b4;
  for (const [i, u] of H4.entries()) { const w = i === 2 ? 260 : 190; gaps4.push([x4, x4 + g4]); steps4.push(ground(x4 + g4, x4 + g4 + w, u)); x4 += g4 + w; }
  const mid4 = gaps4.map(([p, q]) => Math.round((p + q) / 2)), P0 = x4 + 340, W0 = P0, W1 = W0 + WALK.long;
  beat('4 the stairs', e3, P0, {
    floors: [ground(e3, b4, 40), ...steps4, ground(x4, P0, WALK.ledge)], climbs: [{ x: x4 - 24, top: up(WALK.ledge), bottom: up(301) }], flags: [at(e3 + 110, 40), at(x4 + 242, WALK.ledge)], water: gaps4.map(([p, q]) => gray(p, q)),
    rings: [{ at: mid4[0], up: 'otter' }, { at: mid4[1], up: 'otter', high: 270 }, { at: mid4[2], up: 'otter', high: 290 }],
    petals: [...gaps4.map(([p, q], i) => petal((p + q) / 2, H4[i], 74)), petal(x4 - 24, 430, 0), petal(x4 - 24, 560, 0), petal(x4 + 70, WALK.ledge)],
  });
  // 5 THE FLOOR BREAKS. Nobody gets by: past the walk's far end it is the same clear water, whatever he does.
  //   Its near shore is a knee-deep shelf of sand: whoever runs back as the boards creak comes down in the clear water all the same.
  //   The first two seconds in the water are his alone: no petal and no card before the first curve but the swim's own, which waits on a thumb that does nothing.
  //   Then: an arch he swims through, a root to leap over, under another, the deep, the leaps, a second arch the other way round, out (5,230 px; it was 7,000, and the same arch three times)
  const P1 = P0 + 5230, D = P0;
  beat('5 the floor breaks', P0, P1, {
    // (the music sinks away as he steps off the ledge: the creak is all there is to hear; it is back once he swims)
    quiet: [{ x0: P0 - 40, x1: W1 - 40 }],
    floors: [boards(W0, W1, WALK.up), bed(P0, P1), { x0: P0, x1: P0 + 64, y: SEA + 28 }],
    water: [{
      kind: 'clear', x0: P0, x1: P1, y: SEA, bed: BED, fish: 8, roots: [{ x0: 2150 + D, x1: 2290 + D, up: 20 }, { x0: 2650 + D, x1: 2830 + D, up: 18 }, { x0: 3690 + D, x1: 3830 + D, up: 18 }],
      dress: [arch(1790 + D), arch(4640 + D, 430, BED - SEA, true)],
      petals: [
        ...curve(1150 + D, 4, 115, (u) => 14 + 130 * Math.sin((u * Math.PI) / 2)), ...curve(1720 + D, 2, 140, (u) => 120 + 60 * Math.sin(u * Math.PI)),
        ...curve(2090 + D, 3, 130, (u) => 10 - LEAP * Math.sin(u * Math.PI)), ...curve(2650 + D, 2, 170, (u) => 120 + 30 * Math.sin(u * Math.PI)),
        ...curve(3030 + D, 4, 170, (u) => 30 + 220 * Math.sin(u * Math.PI)), ...curve(3650 + D, 3, 120, (u) => 10 - LEAP * Math.sin(u * Math.PI)),
        ...curve(4555 + D, 3, 85, (u) => 90 + 80 * Math.sin(u * Math.PI)), ...curve(4890 + D, 3, 100, (u) => 10 - LEAP * Math.sin(u * Math.PI)),
      ],
    }],
    // (TWO RESTS IN THE LONG SWIM, each on a root's top he leaps over or climbs out on, clear water all round it: past the first arch, his first dive done; and past the deep, under
    //  the sleeper. Never over 2,300 px from one flag to the next: levels.test.ts, the lead 12-23. Whoever swims by under one has it too)
    flags: [{ ...at(2170 + D, 20), swim: true }, { ...at(3708 + D, 18), swim: true }],
    // (THE ONE JOKE OF THE LONG SWIM: an otter asleep on his back, a clam on his chest, over the deepest dive, so that he is looked at from below. He hurts nobody)
    naps: [{ x: 3330 + D }],
    // (over the boards, from the ledge: this way down)
    petals: [petal(W0 + 80, WALK.up, 90)],
    says: [
      { x: W1 + 260, text: LINES_61.swim, teach: true, does: 'swim', passX: 1230 + D }, { x: 1130 + D, text: LINES_61.dive, teach: true, does: 'dive', passX: 2130 + D },
      // (his line as he goes down under the root: held upright the card is up in the sky, and he is not; after his leap it lay on his head, READ-2)
      { x: 2900 + D, text: LINES_61.good, story: 'Pokey' }, { x: 3700 + D, text: LINES_61.leap, teach: true, does: 'leap', passX: 5000 + D },
    ],
  });
  // 6a THE ROOT HE CLIMBS OVER. Low: five stumps, an otter through each bend, and under the great arch. High: boards up to the arch's crown and down again, the arch's feet on two
  //   stump tables and no board across either. BOARDS ARE SAFE, ALWAYS: no otter in the level comes up as high as a board over it (READ-2's find 1; a test walks all of them)
  const a6 = P1 + 300, w6 = easy ? 190 : 160, n6 = 5, r6 = row(a6, n6, w6, g, 22), lows = r6.roots, e6 = r6.end, wall6 = e6 + 330;
  const c6at = (k: number) => (lows[k].x0 + lows[k].x1) / 2, over6 = Math.round((c6at(1) + c6at(2)) / 2), w6arch = Math.round((c6at(2) - c6at(1)) / 0.7), crown = Math.round(w6arch * ARCH_TALL) + 16; // (the root's crown closes over the board's underside: grown on, not put down)
  beat('6a the root he climbs over', P1, wall6 + 260, {
    floors: [ground(P1, a6, 50), bough(a6 - 10, a6 + 110, 128), bough(c6at(0) - 40, c6at(1) - 150, 208), bough(over6 - 100, over6 + 100, crown), bough(c6at(2) + 150, c6at(3) + 40, 208), bough(c6at(4) - 80, c6at(4) + 60, 150),
      ground(e6, wall6, 40), ground(wall6, wall6 + 260, 110), bough(e6, wall6 - 230, 186), bough(wall6 + 90, wall6 + 250, 230)],
    flags: [at(P1 + 200, 50), at(wall6 + 50, 110)], // A MOUND OF SOFT MUD on the road, somebody's lunch in it: through it in three scoops, or one hop over it; both can be seen (as a wall up to the board it held a child 9 s)
    digs: [{ id: 'lunch', kind: 'mound', x0: wall6 - 190, x1: wall6 - 100, top: up(130), floor: up(40), holds: 'lunch' }], water: [gray(a6, e6, lows)],
    rings: [{ at: [r6.gaps[1], r6.gaps[3]], turn: 0.9, up: 'otter', high: 150 }, { at: [r6.gaps[2], r6.gaps[4]], turn: 0.9, up: 'otter' }],
    petals: [petal(a6 + 50, 128), petal(c6at(0) + 30, 208), petal(c6at(3) - 20, 208), petal(c6at(4), 150), petal(e6 + 60, 40), petal(e6 + 150, 186), petal(wall6 + 170, 230)],
  });
  // 6b THE OTTER WHO SAT (ENG-W6BASKET's `sits`): rings before the FIRST stump, he leaps, misses, and lands on it, red. Pokey sees all of it from the bank, and Dot's line comes
  //   while he stands there: over the third stump her card lay on his leap between two otters (READ-2). No danger beside the joke: the row's own otters come after it
  const b6 = wall6 + 260, s6 = b6 + 230, q6 = row(s6, easy ? 6 : 5, E.stump, g + 4, 24), c6 = q6.end + 280;
  beat('6b the otter who sat', b6, q6.end, {
    floors: [ground(b6, s6, 60)], water: [gray(s6, q6.end, q6.roots)], rings: [{ at: [q6.gaps[2], q6.gaps[4]], turn: 0.6, up: 'otter' }],
    sits: [{ from: q6.gaps[0], stump: (q6.roots[0].x0 + q6.roots[0].x1) / 2, near: 1050, stay: 4.5 }], says: [dot(wall6 + 60, LINES_61.sat, { on: SITTER_SEEN, passX: q6.roots[1].x1 + 700 })],
    petals: [petal(q6.gaps[1], 24, 104), petal(q6.gaps[3], 24, 104), petal((q6.roots[4].x0 + q6.roots[4].x1) / 2, 24)],
  });
  // 6c TWO ROADS: low roots with otters, or up the step and over by the boughs, where a miss falls through to the gray.
  //   (The ground past them is 200 px longer than the boards: whoever ran off their end at 205 cleared it and came down in the next gap, 27 of 80 on Easy)
  const l6 = row(c6, easy ? 6 : 5, 100, g + 6, 20), f6 = l6.end, up6 = [bough(c6 + 20, c6 + 150, 145), bough(c6 + 280, c6 + 410, 215), bough(c6 + 550, c6 + 680, 240), bough(c6 + 820, f6 + 160, 205), bough(c6 + 180, c6 + 1070, 424)], g6 = easy ? 72 : 92;
  beat('6c two roads', q6.end, f6 + 1000, {
    floors: [ground(q6.end, c6, 60), ...up6, ground(f6, f6 + 360, 50), ground(f6 + 360 + g6, f6 + 660, 125), ground(f6 + 660 + g6, f6 + 1000, 200), bough(f6 + 400, f6 + 520, 262), bough(f6 + 620, f6 + 760, 300)],
    water: [gray(c6, f6, l6.roots), gray(f6 + 360, f6 + 360 + g6), gray(f6 + 660, f6 + 660 + g6)],
    rings: [{ at: [l6.gaps[1], l6.gaps[3], l6.gaps[5]], turn: 1.1, up: 'otter' }, { at: f6 + 660 + g6 / 2, up: 'otter' }], flags: [at(q6.end + 140, 60), at(f6 + 200, 50), at(f6 + 830, 200)],
    petals: [petal(c6 + 85, 145), petal(f6 + 40, 205), petal(f6 + 540, 125), petal(f6 + 460, 262), petal(f6 + 690, 300)],
  });
  // 7 BOARDS AGAIN, over water he can see to the bottom of: stand still and drop in, or run on along the bough and dive off its end
  const w7 = f6 + 1000, b7: [number, number] = [w7 + 100, w7 + 460], m7 = w7 + 1080;
  const roots7: Root[] = [{ x0: w7, x1: w7 + 90, up: 20 }, ...[330, 690].map((q) => ({ x0: w7 + q, x1: w7 + q + 140, up: 22 }))];
  // (112 up: a phone held sideways shows 235 px under his feet, so the heart 80 deep is in the picture in both shapes)
  const up7 = [bough(w7, b7[0], 112), boards(b7[0], b7[1], 112), bough(b7[1], b7[1] + 330, 112)];
  beat('7 boards again', w7, m7, {
    floors: [...up7, bed(w7, m7)],
    water: [{ kind: 'clear', x0: w7, x1: m7, y: SEA, bed: BED, fish: 4, roots: roots7, petals: [[-94, 84], [-46, 34], [46, 34], [94, 84]].map(([d, deep]): [number, number] => [Math.round(w7 + 210 + d), SEA + deep]) }],
    hearts: [{ x: w7 + 210, floor: SEA + 80 + 46 }],
    // (THE TREASURE UNDER THE BOARDS: a heart under a dome of petals, in clear water, straight under them, so that he stands still on purpose. No petal on the bough past them:
    //  nobody of 13 dropped in, they all ran on; DIRECT-57 and the lead, 12-23)
  });
  // 7b THE BLUE TURNS. A pool of its own: the mud sets out from its far end as he comes in at the near one (a front `from: 'right'` starts while he is short of its point: laid
  //   in the long pool it had been on its way since the boards, and was under him before Dot spoke; READ-2's find 2). Roots from the first yard, so it never turns under a leap he
  //   cannot finish; and a sunken limb lies under the
  //   first two gaps, as in his very first water, and ends before the gray meets him. THE GRAY COSTS WHEREVER HE IS IN IT OVER THE ANKLES (the lead's law, 12-23), on the limb too:
  //   it lies 40 deep, so whoever dawdles on it pays there as everywhere
  const M0 = m7 + 230, n7 = easy ? 6 : 5, mud7 = row(M0, n7, 140, E.mud, 22), e7 = mud7.end, knee7 = mud7.roots[1].x1;
  beat('7b the blue turns', m7, e7, {
    floors: [ground(m7, M0, 60), bed(M0, e7), bough(M0, knee7, SEA - KNEE)], flags: [at(m7 + 60, 60)],
    water: [{ kind: 'clear', x0: M0, x1: e7, y: SEA, bed: BED, fish: 3, mud: { from: 'right', at: e7 - 260 }, roots: mud7.roots, petals: mud7.gaps.slice(1, n7).map((x): [number, number] => [x, SEA - 126]) }],
    // (she speaks as the brown comes into an upright picture, not over blue water; DIRECT-63 read it as somebody new)
    says: [dot(M0 + 70, LINES_61.mud, { passX: M0 + 2600 })],
  });
  // 8 THE CRUX. In by two roads; the flag; six stumps and two otters, turn about: one in the gap past 2, one past 5, and 5 is one of the boards
  const i8 = row(e7 + 240, 5, 110, g, 22), k8 = i8.end, C = k8 + 330, x8 = uneven(C, E.crux.w, E.crux.g, E.crux.up), five = x8.roots[4];
  const up8 = [bough(e7 + 270, e7 + 390, 150), bough(e7 + 520, e7 + 640, 205), bough(e7 + 770, e7 + 900, 230), bough(e7 + 1040, k8 + 10, 140)]; // (low, and its end 320 px before the crossing: from a high one he glided over the flag)
  beat('8a the way in', e7, k8, {
    flags: [at(e7 + 60, 60)], // (the bank he gets out onto as the blue has turned)
    floors: [ground(e7, e7 + 240, 60), ...up8],
    water: [gray(e7 + 240, k8, i8.roots)], rings: [{ at: [i8.gaps[1], i8.gaps[3], i8.gaps[4]], turn: 1, up: 'otter', high: 104 }], petals: [petal(e7 + 175, 60), petal(e7 + 330, 150), petal(e7 + 888, 230), petal(k8 - 60, 140)],
  });
  beat('8b the crux', k8, x8.end, {
    floors: [ground(k8, C, 60), ...(easy ? [] : [boards(five.x0, five.x1, 24)])], flags: [at(C - 44, 60)], hearts: easy ? [] : [at(k8 + 150, 60)],
    water: [gray(C, x8.end, easy ? x8.roots : x8.roots.filter((q) => q !== five))],
    rings: [{ at: E.crux.order.map((k) => x8.gaps[k]), up: 'otter', every: E.crux.every, rings: E.crux.rings, turn: E.crux.turn, from: 700 }, ...E.crux.alone.map((k): RingsRow => ({ at: x8.gaps[k], up: 'otter', every: E.crux.every, from: 700 }))],
    // (THE PAIR past stumps 3 and 4, the lead 12-23: both in view from the MIDDLE of stump 3 on an upright phone, their turns apart so that both are
    //  down for one short moment. Stump 4 stands tall: a kid's double jump lands on it and does not sail over it)
    // (held upright the picture goes along the row once and back: both otters, before he sets off)
    lookAlong: [{ at: C - 44, floor: up(60), path: [[C + 400, up(120)], [C + 940, up(120)]], speed: 760 }],
    // (none past the second stump: a kid leapt twice for one and came down past the sixth. Nothing pulls his thumb in here: the bots, 12-23)
    petals: [0, 1].map((i) => petal(x8.gaps[i], 24, 104)),
  });
  // 9 THE FLOOR BREAKS, ONE LAST TIME (the lead, 12-23: the top of the level is its end). Two last gaps of gray, the flag; then three walks, each going as he is off it, over
  //   water he can see to the bottom of; off the last one he glides, a claw root takes hold of him, he creeps round its end and up; the door. Whoever falls loses the glory and no
  //   heart: he swims, and climbs the steps to the same door
  const z = x8.end, g9 = easy ? 66 : 80, L9 = z + 460 + 2 * g9, B9 = L9 + 290, span = easy ? 260 : 290, hop9 = easy ? 60 : 80, lip9 = B9 + 3 * span + 2 * hop9, c9 = lip9 + (easy ? 226 : 230), k9 = c9 + 230, d9 = k9 + 170, end = d9 + 620;
  // (whoever hops back onto the bank and sees the first walk go has a step and a shelf down to the water: he is shown the way, he need not leap into a hole)
  const walks9 = [0, 1, 2].map((i): [number, number] => [B9 + i * (span + hop9), B9 + i * (span + hop9) + span]); // (a hop from each to the next, and NOTHING between them stays: a kid hopped back onto a stand that did, and stood over the hole for 20 s)
  beat('9 the floor breaks once more', z, end, {
    floors: [ground(z, z + 260, 60), ground(z + 260 + g9, z + 460 + g9, 140), ground(L9, B9, 225), ...walks9.map(([a, b]) => boards(a, b, 225)),
      bed(B9 + 84, k9 - 100), ground(B9, B9 + 84, 118), { x0: B9 + 84, x1: B9 + 190, y: SEA + 28 }, ground(k9 - 100, k9 - 20, 40), ground(k9 - 20, k9 + 70, 130), ground(k9 + 70, d9, 212), ground(d9, end, 290)],
    water: [gray(z + 260, z + 260 + g9), gray(z + 460 + g9, L9), { kind: 'clear', x0: B9 + 84, x1: k9 - 100, y: SEA, bed: BED, fish: 5 }],
    stiltRoots: [{ x: c9 - 22, w: 72 }], clawRoots: [{ x0: c9, x1: k9, y: up(290), roll: true, catch: true, round: 'right', grows: 'left' }],
    // (the second on the steps up out of the water, for whoever fell and swam)
    flags: [at(L9 + 80, 225), at(k9 + 25, 130)], says: [dot(d9 + 60, LINES_61.feet)],
    petals: [petal(z + 130, 60), petal(z + 360 + g9, 140), petal(L9 + 200, 225), ...walks9.map(([a, b]) => petal((a + b) / 2, 225, 70)), petal(d9 + 60, 290), petal(d9 + 150, 290)],
  });
  // THE PLACES. The arch he wades under; the great root he climbs over (6a); the reeds (6b); the old boathouse (6c: its posts and roof beam still stand, its ropes hang); reeds
  // again (8a); the bare water of the crux, and nothing in it; the claw root before the door
  const put = (name: string, ...pics: Pic[]) => { const w = beats.find((b) => b.name.startsWith(name))!.water![0] as { dress?: readonly Pic[] }; w.dress = [...(w.dress ?? []), ...pics]; };
  put('1', arch(585, 450, DEEP - SEA), reeds(1318, 90, -30), reeds(1790, 100, -30, true));
  put('2', reeds(2150, 120), reeds(3090, 130, -8, true));
  put('6a', { ...arch(over6, w6arch), b: up(16) });
  put('6b', ...q6.gaps.flatMap((x, i) => [reeds(x - 34, 118 + (i % 3) * 16, -10, i % 2 === 0), ...(i % 2 ? [reeds(x + 60, 96, -10)] : [])]));
  put('6c', post(c6 + 200, 420), post(c6 + 480, 420), post(c6 + 760, 420), post(c6 + 1040, 420), rope(c6 + 260, 400, 300), rope(c6 + 700, 400, 270), rope(c6 + 980, 400, 310), pic('mooring-post', c6 - 60, 60, 74), pic('mooring-post', f6 + 60, 50, 74, true));
  put('8a', reeds(i8.gaps[0] - 10, 124), reeds(i8.gaps[2] + 8, 110, -8, true), reeds(i8.gaps[5] + 4, 130, -8, true));
  // (each beat's stilts on the water nearest it: a water row's dress is drawn wherever it stands)
  // (the board on the great root's crown lies on the root: no posts)
  const every = beats.flatMap((b) => b.floors ?? []).filter((f) => f.x0 !== over6 - 100);
  for (const b of beats) {
    const own = stilts(every).filter((q) => q.x >= b.x0 && q.x < b.x1), wet = b.water?.[0] ?? beats.find((q) => q.water)!.water![0];
    if (own.length) (wet as { dress?: typeof wet.dress }).dress = [...(wet.dress ?? []), ...own];
  }
  return {
    layout: { width: end, height: HEIGHT, spawn: at(160, 60), exit: at(end - 170, 290), beats },
    marks: { softWall: at(wall6 - 145, 40), sat: q6.roots[0], crux: { flag: C - 44, roots: x8.roots, gaps: x8.gaps, end: x8.end }, pools: [[P0, P1], [w7, m7], [M0, e7], [B9 + 84, k9 - 100]], walk: [W0, W1], second: b7, last: { flag: L9 + 80, walks: walks9, claw: [c9, k9] }, exit: end - 170 },
  };
}
export const build61 = (s: Setting): DirectLayout => lay61(s).layout;
export const MARKS_61 = { normal: lay61('normal').marks, easy: lay61('easy').marks } as const;
export const LEVEL_61: DirectLevel = { id: '6-1', layouts: [{ normal: build61('normal'), easy: build61('easy') }] };
