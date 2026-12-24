/**
 * beam — A PLAIN BEAM THAT STOPS HIS HEAD (7-2's stairs behind the wall, and the wall over its doorways; ENG-W6LIGHTS, asked for by DIRECT-52): any width, no face, it never opens. He stands and
 * walks on it as on any floor; from under it his head stops, always. Its end is an end: walking off it he falls past, and up beside it he goes by. The hold is ceilingStone.ts holdUnder. Pure
 * rules: run by pieces/beamPiece.ts, laid by direct/lay.ts Beat.beams. No stage, no x of its own.
 */
import type { Slab } from './ceilingStone.ts';

/** from x0 to x1, its top at `y` (what he stands on), `thick` px deep (unset: 24; as deep as a wall over a doorway) */
export interface BeamRow { x0: number; x1: number; y: number; thick?: number; /** (ENG-W6MUD) laid of old court wall, stone by stone (courtWall.ts): looks only */ stone?: 'court' }
export const BEAM = { thick: 24, thin: 16, deep: 900, narrow: 24, /** so much room under it, or his head is at it before he hops */ room: 100, /** a knock is heard no more often than this (s) */ again: 0.2 } as const;
export const thickOf = (r: BeamRow): number => r.thick ?? BEAM.thick;
/** the beams as one storey holds him: of one height and depth, together, so that two end to end are one */
export function beamSlabs(rows: readonly BeamRow[]): Array<{ y: number; thick: number; slabs: Slab[] }> {
  const out: Array<{ y: number; thick: number; slabs: Slab[] }> = [];
  rows.forEach((r, i) => { const thick = thickOf(r), at = out.find((q) => q.y === r.y && q.thick === thick), s = { x0: r.x0, x1: r.x1, of: i }; if (at) at.slabs.push(s); else out.push({ y: r.y, thick, slabs: [s] }); });
  return out;
}

/** what is wrong with a beam, in words (direct/lay.ts throws them): `tops`, everything else he can stand on */
export function beamFaults(r: BeamRow, tops: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], thick = thickOf(r), at = `the beam at x ${r.x0} to ${r.x1}, y ${r.y}`, foot = r.y + thick;
  if (!(r.x1 - r.x0 >= BEAM.narrow)) bad.push(`${at}: ${r.x1 - r.x0} wide: ${BEAM.narrow} at the least`);
  if (!(thick >= BEAM.thin && thick <= BEAM.deep)) bad.push(`${at}: ${thick} thick: ${BEAM.thin} to ${BEAM.deep}`);
  for (const q of tops) if (q.x0 < r.x1 - 1 && q.x1 > r.x0 + 1) {
    if (q.y > foot && q.y - foot < BEAM.room) bad.push(`${at}: ${Math.round(q.y - foot)} px of room between it and the floor at y ${q.y} (x ${q.x0} to ${q.x1}): his head is at it before he hops (${BEAM.room} at the least)`);
    // (one at the very same height may run over it: from under it the beam holds him all the same)
    else if (q.y > r.y + 0.5 && q.y <= foot) bad.push(`${at}: another floor lies in it, at y ${q.y} (x ${q.x0} to ${q.x1}): he could get up on it from under the beam`);
  }
  return bad;
}
