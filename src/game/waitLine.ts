/**
 * A LINE THAT WAITS TO BE NEEDED (ENG-W5T; the lead, 12-22; 5-6's "He pours wherever you are, Pokey."): a level's line (direct/lay.ts Say) said
 * once he has been `after` seconds in its place without the thing being done. Its place is the line's own: from `x` to `beforeX`, inside its
 * `band` if it has one. The seconds add up: stepping out and back in goes on from where they were; ducked, sat, on a vine or in the air they
 * count too. `unless` names the moment that says it is done (engine.ts `moments`, as Say.on): once it has come the line is never said, and one
 * already sent (waiting its turn, or up) goes. Said once. Pure; engine.ts runs it beside the other lines, and starts the counts over with the stage.
 */
export interface WaitLine {
  x: number;
  beforeX?: number;
  band?: readonly [number, number];
  /** seconds in its place before it is said */
  after?: number;
  /** the moment that makes it needless */
  unless?: string;
  /** seconds he has been there so far */
  spent?: number;
}

/** the shortest wait that is a wait (s): under it, it is an ordinary line */
export const WAIT_MIN = 2;

/** one frame with him at (x, feet): the time he has been there grows */
export function waitStep(h: WaitLine, x: number, feet: number, dt: number): void {
  if (h.after === undefined) return;
  if (x >= h.x && (h.beforeX === undefined || x <= h.beforeX) && (h.band === undefined || (feet >= h.band[0] && feet <= h.band[1]))) h.spent = (h.spent ?? 0) + dt;
}
/** it is done: never said */
export const waitOver = (h: WaitLine, moments: readonly string[]): boolean => h.unless !== undefined && moments.includes(h.unless);
/** may it be said yet (an ordinary line: always, unless it is done) */
export const waitDue = (h: WaitLine, moments: readonly string[]): boolean => !waitOver(h, moments) && (h.after === undefined || (h.spent ?? 0) >= h.after);

/** what is wrong with a line's `after` and `unless` as a level lays them, or null */
export function waitFault(s: WaitLine, moments: ReadonlySet<string>): string | null {
  if (s.after !== undefined && !(s.after >= WAIT_MIN)) return `it waits ${s.after} s (${WAIT_MIN} or more)`;
  if (s.after !== undefined && s.beforeX === undefined) return 'it waits for him in a place, so it needs where that place ends (beforeX)';
  if (s.unless !== undefined && !moments.has(s.unless)) return `it is not said once '${s.unless}' has come, no moment this level's rows publish (${[...moments].join(', ') || 'none'})`;
  return null;
}
