/**
 * stonePrints — PRINTS OF STONE FEET IN THE DUST (7-5's second reading, any floor of World 7; ENG-W6LEAF, after ENG-W6BASKET's first version; w7-5-shared.md, SCOUT-W7): the wind through a
 * window has blown everybody's feet clean, so feet tell nothing here. But one of them went to look out and walked back, and the floor remembers it: a pair that stands under the window, a pair
 * that has turned round, and the way he went from there. Whoever follows them comes to the one who wakes. A bare stretch keeps none. Pokey leaves none, and nothing asks a rule of them: they
 * are only to be read. A level lays one row for a whole trail (direct/lay.ts Beat.stonePrints); pieces/stonePrintsPiece.ts shows it. No stage id or x of its own.
 */
import type { SentryRow } from './sentryMan.ts';

/** a foot is so long, and his next one so much further on (px): the stride he walks with (sentryArt.ts), so that they are his */
export const STONE_PRINT = { long: 34, step: 52, /** three pairs at the least, or nobody sees which way they go */ least: 140, /** he stands at their end, no further off than this */ ends: 110 } as const;
/** `stretches`: from where to where, the way he went (to under from: to the left), all on one floor; `window`: the middle of the one he looked out of, before the first of them */
export interface StonePrints { floor: number; window?: number; stretches: ReadonlyArray<readonly [number, number]> }
/** one print: its middle, the way its toes point (0: to the wall, he stands and looks out), and whether it is the foot nearer to us */
export interface StoneFoot { x: number; way: -1 | 0 | 1; near: boolean }

/** the feet of one stretch, in the order he set them */
export function feetOf([from, to]: readonly [number, number]): StoneFoot[] {
  const way = to < from ? -1 : 1, half = STONE_PRINT.long / 2, n = Math.floor((Math.abs(to - from) - STONE_PRINT.long) / STONE_PRINT.step);
  return Array.from({ length: Math.max(0, n + 1) }, (_, i) => ({ x: from + way * (half + i * STONE_PRINT.step), way, near: i % 2 === 0 }));
}
/** under the window: he stood, and he turned round toward where he went */
export function feetAtWindow(p: StonePrints): StoneFoot[] {
  if (p.window === undefined) return [];
  const way = p.stretches[0][1] < p.stretches[0][0] ? -1 : 1, x = p.window - way * 14;
  return [{ x: x - 10, way: 0, near: false }, { x: x + 10, way: 0, near: false }, { x: x + way * 2, way, near: true }];
}

/** what is wrong with a trail, in words (direct/lay.ts throws them); [] when it is right. `rows`: who stands in the hall */
export function stonePrintFaults(prints: readonly StonePrints[], rows: readonly SentryRow[], floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [];
  for (const p of prints) {
    if (!p.stretches.length) { bad.push(`the prints on the floor at y ${p.floor}: no stretch of them`); continue; }
    const way = p.stretches[0][1] < p.stretches[0][0] ? -1 : 1, whole = `the prints from x ${p.stretches[0][0]}`;
    p.stretches.forEach(([from, to], i) => {
      const name = `the prints from x ${from} to ${to}`, a = Math.min(from, to), b = Math.max(from, to), next = p.stretches[i + 1];
      if (b - a < STONE_PRINT.least) bad.push(`${name}: ${b - a} px long: ${STONE_PRINT.least} or more, or nobody sees which way they go`);
      if ((to < from ? -1 : 1) !== way || (next && (next[0] - to) * way < 0)) bad.push(`${name}: he turned back on his way: each stretch goes on where the last one ended`);
      for (let x = a; x <= b; x += 10) if (!floors.some((q) => Math.abs(q.y - p.floor) < 1 && q.x0 <= x && q.x1 >= x)) { bad.push(`${name}: no floor under them at x ${x}, y ${p.floor}`); break; }
      for (const r of rows) if (r.dust && !r.swept && Math.abs(r.floor - p.floor) < 1 && r.x > a - 40 && r.x < b + 40) bad.push(`${name}: they run through the dust of the sentry at x ${r.x}: it would lie on them (\`swept\`)`);
    });
    if (p.window !== undefined && ((p.stretches[0][0] - p.window) * way < 0 || Math.abs(p.stretches[0][0] - p.window) > 90)) bad.push(`${whole}: the window at x ${p.window} is not where they begin (90 px at the most)`);
    const end = p.stretches[p.stretches.length - 1][1];
    if (!rows.some((r) => !r.dust && r.comes && Math.abs(r.floor - p.floor) < 1 && (r.x - end) * way >= 0 && Math.abs(r.x - end) <= STONE_PRINT.ends)) bad.push(`${whole}: nobody who wakes stands at their end, x ${end} (${STONE_PRINT.ends} px at the most)`);
  }
  return bad;
}
