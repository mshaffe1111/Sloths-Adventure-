/**
 * THREE THUMBS FOR WORLD 9'S FIRE (ENG-W9FIRE): what a thumb wants each step, read off the running game (the same in the real engine headless and on the built page, tools/testlink/fireplay.mjs).
 * `late`: sees it, waits, does it late, and never two things at once; `child`: goes on without stopping till something comes, does it a little early or late, taps twice; `never`: a thumb that never
 * stops: it runs, and taps all the time. Each has only what the picture shows him: where things are, how high.
 */
import type { TapCoalPiece } from '../../src/game/pieces/tapCoalPiece.ts';

export type Who = 'late' | 'child' | 'never';
export const WHO: readonly Who[] = ['late', 'child', 'never'];
export interface FirePad { left?: boolean; right?: boolean; down?: boolean; press?: boolean; jump?: boolean; punch?: boolean }
interface Game { pieces: ReadonlyArray<{ kind: string }>; player: { x: number; y: number; grounded: boolean; vx: number }; gameTime: number }
const pieceOf = <T>(e: Game, kind: string) => e.pieces.find((q) => q.kind === kind) as unknown as T | undefined;

/** the slow coal: he walks to where it is and taps it; null: none is there for him now */
export function coalPad(e: Game, who: Who, s: { tapped: number; since: number; seen: string }): FirePad | null {
  const C = pieceOf<TapCoalPiece>(e, 'tapCoal'), p = e.player, i = C ? C.runs.findIndex((c, k) => c.phase !== 'wait' && c.phase !== 'lit' && Math.abs(C.rows[k].x - p.x) < 600) : -1;
  if (!C || i < 0) return null;
  const c = C.runs[i], d = c.x - p.x, t = e.gameTime, tap = (every: number): FirePad => { if (t - s.tapped < every) return {}; s.tapped = t; return { punch: true }; };
  if (c.phase === 'home' || c.phase === 'away' || c.phase === 'lamp') return who === 'never' ? tap(0.27) : {};
  if (who === 'never') return Math.abs(d) > 100 && c.phase === 'spot' ? { right: d > 0, left: d < 0 } : tap(0.27);
  const down = c.phase === 'spot' || (who === 'child' && c.phase === 'hops');
  if (!down) return {};
  if (Math.abs(d) > 78) return { right: d > 0, left: d < 0 };
  return tap(who === 'late' ? 0.9 : 0.45);
}

/** he is through: the last coal is up in its lamp, and he is at the door (or there is no more to do) */
export const won = (e: Game): boolean => { const C = pieceOf<TapCoalPiece>(e, 'tapCoal'); return !!C && C.runs.every((c) => c.phase === 'lit'); };
/** a thumb, for a whole play */
export function handFor(who: Who): (e: Game) => FirePad {
  const s = { tapped: -9, since: 0, seen: '' };
  return (e) => coalPad(e, who, s) ?? { right: true };
}
