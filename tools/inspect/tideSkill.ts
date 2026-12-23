/**
 * THE BOTS AND WATER THAT MOVES (ENG-W6TIDE; tide.ts, wheels.ts): what a player does who has understood it, with the thumb alone. TIDE_SKILL.on off is the
 * control: he goes by the way as it stood when the level began, and pushes nothing.
 *   a wheel      he walks up to it and holds his thumb toward it until it turns
 *   in the water he swims along his way (tideWay.ts), down under a wall, up again and out: thumb the way on, a slide down to dive, let go to rise
 *   it moves     lifted by it he goes on as he likes; on his feet at a pit that fills or empties he waits until it rests
 * Hooks: firsttimer.ts (the way, pad(), the eye's floor).
 */
import { DRY } from '../../src/game/tide.ts';
import { SWIM } from '../../src/game/swim.ts';
import { WHEEL } from '../../src/game/wheels.ts';
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';
import type { TidePiece } from '../../src/game/pieces/tidePiece.ts';
import type { TurnPiece } from '../../src/game/pieces/turnPiece.ts';
import type { TidePt } from './tideWay.ts';

export const TIDE_SKILL = { on: true, /** the wheels in another order than the level's (6-7's six): the way is laid by it */ order: undefined as readonly string[] | undefined };

interface Bot {
  e: { pieces: Array<{ kind: string }>; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: unknown };
  t: number;
  seed: number;
  prog: { cur: number; pts: TidePt[]; target(p: PlayerState, ahead: number): TidePt | null };
}
const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });

/** in a tide's water: his thumb along the way; null where it is none of its business */
function swimPad(b: Bot): Pad | null {
  const p = b.sim.p, st = b.sim.stage as GeneratedStage;
  if (!p.swim?.open || !st.tides!.some((t) => p.x >= t.x0 && p.x < t.x1)) return null;
  const P = b.prog.pts;
  // (where he heads: the furthest point of the swim ahead he could go straight to, by his eye: a few strokes on)
  let k = b.prog.cur, bd = Infinity;
  for (let i = Math.max(0, b.prog.cur - 4); i < Math.min(P.length, b.prog.cur + 60); i++) if (P[i].swim) { const d = Math.hypot(P[i].x - p.x, P[i].y - p.y); if (d < bd) { bd = d; k = i; } }
  const top = p.swim.surfaceY + SWIM.float;
  let to = P[Math.min(P.length - 1, k + 4)];
  if (!P[k].swim || bd > 420) to = b.prog.target(p, 120) ?? to;
  // (out of the water: at the bank it is the bank's side he swims into)
  const dx = to.x - p.x, dy = Math.max(top, to.y) - p.y, dir = Math.abs(dx) > 10 ? Math.sign(dx) : 0;
  const under = p.y - top > 30;
  if (dy > 22) return Math.abs(dx) < 34 ? { down: true } : { ...on(dir || 1), down: true };
  if (dy < -30 && under) return Math.abs(dx) < 30 ? {} : Math.abs(dx) > 70 || dy > -60 ? on(dir) : {};
  if (!to.swim && Math.abs(dx) < 30) return on(Math.sign((P[Math.min(P.length - 1, k + 9)].x - p.x) || dx || 1));
  return dir ? on(dir) : {};
}

export function tideBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, st = b.sim.stage as GeneratedStage;
  if (!TIDE_SKILL.on || !(st.tides?.length || st.wheels?.length)) return null;
  const p = b.sim.p, turn = b.e.pieces.find((q) => q.kind === 'turn') as unknown as TurnPiece | undefined, tide = b.e.pieces.find((q) => q.kind === 'tide') as unknown as TidePiece | undefined;
  const swim = st.tides?.length ? swimPad(b) : null;
  if (swim) return { pad: swim };
  if (!p.grounded) return null;
  // (a wheel he has come to and that is not turned: up to it, and on against it)
  const next = b.prog.target(p, 40);
  for (const w of turn?.wheels ?? []) {
    if (w.done || Math.abs(p.y - w.row.floor) > 6) continue;
    const d = w.row.x - p.x;
    if (Math.abs(d) > WHEEL.w / 2 + 130 || !next || Math.abs(next.x - w.row.x) > 60) continue;
    return { pad: on(d) };
  }
  // (a pit by his feet that is filling or emptying: he looks on till it rests)
  for (const q of tide?.tides ?? []) if (q.move && q.y < DRY && p.y <= q.y + 40) {
    const dir = next ? Math.sign(next.x - p.x) : 0, lip = b.sim.platforms.find((s) => s.id === b.e.standingOnId);
    if (dir && lip && lip.x + lip.width >= q.row.x0 - 4 && lip.x <= q.row.x1 + 4 && (dir > 0 ? lip.x + lip.width - p.x : p.x - lip.x) < 90 && !q.row.follows) return { pad: {}, wait: true };
  }
  return null;
}
