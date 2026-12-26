/**
 * THE BOTS AND THE V (ENG-W6A; theV.ts, pieces/theVPiece.ts): what a player who has watched him once does, on any stage's rows by its data, with the
 * game's own moves. One hook in firsttimer.ts pad(). V_SKILL.on off is the control: he plays on as if nobody were there.
 *   aside  rings where he stands on wet bark: off that spot, on his way if there is room, else back
 *   still  rings under him as he hangs: he stops creeping till the spear is down again
 *   feed   a fruit in reach of his fist: he turns to it and knocks it in
 */
import { HIM, RISERS } from '../../src/game/ringsUp.ts';
import type { TheVPiece } from '../../src/game/pieces/theVPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const V_SKILL = { on: true };
const REACH = RISERS.spear.half + HIM.half + 10;
/** a tap, then he sees what it did before the next (s); after this many he leaves it hanging */
const TAP = 0.6, TRIES = 3;
const tapped = new WeakMap<object, { fruit: object; at: number; n: number }>();
interface Bot {
  t: number;
  e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  who: { stopReact: number };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
export function vBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot;
  if (!V_SKILL.on || !(b.sim.stage as { theV?: unknown[] }).theV?.length) return null;
  const p = b.sim.p, piece = b.e.pieces?.find((q) => q.kind === 'theV') as TheVPiece | undefined;
  if (!piece || p.swim || p.climbing) return null;
  const seen = Math.min(0.45, b.who.stopReact);
  for (const q of piece.now) {
    if (p.x < q.row.x0 - 60 || p.x > q.row.x1 + 60) continue;
    if (p.hanging) { if (q.since >= seen && q.phase !== 'quiet' && Math.abs(q.px - p.x) < 70) return { pad: {}, wait: true }; continue; }
    if (!p.grounded) continue;
    const here = b.sim.platforms.find((k) => k.id === b.e.standingOnId);
    if (!here) continue;
    if (q.since >= seen && q.phase !== 'quiet' && q.at === 'root' && Math.abs(q.px - p.x) < REACH) {
      const to = b.prog.target(p, 200), dir: -1 | 1 = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
      const room = (d: number) => (d > 0 ? here.x + here.width - 16 - (q.px + REACH) : q.px - REACH - (here.x + 16));
      const d = room(dir) >= 0 ? dir : room(-dir) >= 0 ? -dir : dir;
      return { pad: d > 0 ? { right: true } : { left: true } };
    }
    const f = q.fruit.find((k) => k.state === 'hang' && Math.abs(k.y - (p.y - 40)) < 50 && Math.abs(k.x - p.x) < 96);
    if (f && q.since < 0 && !p.punching) {
      const d = f.x > p.x ? 1 : -1;
      if ((tapped.get(b)?.fruit === f ? tapped.get(b)!.n : 0) >= TRIES) continue;
      if (p.facing !== d) return { pad: d > 0 ? { right: true } : { left: true } };
      if (Math.abs(p.x + d * 40 - f.x) < 60) {
        let k = tapped.get(b);
        if (!k || k.fruit !== f) tapped.set(b, (k = { fruit: f, at: -9, n: 0 }));
        if (b.t - k.at < TAP) return { pad: {}, wait: true };
        if (k.n >= TRIES) continue;
        k.at = b.t; k.n++;
        return { pad: { punch: true } };
      }
    }
  }
  return null;
}
