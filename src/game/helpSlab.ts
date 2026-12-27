/**
 * helpSlab — A SLAB COMES OUT OF THE WALL FOR WHOEVER FALLS AGAIN AND AGAIN (READ-1 on 7-5's last hole; DIRECT-63's row; the lead, 12-23: yes; ENG-W7SENTRY). After his `after`-th fall into
 * a hole a long low slab slides out from its near lip, before his eyes: once he is on his feet again and it is in the picture (his flag may lie far before it), and stays till the level begins anew. It holds whoever falls at the first leaps, and he
 * walks back and tries again; the last gap stays open. Who gets over by himself never sees it. No word is said, and on both settings alike. The rule alone, plain and pure: pieces/helpSlabPiece.ts
 * runs it on a stage and draws it. It names no stage and no x.
 */
import type { Platform } from './types.ts';

export const HELP = { /** px, unless the row says so */ thin: 24, /** it is out in so long (s) */ slides: 0.8, /** so far under the lowest hold of the hole he has fallen (px) */ under: 60, /** as near to it as this he sees it come, whatever the picture shows (px) */ near: 240, /** wider than this he could do without a hop (px) */ gap: 90 } as const;
export interface HelpRow { hole: readonly [number, number]; after: number; x0: number; x1: number; y: number; thin?: number }
/** laid: its floor in the stage, and how deep he is in the hole when he has surely fallen */
export interface HelpLaid extends HelpRow { id: number; low: number }
export interface HelpRun { falls: number; /** he is down in it now */ in: boolean; out: number }
export const newHelp = (): HelpRun => ({ falls: 0, in: false, out: 0 });
export interface HelpHim { x: number; y: number; grounded: boolean }
/** one step; true as it begins to come. `sees`: its near end is in the picture */
export function stepHelp(r: HelpLaid, s: HelpRun, dt: number, him: HelpHim, sees: boolean): boolean {
  if (!s.in && him.x > r.hole[0] && him.x < r.hole[1] && him.y > r.low) { s.in = true; s.falls++; }
  // (put back, on his feet, and nowhere where it comes)
  if (s.in && him.grounded && him.y < r.low) s.in = false;
  if (s.out > 0) { s.out = Math.min(1, s.out + dt / HELP.slides); return false; }
  if (s.falls < r.after || s.in) return false;
  if (!him.grounded || (him.x > r.x0 - 20 && him.x < r.x1 + 20 && him.y > r.y) || !(sees || Math.abs(him.x - r.x0) < HELP.near)) return false;
  s.out = Math.min(1, dt / HELP.slides); return true;
}
/** so long is it now (px): it holds him as far as it is out */
export const helpLong = (r: HelpRow, s: HelpRun): number => (r.x1 - r.x0) * (1 - (1 - s.out) ** 3);

/** what is wrong with one, in words. `floors`: all of the stage's */
export function helpFaults(r: HelpRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], at = `the slab that comes at x ${r.x0}`, [a, b] = r.hole;
  if (!(b > a)) return [`${at}: its hole has no width`];
  if (!Number.isInteger(r.after) || r.after < 1) bad.push(`${at}: after ${r.after} falls (1 or more)`);
  if (!(r.x1 - r.x0 >= 60) || r.x0 < a - 1 || r.x1 > b + 1) bad.push(`${at}: it does not lie in its hole, ${a} to ${b}`);
  if (Math.abs(r.x0 - a) > 1 || !floors.some((q) => Math.abs(q.x1 - a) < 1 && Math.abs(q.y - r.y) < 15)) bad.push(`${at}: it comes out from the hole's near lip, level with it (x ${a})`);
  if (r.x1 > b - HELP.gap) bad.push(`${at}: ${b - r.x1} px of the hole are left: ${HELP.gap} or more, or there is nothing to leap any more`);
  return bad;
}
export function layHelp(r: HelpRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, put: (p: Pick<Platform, 'x' | 'y' | 'width' | 'height'>) => number): HelpLaid {
  const low = Math.max(r.y, ...floors.filter((q) => q.x0 < r.hole[1] - 1 && q.x1 > r.hole[0] + 1).map((q) => q.y)) + (r.thin ?? HELP.thin) + HELP.under;
  return { ...r, low, id: put({ x: r.x0, y: r.y, width: r.x1 - r.x0, height: r.thin ?? HELP.thin }) };
}
