/**
 * teachLines — A TEACHING CARD GOES WHEN HE HAS DONE THE THING (the lead, 12-23; ENG-W6MUD). The cards do it already; what was missing was a level's row
 * that says what "done" is. A level whose layout says `deeds: true` (direct/lay.ts DirectLayout) is refused with a teaching line that does not:
 *   the deed    `unless: '<moment>'`, something in the level is done or changed (mud dug: 'open:<id>'); or `does: '<move>'`, a move of his own that
 *               is the same everywhere (swim, dive). Come, the line is never said; coming while it is up or waiting, it goes
 *   the place   `beforeX`, `passX` or `band`: where the thing is. Without one a wall he went round taught him to push it, far past it
 * A line that only warns (`warn`, no `teach`) has nothing to do but get past: its place is enough. Pure; no stage id, world number or x of its own.
 */
export interface TaughtLine { x: number; text: string; teach?: true; warn?: true; story?: unknown; unless?: string; does?: string; beforeX?: number; passX?: number; band?: readonly [number, number] }

/** what is wrong with a level's teaching lines, in words; [] when each says when it is done, and where */
export function deedFaults(lines: ReadonlyArray<TaughtLine & { beat: string }>): string[] {
  const bad: string[] = [];
  for (const s of lines) {
    if (s.story !== undefined || !(s.teach || s.warn)) continue;
    const name = `line '${s.text}' in beat '${s.beat}'`;
    if (s.teach && s.unless === undefined && s.does === undefined) bad.push(`${name} teaches, and does not say when he has done it: add unless: '<the moment it is done>' (or does: '<his move>'), or its card stands on after it`);
    if (s.beforeX === undefined && s.passX === undefined && s.band === undefined) bad.push(`${name} does not say where its thing ends: add beforeX or passX, or it is said far past it`);
  }
  return bad;
}
