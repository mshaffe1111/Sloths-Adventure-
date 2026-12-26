/**
 * A QUIET PLACE (ENG-W5E; laid by direct/lay.ts Beat.quiet, any level's): a stretch where the level's music sinks away over two seconds, the
 * forest's own sounds stay, and one line of a theme plays alone, soft, once; walking out brings the music back. (The great moonflower where Meeca
 * once stopped to look, 5-8.) The sound of it: audio/quietBus.ts; the lines, by name: audio/phrases.ts.
 *
 * Pure: a row and where he is in, what the music should do out. The engine asks each step and hands the answer to the conductor.
 */
import { isPhrase, PHRASES, type PhraseName } from '../audio/phrases.ts';
import { QUIET } from '../audio/quietBus.ts';

/** a level's row. `line`: which line (phrases.ts); it plays as he reaches `at` (default the middle), or once the moment `on` has come (Say.on's
 *  names) while he is inside; never before the music has sunk, and once a run */
export interface QuietRow { x0: number; x1: number; line?: PhraseName; at?: number; on?: string; once?: true }

export const QUIET_PLACE = {
  /** he is in it this far past its edge and out of it this far back over it (px): a step to and fro on the edge never pumps the music */
  slack: 60,
  /** the least a place may be across (px): a run through one shorter is over before the music has sunk */
  least: 640,
  /** the line waits for the music to be gone this long (s) */
  breath: 0.25,
} as const;

export interface QuietState { inside: number; since: number; played: boolean[] }
export const newQuiet = (rows: readonly QuietRow[]): QuietState => ({ inside: -1, since: 0, played: rows.map(() => false) });

/** one step: whether the music should be away, and the line to start now, if any */
export function stepQuiet(rows: readonly QuietRow[], s: QuietState, h: { x: number; moments: readonly string[] }, dt: number): { quiet: boolean; line: PhraseName | null } {
  const { slack } = QUIET_PLACE;
  const now = s.inside;
  if (now >= 0 && (h.x < rows[now].x0 - slack || h.x > rows[now].x1 + slack)) s.inside = -1;
  if (s.inside < 0) s.inside = rows.findIndex((r) => h.x >= r.x0 && h.x <= r.x1);
  s.since = s.inside === now && now >= 0 ? s.since + dt : 0;
  const r = rows[s.inside];
  if (!r) return { quiet: false, line: null };
  if (!r.line || s.played[s.inside] || s.since < QUIET.sink + QUIET_PLACE.breath) return { quiet: true, line: null };
  const due = r.on !== undefined ? h.moments.includes(r.on) : reached(r, h.x);
  if (!due) return { quiet: true, line: null };
  s.played[s.inside] = true;
  return { quiet: true, line: r.line };
}
/** he is at the line's place: near enough to it from either side (a run past it before the music had sunk still counts while he is close by) */
const reached = (r: QuietRow, x: number): boolean => Math.abs(x - (r.at ?? (r.x0 + r.x1) / 2)) <= 220;

/** why the rows may not be laid, in words (none: they may) */
export function quietFaults(rows: readonly QuietRow[], width: number, moments: ReadonlySet<string>): string[] {
  const out: string[] = [];
  rows.forEach((r, i) => {
    const at = `the quiet place at ${r.x0}..${r.x1}`;
    if (!(r.x1 - r.x0 >= QUIET_PLACE.least)) out.push(`${at}: ${r.x1 - r.x0} px across (at least ${QUIET_PLACE.least}: the music takes ${QUIET.sink} s to sink)`);
    if (r.x0 < 0 || r.x1 > width) out.push(`${at}: outside the level`);
    if (r.line !== undefined && !isPhrase(r.line)) out.push(`${at}: no line '${r.line}' (${Object.keys(PHRASES).join(', ')})`);
    if ((r.at !== undefined || r.on !== undefined) && !r.line) out.push(`${at}: a place for its line, and no line`);
    if (r.at !== undefined && r.on !== undefined) out.push(`${at}: its line waits on a point or a moment, not both`);
    if (r.at !== undefined && (r.at < r.x0 || r.at > r.x1)) out.push(`${at}: its line's point ${r.at} is outside it`);
    if (r.on !== undefined && !moments.has(r.on)) out.push(`${at}: its line waits on '${r.on}', no moment this level's rows publish (${[...moments].join(', ') || 'none'})`);
    const q = rows.find((u, k) => k > i && u.x0 < r.x1 + 2 * QUIET_PLACE.slack && u.x1 > r.x0 - 2 * QUIET_PLACE.slack);
    if (q) out.push(`${at}: it runs into the quiet place at ${q.x0}..${q.x1}`);
  });
  return out;
}
