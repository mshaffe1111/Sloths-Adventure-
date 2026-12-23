/**
 * THE BOTS AND SOFT MUD (ENG-W6MUD; softMud.ts, pieces/mudPiece.ts): what a player who has read the first line does, on any stage's rows by its data,
 * with the game's own moves. One hook in firsttimer.ts pad(). MUD_SKILL.on off is the control: mud is a wall and a floor to him.
 *   wall, mound   it stands across his way, a step ahead: he walks into it and keeps on till it is open
 *   plug          his way on is under it: he walks onto its middle, stands, and holds down
 */
import type { MudPiece } from '../../src/game/pieces/mudPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const MUD_SKILL = { on: true };
/** how far ahead he sees it is his to dig, not to jump (px) */
const AHEAD = 170;
interface Bot {
  e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: { softMud?: unknown[] } };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
export function mudBotStep(bot: unknown): Pad | null {
  const b = bot as Bot;
  if (!b.sim.stage.softMud?.length) return null;
  const p = b.sim.p, piece = b.e.pieces?.find((q) => q.kind === 'mud') as MudPiece | undefined;
  if (!piece || !p.grounded || p.climbing || p.swim) return null;
  const to = b.prog.target(p, 200), dir = to && Math.abs(to.x - p.x) > 16 ? Math.sign(to.x - p.x) : b.way < 0 ? -1 : 1;
  for (const m of piece.now) {
    if (m.left === 0) continue;
    const pl = m.plat;
    if (m.row.kind === 'plug') {
      if (!MUD_SKILL.on || Math.abs(p.y - pl.y) > 90 || p.y > pl.y + 4) continue;
      const mid = pl.x + pl.width / 2, d = mid - p.x;
      if (b.e.standingOnId === pl.id && Math.abs(d) < pl.width / 2 - 14) return { down: true };
      // (his way on is under this floor: he looks for the soft place in it, further off)
      if (Math.abs(d) < (to && to.y > m.row.floor + 20 ? 700 : 260) && Math.abs(p.y - m.row.top) < 4) return d > 0 ? { right: true } : { left: true };
      continue;
    }
    if (p.y > pl.y + pl.height + 4 || p.y - 80 > pl.y + pl.height || p.y < pl.y + 8) continue;
    const gap = dir > 0 ? pl.x - p.x : p.x - (pl.x + pl.width);
    if (gap < 0 || gap > AHEAD) continue;
    // (the control: a wall is a wall; he comes up to it and stands before it)
    if (!MUD_SKILL.on) { if (gap < 40) return {}; continue; }
    return dir > 0 ? { right: true } : { left: true };
  }
  return null;
}
