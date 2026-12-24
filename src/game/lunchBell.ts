/**
 * lunchBell — THE LUNCH BELL, FAR OFF, AND THE BIRDS GO QUIET (World 6; ENG-W6MUD), one row for any level: as he passes a place, or once a moment has
 * come, a pot is beaten with a spoon a long way off, once; and, if the row says so, the place's own sounds go out within a second, stay away BIRDS.away s,
 * and come back one by one. Nothing is seen. Once a play; a pause, a put-back and another level cut both at once.
 * A level lays rows (direct/lay.ts Beat.bell); pieces/bellPiece.ts runs them; the sounds are audio/farBell.ts and audio/ambience.ts (hush).
 */
export interface BellRow {
  /** he has to be here (a run left or right over it, or standing within BELL.near of it) */
  x: number;
  /** and this moment has to have come (Say.on's names: 6-9's jackfruit landing); then he may be anywhere past `x` */
  on?: string;
  /** this long after that (s) */
  after?: number;
  /** where it is: on his left (-1), ahead (0, unset) or on his right (1) */
  side?: -1 | 0 | 1;
  /** the birds go quiet with it */
  birds?: true;
}
export const BELL = { near: 40, after: 12 } as const;
/** the moment it has rung, for a line that waits on it (Say.on) */
export const BELL_RANG = 'bell';
export const bellMoments = (beats: ReadonlyArray<{ bell?: BellRow }>): string[] => (beats.some((b) => b.bell) ? [BELL_RANG] : []);

/** what is wrong with a level's bells, in words (direct/lay.ts throws them); [] when they are right */
export function bellFaults(rows: readonly BellRow[], width: number, moments: ReadonlySet<string>): string[] {
  const bad: string[] = [];
  rows.forEach((r, i) => {
    const name = `the lunch bell at x ${r.x}`;
    if (!(r.x >= 0 && r.x <= width)) bad.push(`${name} is outside the level`);
    if (r.on !== undefined && (!moments.has(r.on) || r.on === BELL_RANG)) bad.push(`${name} waits on '${r.on}', no moment this level's other rows publish`);
    if (r.after !== undefined && !(r.after >= 0 && r.after <= BELL.after)) bad.push(`${name} rings ${r.after} s after: 0 to ${BELL.after}`);
    if (rows.slice(i + 1).some((q) => Math.abs(q.x - r.x) < 1500)) bad.push(`${name}: another one within 1500 px: far off, once`);
  });
  return bad;
}
