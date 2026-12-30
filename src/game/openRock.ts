/**
 * WORLD 9'S OPEN ROCK, IN EVERY LEVEL LAID NEW (ENG-W6LEAF, for the lead, 12-27): it stands in the sun over deep places. Three things of the shared drawing were made for soil in the woods and showed here as cuts:
 *   a low place between two rocks was shaded as a pit (protoArt.ts pitsOf): a gray box with a ruler line on top
 *   a rock's left side was a wall's picture hung 14 px out of it, its own end a straight cut (protoArt.ts bankOpen): both sides are torn rock now
 *   the painted hills ended over a deep place in a flat brown band: they go down as far as the lowest ground in sight (hillsFoot; scenery.ts letBackdropDown)
 * A level has them by being World 9's and laid (stage.direct): it need not know of them. The shipped levels of the old generator are not laid, so nothing of theirs moves (openRock.test.ts).
 */
import { COLUMN_SIDE } from './columnSideData.ts';

export const isOpenRock = (world: number, stage: { direct?: true }): boolean => world === 9 && !!stage.direct;

let open = false;
/** as a stage starts (the engine) */
export function setOpenRock(on: boolean): void { open = on; sides = false; }
export const openRock = (): boolean => open;
let sides = false;
/** whether any of the stage's rocks hangs so that its side is seen in columns (protoArt.ts hangsInColumns): only then is their picture fetched. Two of World 9's levels have such a rock, and nine of them asked for it (12-30) */
export function setRockSides(on: boolean): void { sides = on; }
export const rockSides = (): boolean => open && sides;

/** `under`: so far under the ground's line the hills' foot goes, so that no torn edge shows it (px); `ahead`: ground still so far out at the side has them begin to come down, so that they are there as it comes in (px) */
export const HILLS = { under: 14, ahead: 420, /** what is thicker than this (px) is ground: no roof, no ledge, no belly */ thick: 340, /** a gap in the ground wider than this (px) is seen through to the foot of the view */ gap: 6 } as const;
interface Rock { x: number; y: number; width: number; height: number; broken?: boolean }
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** where the hills' foot is to be in a view `w` x `h` at x, y (px from its top): on the lowest ground in sight, never over `foot`, where it lies by itself, nor under the view's own foot. Worked out anew each
 *  frame from where the view is, with nothing that lags behind him: high up, for seconds, the foot was in sight and the smeared rows under it (READ-2, 12-27) */
export function hillsFoot(rocks: readonly Rock[], x: number, y: number, w: number, h: number, foot: number): number {
  let low = foot, to = x - HILLS.ahead; const on: Rock[] = [];
  for (const q of rocks) if (q.height > HILLS.thick && !q.broken && q.x < x + w + HILLS.ahead && q.x + q.width > x - HILLS.ahead) on.push(q);
  on.sort((a, b) => a.x - b.x);
  /** (a stretch of the world whose ground, or whose emptiness, is seen down to `at`) */
  const seen = (x0: number, x1: number, at: number) => { const off = Math.max(0, x0 - (x + w), x - x1); low = Math.max(low, foot + (Math.min(h, at) - foot) * ease(1 - off / HILLS.ahead)); };
  for (const q of on) { if (q.x > to + HILLS.gap) seen(to, q.x, h); if (q.x + q.width > to) { seen(Math.max(q.x, to), q.x + q.width, q.y - y + HILLS.under); to = q.x + q.width; } }
  if (to < x + w + HILLS.ahead - HILLS.gap) seen(to, x + w + HILLS.ahead, h);
  return low;
}

/** the underside of a rock that hangs over the way, from `x0` to `x1` (left to right), never lower than `edge` says: basalt's columns, broken off at their own heights, each with its two corners cut. (It was the
 *  turf's soft lower side, hung in slices: a smear under stone; READ-2, 12-27.) `seams`: where a column stands beside the next, from its foot up */
export function brokenColumns(x0: number, x1: number, edge: (x: number) => number): { line: Array<[number, number]>; seams: Array<{ x: number; y: number; up: number }> } {
  const line: Array<[number, number]> = [], seams: Array<{ x: number; y: number; up: number }> = [], of = (n: number, k: number) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  let a = x0, last = Infinity;
  for (let n = Math.floor(x0 / 7); a < x1 - 1; n++) {
    const wide = 30 + 30 * of(n, 1), b = x1 - (a + wide) < 22 ? x1 : a + wide, cut = Math.min(9, (b - a) / 4);
    let y = Math.min(edge(a), edge((a + b) / 2), edge(b)) - 24 * of(n, 2); if (Math.abs(y - last) < 5) y -= 8;
    line.push([a, y - cut * 0.8], [a + cut, y], [b - cut * 1.4, y - 1.5], [b, y - cut * 0.9]);
    if (n && a > x0) seams.push({ x: a, y: Math.max(last, y) - cut, up: 34 + 40 * of(n, 3) });
    a = b; last = y;
  }
  return { line, seams };
}

/** THE SIDE of a rock that hangs over the way, in columns too, each standing its own way out (ART-W6, 12-28: it was a smooth wave cut through the stone). From `top` to `foot`; `d`: 1 for its left side at x, -1 for its
 *  right one. `line`: the rock's edge from the top down and round the foot of the last column, to where the underside goes on; `pics`: what of the ground's sheet stands there, from the top down (rows of the sheet) */
export interface HangSide { x: number; d: 1 | -1; line: Array<[number, number]>; to: number; pics: Array<{ sx: number; sy: number; sh: number; y: number }> }
/** a rock from this height on (px) has them: a ledge's side is its painted end */
export const HANGS = 420;
export function hangSide(x: number, d: 1 | -1, top: number, foot: number, which: number): HangSide {
  const S = COLUMN_SIDE, k = S.scale, f = S.feet[which % S.feet.length], y1 = foot - 8 - 20 * (which % 2), y0 = y1 - f.h * k, H = S.strip.h, line: Array<[number, number]> = [], pics: HangSide['pics'] = [{ sx: f.x, sy: f.y, sh: f.h, y: y0 }];
  // (up from the foot, the strip's rows over `phase` first, then whole ones)
  for (let y = y0, upto: number = f.phase; y > top; ) { const h = Math.min(upto, Math.ceil((y - top) / k)); y -= h * k; if (h) pics.unshift({ sx: S.strip.x, sy: S.strip.y + upto - h, sh: h, y }); upto = H; if (h) line.unshift(...S.strip.edge.filter(([, v]) => v >= pics[0].sy - S.strip.y && v < pics[0].sy - S.strip.y + h).map(([u, v]): [number, number] => [x + d * u * k, y + (v - (pics[0].sy - S.strip.y)) * k])); }
  line.push(...f.edge.map(([u, v]): [number, number] => [x + d * u * k, y0 + v * k]));
  const a = f.in, b = f.in + f.wide; line.push([x + d * (a + f.wide * 0.45) * k, y1 - 5 * k], [x + d * (b - 17) * k, y1 - k], [x + d * b * k, y1 - 15 * k]);
  return { x, d, line, to: x + d * b * k, pics };
}

/** so much higher (px) the view stands at x, sideways, in a level that says so (direct/lay.ts landUp): eased in and out over 200 px at both ends of each stretch, and never so much that he himself goes out below (LAND_FEET: how far down the view his feet may stand) */
export const LAND_FEET = 0.84;
export function landUpAt(rows: ReadonlyArray<{ x0: number; x1: number; up: number }>, x: number): number {
  let up = 0; for (const q of rows) up = Math.max(up, q.up * ease(Math.min(x - q.x0, q.x1 - x) / 200)); return up;
}
