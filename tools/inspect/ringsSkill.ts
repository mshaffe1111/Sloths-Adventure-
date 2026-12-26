/**
 * THE BOTS AND "RINGS, THEN UP" (ENG-W6A; ringsUp.ts, pieces/ringsPiece.ts): what a player who has watched it once does, on any stage's rows by
 * its data, with the game's own moves. One hook in firsttimer.ts pad(). RINGS_SKILL.on off is the control: he plays on as if nothing came up.
 *   gate   a place in the gap ahead: he goes only if he is over it and past before it comes up, or after it has gone; else he waits near the lip
 *   aside  rings where he stands: as soon as he has seen them he steps off that spot, on his way if there is room, else back; and waits it out
 */
import { HIM, RISERS } from '../../src/game/ringsUp.ts';
import type { RingsNow, RingsPiece } from '../../src/game/pieces/ringsPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const RINGS_SKILL = { on: true };
/** his run (px/s), the room he leaves beside it (px) and round its time (s), how near the lip he starts to look (px) and to wait, the most he sees ahead (px) */
const RUN = 285, ROOM = 10, EARLY = 0.08, LATE = 0.16, LIP = 130, NEAR = 58, AHEAD = 330;

interface Bot {
  e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  who: { stopReact: number };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
const reach = (q: RingsNow) => RISERS[q.row.up].half + HIM.half + ROOM;
/** is it out of the water at any time from t0 to t1 s from now */
function upIn(q: RingsNow, t0: number, t1: number): boolean {
  if (q.since < 0 && q.row.at === 'him') return false;
  const t = q.t, c = q.since < 0 ? null : q.since;
  if (c === null) return false;
  for (const lap of [0, t.every]) {
    // (one that follows him rings again only where he stands then)
    if (lap && q.row.at === 'him') break;
    const a = t.rings + lap - c, b = a + t.up;
    if (t1 > a && t0 < b) return true;
  }
  return false;
}

export function ringsBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot;
  if (!RINGS_SKILL.on || !(b.sim.stage as { ringsUp?: unknown[] }).ringsUp?.length) return null;
  const p = b.sim.p, piece = b.e.pieces?.find((q) => q.kind === 'rings') as RingsPiece | undefined;
  if (!piece || !p.grounded || p.climbing || p.swim) return null;
  const here = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
  if (!here) return null;
  const to = b.prog.target(p, 200), dir: -1 | 1 = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
  const seen = Math.min(0.45, b.who.stopReact);
  // under him: off that spot
  for (const q of piece.now) {
    if (q.row.at !== 'him' || q.phase === 'quiet' || q.since < seen || Math.abs(q.x - p.x) >= reach(q)) continue;
    const room = (d: number) => (d > 0 ? here.x + here.width - 16 - (q.x + reach(q)) : q.x - reach(q) - (here.x + 16));
    const d = room(dir) >= 0 ? dir : room(-dir) >= 0 ? -dir : dir;
    return { pad: on(d) };
  }
  // ahead, in the hop he is about to make
  const lip = dir > 0 ? here.x + here.width : here.x, left = (lip - p.x) * dir;
  if (left > LIP) return null;
  let land = Infinity;
  for (const q of b.sim.platforms) {
    if (q === here || q.broken || q.type !== 'solid' || q.width < 60 || Math.abs(q.y - here.y) > 110) continue;
    const at = ((dir > 0 ? q.x : q.x + q.width) - lip) * dir;
    if (at > 4 && at < land) land = at;
  }
  for (const q of piece.now) {
    const d = (q.x - p.x) * dir;
    if (!(d > -reach(q) && d < AHEAD) || d - left > land + reach(q)) continue;
    if (upIn(q, Math.max(0, d - reach(q)) / RUN - EARLY, (d + reach(q)) / RUN + LATE)) {
      // (never where it comes up while he waits: a step back from it)
      if (d < reach(q) + 4 && (p.x - (dir > 0 ? here.x : here.x + here.width)) * dir > 30) return { pad: on(-dir), wait: true };
      // (up to the edge to wait: from a stand far back of it one jump does not carry, and two carry over the root past it)
      return { pad: left > NEAR && d - reach(q) > 40 ? on(dir) : {}, wait: true };
    }
  }
  return null;
}
