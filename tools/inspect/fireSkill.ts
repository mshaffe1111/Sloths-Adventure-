/**
 * THE BOTS AND WORLD 9'S FIRE (ENG-W9FIRE; fireLine.ts, lampRoad.ts, gaze.ts, tapCoal.ts): what a player does who sees it, on any stage, read by the engine's own rules (fireAsks, inReach), with this bot's own thumb
 * (chairSkill.ts Thumbs: late, and as long as his testers held).
 *   a coal comes along his line       low: a hop; high: he ducks; under a branch or on it: that is the branch's own skill
 *   the stand that holds him          he stands in the light; a wick that ends high: once one has gone by under it, up on what stands there
 *   the warm look on him              he stands still
 *   a branch over the fire            an ember on his side of it: he taps; a stump across the top: he waits for the spark below, and goes under; the flame at the end: he stands still with the pot
 *   the slow coal                     he goes to where it lies and taps it, till it stays up
 * One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { fireAsks, type Fire } from '../../src/game/fireLine.ts';
import type { EmberBranchPiece } from '../../src/game/pieces/emberBranchPiece.ts';
import type { FirePiece } from '../../src/game/pieces/firePiece.ts';
import type { GazePiece } from '../../src/game/pieces/gazePiece.ts';
import type { LampRoadPiece } from '../../src/game/pieces/lampRoadPiece.ts';
import type { TapCoalPiece } from '../../src/game/pieces/tapCoalPiece.ts';
import { inReach } from '../../src/game/tapCoal.ts';
import { Thumbs } from './chairSkill.ts';
import type { FirstTimer } from './firsttimer.ts';

/** the planted faults (src/game/lampRoadReach.test.ts): he reads no coal; he taps none */
export const FIRE_SKILL = { reads: true, taps: true };
interface Bot { sim: RealPlay; seed: number; who: FirstTimer }
interface Mind { thumbs: Thumbs; down: number; hop: number; tap: number; look: number; stone: number }
const minds = new WeakMap<object, Mind>();

export function fireBotStep(bot: Bot): { pad: Pad; wait: boolean } | null {
  const all = bot.sim.e.pieces as ReadonlyArray<{ kind: string }>, of = <T>(k: string) => all?.find((q) => q.kind === k) as unknown as T | undefined;
  const road = of<LampRoadPiece>('lampRoad'), rows = of<FirePiece>('fire'), look = of<GazePiece>('gaze'), tap = of<TapCoalPiece>('tapCoal');
  const boughs = of<EmberBranchPiece>('emberBranch');
  if (!road && !rows && !look && !tap && !boughs) return null;
  let m = minds.get(bot.sim);
  if (!m) minds.set(bot.sim, (m = { thumbs: new Thumbs(bot.who, bot.seed), down: -9, hop: -9, tap: -9, look: -1, stone: -1 }));
  const p = bot.sim.p, t = bot.sim.t, n = road?.now ?? null, at = !!n && !n.s.on && p.x > n.s.x0 && p.x < n.s.edge + 10, reply = (want: { left?: boolean; right?: boolean; press?: boolean; jump?: boolean }, down = false): { pad: Pad; wait: boolean } => ({ pad: { ...m!.thumbs.pad(want), ...(down ? { down: true, left: false, right: false } : {}) }, wait: true });
  if (boughs) return onBranch(bot, boughs, m);
  if (p.climbing || p.hanging || p.isVineSwinging) return null;
  const list: Fire[] = [...(road?.fires.list ?? []), ...(rows?.fires.list ?? [])];
  // (his thumb is late by its own mean: he asks it that much sooner)
  const ask = FIRE_SKILL.reads ? fireAsks(list, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded, ducking: p.ducking }, 0.24 + bot.who.thumb[0]) : null;
  if (t < m.down) return reply({}, true);
  if (ask?.act === 'duck') { m.down = t + 0.3; return reply({}, true); }
  if (ask?.act === 'hop' && p.grounded && t - m.hop > 0.6) { m.hop = t; return reply({ press: true, jump: true }); }
  if (t - m.hop < 0.6) return reply({ jump: true });
  if (look?.runs.some((g) => g.phase === 'on')) { if (m.look < 0) m.look = t; if (t - m.look > 0.25 + bot.who.thumb[0]) return reply({}); } else m.look = -1;
  if (at && n) {
    const stone = n.s.lamps.some((l, k) => l.wick > 100 && n.r.lit[k] < 0) && road!.log.some((q) => q.what === 'under' && q.stand === n.i) ? bot.sim.platforms.find((q) => !q.broken && q.y < n.s.floor && q.y > n.s.floor - 100 && q.x >= n.s.x0 && q.x + q.width <= n.s.edge) : undefined;
    if (stone && !(p.grounded && p.y <= stone.y + 1)) {
      const d = stone.x + stone.width / 2 - p.x, side = Math.sign(d);
      if (p.grounded && Math.abs(d) < stone.width / 2 + 60 && Math.abs(d) > stone.width / 2 + 16 && t - m.stone > 0.5) { m.stone = t; return reply({ press: true, jump: true, right: side > 0, left: side < 0 }); }
      const under = p.grounded && Math.abs(d) <= stone.width / 2 + 16;
      return reply({ right: under ? side < 0 : side > 0, left: under ? side > 0 : side < 0, jump: t - m.stone < 0.3 });
    }
    // (in the light, a few steps from the dark)
    if (stone) return reply({});
    if (p.x > n.s.x0 + 110) return reply({});
  }
  if (tap && FIRE_SKILL.taps) for (const [i, r] of tap.rows.entries()) {
    const c = tap.runs[i], d = c.x - p.x;
    if (c.phase === 'wait' || c.phase === 'lit' || Math.abs(p.x - r.x) > 500) continue;
    if (c.phase !== 'spot' && c.phase !== 'hops') return reply({});
    if (Math.abs(d) > 74) return reply({ right: d > 0, left: d < 0 });
    if (inReach(c, p) && p.grounded && t - m.tap > 0.5 + bot.who.thumb[0]) { m.tap = t; return { pad: { punch: true }, wait: true }; }
    return reply({});
  }
  return null;
}

/** on a branch a tap flips him on (clawRoot.ts `tap`, emberBranch.ts) */
function onBranch(bot: Bot, B: EmberBranchPiece, m: Mind): { pad: Pad; wait: boolean } | null {
  const p = bot.sim.p, t = bot.sim.t, f = B.row.flame, under = !!p.hanging, late = bot.who.thumb[0];
  if (f && p.grounded && !B.drip.done && Math.abs(p.y - f.floor) < 8 && p.x > f.x - 24) return { pad: p.x > f.x + 24 ? { left: true } : {}, wait: true };
  const r = B.roots.find((q) => p.x >= q.x0 - 4 && p.x <= q.x1 + 4 && Math.abs((under ? p.y - q.thick - 86 : p.y) - q.y) < 6);
  if (!r) return null;
  const mine = FIRE_SKILL.reads && B.fires.list.some((q) => q.phase === 'fly' && !q.past && (q.spec.side < 0) === under && Math.abs(q.spec.y - (under ? r.y + r.thick : r.y)) < 2 && q.x > p.x - 10 && q.x - p.x < 190 + 480 * late);
  const stump = r.stumps?.find((q) => p.x > q.x0 - 64 && p.x < q.x1 + 24), spark = FIRE_SKILL.reads && B.fires.list.some((q) => q.phase === 'fly' && q.spec.side < 0 && q.x > p.x - 50 && q.x - p.x < 330), ready = t - m.tap > 0.45;
  const tap = () => { m.tap = t; return { pad: { punch: true, right: true }, wait: false }; };
  // (he does not come up, or go down, into one that is just there)
  const there = (side: 1 | -1) => FIRE_SKILL.reads && B.fires.list.some((q) => q.phase === 'fly' && !q.past && q.spec.side === side && Math.abs(q.spec.y - (side < 0 ? r.y + r.thick : r.y)) < 2 && q.x > p.x - 50 && q.x - p.x < 200);
  if (stump && !under && p.grounded && p.x < stump.x0) return spark || !ready ? { pad: {}, wait: true } : tap();
  if (stump && under) return { pad: { right: true }, wait: false };
  if (ready && (mine || (under && t - m.tap > 1.1 && !there(1)))) return tap();
  return under ? { pad: { right: true }, wait: false } : null;
}
