/**
 * DIG, THEN WALK WHAT YOU DUG (7-6; ENG-W6LIGHTS with ENG-W7DIG): a carving that is dug (pictures/dig.ts) and the hall it is a picture of (dugHall.ts). The hall's door and its hard rock are
 * READ from the carving, never typed twice. A level lays, in one beat (dugHarness.ts joinLayout is one whole):
 *   dug:      { x0, y, rows: wholeHall(9, 8), falls: fallsOf('dig-deep', [null, 'petal', ...]) }
 *   pictures: [{ x: x0 + 160, floor: y, kind: 'dig-deep', hall: true }]        the carving hangs over the sill: he stands there as he digs
 */
import { BAY, SILL, type DugFalls, type DugHall } from './dugHall.ts';
import { DigGame } from './pictures/dig.ts';
import { PICTURE_KINDS } from './pictures/kinds.ts';
import type { PictureRow } from './pieces/picturePiece.ts';

/** the dug carving of this name, or none */
const digOf = (kind: string): DigGame | null => { const g = (PICTURE_KINDS[kind]?.make(1) as { game?: unknown } | undefined)?.game; return g instanceof DigGame ? g : null; };
/** the hall a carving is a picture of: whole, with no dig yet; its door the hollow beside the face, its rock what cannot be dug */
export function fallsOf(kind: string, stands?: DugFalls['stands']): DugFalls {
  const g = digOf(kind), d = g?.door;
  if (!g || !d) throw new Error(`the hall of '${kind}': no carving that is dug, with a face and a hollow beside it to be the door`);
  return { door: { c: d.x, r: d.y }, rock: [...g.rock].flatMap((v, i) => (v ? [{ x: i % g.cols, y: Math.floor(i / g.cols) }] : [])), ...(stands ? { stands } : {}) };
}
/** what is wrong with a carving and the hall it stands in, in words (direct/lay.ts throws them) */
export function joinFaults(rows: readonly PictureRow[], h: DugHall | undefined): string[] {
  const bad: string[] = [], his = rows.filter((r) => r.hall);
  if (his.length > 1) bad.push('two carvings for one hall');
  for (const r of his) {
    const name = `the carving '${r.kind}' at x ${r.x}`, f = h?.falls;
    if (!h || !f) { bad.push(`${name}: no hall that falls stands there (Beat.dug, falls)`); continue; }
    if (f.squares) bad.push(`${name}: its hall has its squares already: leave them out, he digs them`);
    if (Math.abs(r.floor - h.y) > 1 || Math.abs(r.x - h.x0 - (SILL + 0.5) * BAY.w) > 1) bad.push(`${name}: it hangs over the middle of the sill (x ${h.x0 + (SILL + 0.5) * BAY.w}, floor ${h.y}): he stands there as he digs, and it falls before his feet`);
    const g = digOf(r.kind), want = g?.door ? fallsOf(r.kind) : null;
    if (!g || !want) bad.push(`${name}: no carving that is dug, with a face and a hollow beside it to be the door`);
    else if (g.cols !== h.rows[0].length || g.rows !== h.rows.length) bad.push(`${name}: it is ${g.cols} by ${g.rows} squares, its hall ${h.rows[0].length} by ${h.rows.length}`);
    else if (JSON.stringify([want.door, want.rock]) !== JSON.stringify([f.door, f.rock])) bad.push(`${name}: its hall's door or rock is not the carving's: fallsOf('${r.kind}')`);
  }
  if (!his.length && h?.falls && !h.falls.squares) bad.push('a hall that falls, with no squares and no carving to dig them in: it would stand for ever');
  return bad;
}
