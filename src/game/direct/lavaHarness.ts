/**
 * THE CRUST as a toy (flipStep.ts, pieces/flipPiece.ts; World 9, 9-5 in gray; ENG-W5H): `window.__play('9-95')`, DEV only; python3 tools/testlink/build.py --toy w95. In no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A wall is drawn as text, its top row first; two letters across is one step: `#` red, `o` black, `^` its foot,
 * `*` its way out. Each wall's foot is the last one's way out.
 */
import { BOULDER, FLIP, type FlipRow } from '../flipStep.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const LAVA_TOY = '9-95';
/** the same in its paint, at noon (ART-W6; crustPaint.ts): a number of its own, so the gray one stays gray */
export const LAVA_PAINT_TOY = '9-97';
/** THE WALLS, from the bottom up, drawn as tools/engine/flipwall.mjs reads them: `o` red, `b` black, `S` he begins on it, `B` the boulder comes down on it, `2` the second one, `x` only the boulder can reach it; and `^`
 *  the ground at the first one's foot. `jump` is SCOUT-W7's. `hunt`: the boulder's first hop is onto a step that was black, straight down to him; it can be done without the jump, however he has colored it.
 *  `lead`: all of it black but the one he cannot reach; in every short way the boulder's landing on that one is the end. `five`: the hop everybody makes first, up to the right, costs nine; left first, and it is five */
export const WALLS95 = {
  // (up, up, and then the only one left lies slantwise below him: there he learns that a flick goes down too. DIRECT-62 found that by luck; the lead, 12-30)
  three: ['  o ', ' o o', '^   '],
  five: ['....o', '.o.o.', 'o.o..', '.S...'],
  // (Q*bert's own shape, small: eight landings for who sees it, twelve for who goes up on the wrong side)
  peak: ['..o..', '.o.o.', 'o.o.o', '...S.'],
  hunt: ['o...B', '.o.b.', 'o.o.b', '...S.'],
  jump: ['o.o.o', '.B.S.', 'o.o.o'],
  // (before the next one, small: the one step he can turn lies to the right, and there it comes straight at him and undoes it; only if he goes back from there does what comes after him turn the one he can't. So nobody has it by luck: DIRECT-62 had, 12-30. READ-2 tried the next three times and did not see it: show it on a small one first; SCOUT-W7, 12-29: let me choose)
  shown: ['b.o.', '.S.B', '..x.'],
  lead: ['...B.b', 'b.S.b.', '.b.x..'],
  two: ['B.o.o.2', '.o.S.o.', '..o.o..'],
  // (Easy: the second lies asleep already, where a child's first hop goes; the lead, 12-30)
  nap: ['B.o.2..', '.o.S.o.', '..o.o..'],
} as const;
export type Wall95 = keyof typeof WALLS95;
/** a far step lies this much lower than its place in the wall (px): out of his reach, and seen to be */
const LOWER = 78;
/** the lava, so far under a wall's lowest step (px) */
const DEEP = 78;
/** a wall from its picture: `^` or `S` at (x, y) */
export function wallOf(pic: readonly string[], x: number, y: number, o: Partial<FlipRow> = {}): FlipRow {
  let r0 = 0, c0 = 0;
  pic.forEach((l, r) => { const c = [...l].findIndex((ch) => ch === '^' || ch === 'S'); if (c >= 0) { r0 = r; c0 = c; } });
  const at = (r: number, c: number) => ({ x: x + (c - c0) * FLIP.dx, y: y + (r - r0) * FLIP.dy });
  const steps: FlipRow['steps'] = [], black: number[] = [], far: number[] = [], more: Partial<FlipRow> = {};
  for (let r = pic.length - 1; r >= 0; r--) [...pic[r]].forEach((ch, c) => {
    if (ch === '*') more.out = at(r, c);
    if (!'obSB2x'.includes(ch)) return;
    if (ch === 'b') black.push(steps.length);
    if (ch === 'S') more.start = steps.length;
    if (ch === 'B') more.boulder = steps.length;
    if (ch === '2') more.boulder2 = steps.length;
    if (ch === 'x') far.push(steps.length);
    const q = at(r, c); steps.push(ch === 'x' ? { x: q.x, y: q.y + LOWER } : q);
  });
  const low = Math.max(y, ...steps.map((q) => q.y));
  return { steps, foot: { x, y }, bed: low + (more.start === undefined ? 120 : DEEP), ...(more.start === undefined ? {} : { lava: true as const }), ...(black.length ? { black } : {}), ...(far.length ? { far } : {}), ...more, ...o };
}
/** the last: two steps, then none. What has come after him all day comes down behind him, on the middle one, and sits there: nobody loses a heart before the end. The ledge hangs two steps over the middle one, and is a flick up to the left from the top of the boulder there: he turns round and jumps on what comes after him */
export function lastWall95(x = 0, y = 0): FlipRow {
  const steps = [0, 1, 2].map((i) => ({ x: x + i * FLIP.dx, y: y - i * FLIP.dy }));
  return { steps, foot: { x, y }, bed: y + DEEP, lava: true, start: 0, boulder: 1, short: 1, out: { x: steps[1].x - FLIP.dx, y: steps[1].y - BOULDER.top - BOULDER.up } };
}
/** a wall as the sketch lays it: the first with a boulder can be done without the jump, and the lizard's ledge is over it; the next asks for the jump, and Dot
 *  says it to who has lost two hearts there and not found it (the lead's words, 12-25) */
/** Dot, to who stands where it wants to come down, and stays (SCOUT-W7's words, 12-29) */
export const HUNG_95 = 'It wants your step!';
/** ... and to who has only a step below him left to turn: a flick goes slantwise down as it goes up */
export const SLANT_95 = 'Flick down and across. He hops down!';
/** ... as the first red step shivers under him; and at the first wall over lava, for the road and the wall before it are free (the lead, 12-30) */
export const LETS_95 = "It won't hold you long. Keep hopping!", COSTS_95 = 'From here, a fall costs a heart.';
const LEAD_95 = { after: 2, say: 'It hops after you. Lead it down there.', still: true } as const;
export const wall95 = (k: Wall95): FlipRow => {
  const r0 = wallOf(WALLS95[k], 0, 0), r: FlipRow = r0.boulder === undefined ? r0 : { ...r0, hung: HUNG_95 };
  if (k === 'hunt') { const b = r.steps[r.boulder!]; return { ...r, black: [...r.black!, r.boulder!], waits: true, free: 1, eases: [2, 4], show: { x: b.x - 134, y: b.y - 58 } }; }
  // (its outermost steps, left and right, hold him: there he waits for it)
  if (k === 'lead') { const X = r.steps.map((q) => q.x); return { ...r, black: [...r.black!, r.boulder!], eases: [2, 4], free: 1, tell: LEAD_95, holds: [X.indexOf(Math.min(...X)), X.indexOf(Math.max(...X))] }; }
  // (stone once they are black, but for the far one and the one between him and the boulder: that one it can undo)
  if (k === 'shown') { const B = r.steps[r.boulder!]; return { ...r, free: 1, eases: [2, 4], tell: LEAD_95, keeps: r.steps.map((_, i) => i).filter((i) => !r.far!.includes(i) && !(Math.abs(r.steps[i].x - B.x) === FLIP.dx && r.steps[i].y < B.y)) }; }
  // (the first loss at something new costs no heart: the lump at the fourth wall, the two of them here; the lead, 12-30: a child lost two at each)
  if (k === 'two') return { ...r, free: 1, eases: [2, 4] };
  if (k === 'nap') return { ...r, eases: [4, 6], naps: true };
  if (k === 'five') return { ...r, eases: [3, 5], slant: SLANT_95 };
  if (k === 'peak') return { ...r, eases: [3, 5] };
  // (these two only by time, and after many misses: that he may jump on it is his to find)
  return k === 'jump' ? { ...r, eases: [7, 9], tell: { after: 2, say: "It can't bite its own back!" } } : r;
};
export type Sketch95 = 'sketch' | Wall95 | 'last';
/** the sketch is all of them in their order; or the ground and one alone, to try it */
export function lavaToyLayout(_s: Setting, which: Sketch95 = 'sketch'): DirectLayout {
  const F = 4300, x = 1500, style = 'moss_stone' as const, first = { ...wallOf(WALLS95.three, x, F), bed: F };
  const all = [first, ...(['five', 'hunt', 'jump', 'lead'] as const).map((k) => wall95(k)), lastWall95()];
  const flips = which === 'sketch' ? all : which === 'three' ? [first, all[5]] : which === 'last' ? [first, all[5]] : [first, wall95(which), all[5]];
  return {
    width: 3000, height: F + 500, gray: true, endsSelf: true, spawn: { x: x - 300, floor: F }, exit: { x, floor: F - 3200 },
    beats: [{ name: 'the steps', x0: 0, x1: 3000, floors: [{ x0: 0, x1: 3000, y: F, style }], flips }],
  };
}
export const lavaPaintLayout = (s: Setting, which: Sketch95 = 'sketch'): DirectLayout => { const { gray: _gray, ...l } = lavaToyLayout(s, which); return { ...l, lean: true as const }; };
