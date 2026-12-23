/**
 * footprints — HIS FOOTPRINTS (World 6; ENG-W6MUD), one row for any level: in a stretch of wet mud each step he takes on the floor leaves his small claw
 * print, and it stays; swimming home over it, he sees them lead back to the door. One picture, laid where he really stepped; a place he has stepped on
 * keeps its first print, so they show the way OUT, whichever way he walks it later. What a floor can hold is fixed by how long it is (one a step);
 * what is drawn is what the screen shows. A fall leaves them; a new start of the level is smooth again.
 * A level lays rows (direct/lay.ts Beat.prints); pieces/footprintsPiece.ts runs them; the picture is mudArt.ts `print`. No stage id or x of its own.
 */
import type { Platform } from './types.ts';

export interface PrintRow {
  x0: number;
  x1: number;
  /** only on floors whose top is between these (unset: any) */
  y0?: number;
  y1?: number;
}
/** a step (px): his walk's; how far under the floor's top his left and his right print lie; how far in from a floor's end they stop */
export const PRINT = { step: 36, near: 5, far: 11, end: 14 } as const;

/** may this floor keep prints for these rows, at x */
export const printsAt = (rows: readonly PrintRow[], p: Platform, x: number): boolean =>
  p.type === 'solid' && !p.broken && !p.mud && x > p.x + PRINT.end && x < p.x + p.width - PRINT.end && rows.some((r) => x >= r.x0 && x <= r.x1 && p.y >= (r.y0 ?? -Infinity) && p.y <= (r.y1 ?? Infinity));

/** one floor's prints: a cell a step along it. `x`: where in the floor (NaN: none), `way`: the way he went */
export interface Trail { floor: Platform; x: Float32Array; way: Int8Array }
export const newTrail = (floor: Platform): Trail => { const n = Math.ceil(floor.width / PRINT.step); return { floor, x: new Float32Array(n).fill(NaN), way: new Int8Array(n) }; };
/** a foot down at x: true if it left a print (its cell was still smooth) */
export function tread(t: Trail, x: number, way: 1 | -1): boolean {
  const u = x - t.floor.x, i = Math.floor(u / PRINT.step);
  if (i < 0 || i >= t.way.length || t.way[i] !== 0) return false;
  t.x[i] = u; t.way[i] = way;
  return true;
}

/** what is wrong with a level's rows, in words (direct/lay.ts throws them); [] when they are right */
export function printFaults(rows: readonly PrintRow[], platforms: readonly Platform[], width: number): string[] {
  const bad: string[] = [];
  for (const r of rows) {
    const name = `footprints at x ${r.x0}-${r.x1}`;
    if (!(r.x1 > r.x0) || r.x0 < 0 || r.x1 > width) bad.push(`${name} run out of the level`);
    else if (!platforms.some((p) => p.width > 2 * PRINT.end && printsAt([r], p, Math.max(p.x + PRINT.end + 1, Math.min(p.x + p.width - PRINT.end - 1, (r.x0 + r.x1) / 2))))) bad.push(`${name}: no firm floor there${r.y0 !== undefined || r.y1 !== undefined ? ` between y ${r.y0 ?? '-'} and ${r.y1 ?? '-'}` : ''} to keep them`);
  }
  return bad;
}
