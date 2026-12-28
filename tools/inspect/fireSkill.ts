/**
 * THE BOTS AND WORLD 9'S FIRE (ENG-W9FIRE; fireLine.ts, lampRoad.ts, tapCoal.ts): what a player does who sees it, on any stage, read by the engine's own rules (fireAsks, inReach), with this bot's own thumb
 * (chairSkill.ts Thumbs: late, and as long as his testers held).
 *   a coal comes along his line       low: a hop; high: he ducks; under a branch or on it: that is the branch's own skill
 *   the stand that holds him          he stands in the light; a wick that ends high: once one has gone by under it, up on what stands there
 *   a branch over the fire            an ember on his side of it: he taps; a stump across the top: he waits for the spark below, and goes under; the flame at the end: he stands still with the pot
 *   the slow coal                     he goes to where it lies and taps it, till it stays up
 * One hook in firsttimer.ts pad().
 */
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { fireAsks, type Fire } from '../../src/game/fireLine.ts';
import { footingFor, wantOf } from '../../src/game/lampRoad.ts';
import type { EmberBranchPiece } from '../../src/game/pieces/emberBranchPiece.ts';
import type { StickInsectPiece } from '../../src/game/pieces/stickInsectPiece.ts';
import type { FirePiece } from '../../src/game/pieces/firePiece.ts';
import type { LampRoadPiece } from '../../src/game/pieces/lampRoadPiece.ts';
import type { TapCoalPiece } from '../../src/game/pieces/tapCoalPiece.ts';
import { inReach } from '../../src/game/tapCoal.ts';
import { Thumbs } from './chairSkill.ts';
import type { FirstTimer } from './firsttimer.ts';

/** the planted faults (src/game/lampRoadReach.test.ts): he reads no coal; he taps none */
export const FIRE_SKILL = { reads: true, taps: true };
interface Bot { sim: RealPlay; seed: number; who: FirstTimer }
interface Mind { thumbs: Thumbs; down: number; hop: number; tap: number; stone: number }
const minds = new WeakMap<object, Mind>();

export function fireBotStep(bot: Bot): { pad: Pad; wait: boolean } | null {
  const all = bot.sim.e.pieces as ReadonlyArray<{ kind: string }>, of = <T>(k: string) => all?.find((q) => q.kind === k) as unknown as T | undefined;
  const road = of<LampRoadPiece>('lampRoad'), rows = of<FirePiece>('fire'), tap = of<TapCoalPiece>('tapCoal');
  const boughs = of<EmberBranchPiece>('emberBranch');
  if (!road && !rows && !tap && !boughs) return null;
  let m = minds.get(bot.sim);
  if (!m) minds.set(bot.sim, (m = { thumbs: new Thumbs(bot.who, bot.seed), down: -9, hop: -9, tap: -9, stone: -1 }));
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
  if (at && n) {
    // (which footing the next cold lamp needs, by how high its cord ends: up step by step, or down again; read once one has gone by under it)
    const steps = n.r.under && !n.s.copies ? bot.sim.platforms.filter((q) => !q.broken && q.y < n.s.floor && q.y > n.s.floor - 130 && q.x >= n.s.x0 && q.x + q.width <= n.s.edge) : [], foot = steps.length ? footingFor(n.s, n.r, [...steps, { x: n.s.x0 - 10, width: 60, y: n.s.floor }]) : null;
    if (foot && !(p.grounded && Math.abs(p.y - foot.y) < 4)) {
      const by = p.grounded && p.y - foot.y > 100 ? steps.find((q) => p.y - q.y > 20 && p.y - q.y < 100) ?? foot : foot, d = by.x + by.width / 2 - p.x, side = Math.sign(d), up = by.y < p.y - 10;
      if (up && p.grounded && Math.abs(d) < by.width / 2 + 60 && Math.abs(d) > by.width / 2 + 16 && t - m.stone > 0.5) { m.stone = t; return reply({ press: true, jump: true, right: side > 0, left: side < 0 }); }
      const under = up && p.grounded && Math.abs(d) <= by.width / 2 + 16;
      return reply({ right: under ? side < 0 : side > 0, left: under ? side > 0 : side < 0, jump: t - m.stone < 0.3 });
    }
    // (the light goes first: he does it after it, with his own thumb; or it does what he does, and he begins)
    if ((n.s.shows || n.s.copies) && p.x > n.s.x0 + 60) {
      const want = list.length ? null : wantOf(n.s, n.r);
      if (want && p.grounded && !p.ducking && t - Math.max(m.hop, m.down) > (n.s.copies ? 0.75 : 0.3) + bot.who.thumb[0]) { if (want === 'high') { m.down = t + 0.3; return reply({}, true); } m.hop = t; return reply({ press: true, jump: true }); }
      return reply({});
    }
    if (steps.length) return reply({});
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
  { const K = (bot.sim.e.pieces as ReadonlyArray<{ kind: string }>).find((q) => q.kind === 'stickInsect') as unknown as StickInsectPiece | undefined; if (!r && p.grounded && K?.comesTo(p.x)) return { pad: {}, wait: true }; }
  if (!r) return null;
  // (on one that is somebody he stays till it is across; and where one lets itself down for him, he waits)
  const K = (bot.sim.e.pieces as ReadonlyArray<{ kind: string }>).find((q) => q.kind === 'stickInsect') as unknown as StickInsectPiece | undefined, ride = K && K.roots.indexOf(r) >= 0 && K.runs[K.roots.indexOf(r)].phase !== 'home';
  const mine = FIRE_SKILL.reads && [...B.fires.list, ...(K?.fires.list ?? [])].some((q) => q.phase === 'fly' && !q.past && (q.spec.side < 0) === under && Math.abs(q.spec.y - (under ? r.y + r.thick : r.y)) < 2 && q.x > p.x - 10 && q.x - p.x < 190 + 480 * late);
  const stump = r.stumps?.find((q) => p.x > q.x0 - 64 && p.x < q.x1 + 24), spark = FIRE_SKILL.reads && B.fires.list.some((q) => q.phase === 'fly' && q.spec.side < 0 && q.x > p.x - 50 && q.x - p.x < 330), ready = t - m.tap > 0.45;
  const tap = () => { m.tap = t; return { pad: { punch: true, right: true }, wait: false }; };
  // (he does not come up, or go down, into one that is just there)
  const there = (side: 1 | -1) => FIRE_SKILL.reads && B.fires.list.some((q) => q.phase === 'fly' && !q.past && q.spec.side === side && Math.abs(q.spec.y - (side < 0 ? r.y + r.thick : r.y)) < 2 && q.x > p.x - 50 && q.x - p.x < 200);
  // (two are to come from below, or glow there: longer than black bark holds. He waits where it is pale, if he sees some near behind him)
  const bark = B.bark[B.roots.indexOf(r)] ?? [], black = bark.some((b) => b.black && !b.gone && p.x > b.x0 - 6 && p.x < b.x1 + 6), rolls = B.fires.list.find((k) => k.phase === 'fly' && k.past && k.spec.side > 0 && Math.abs(k.spec.y - r.y) < 8), pale = bark.some((b) => !b.black && !b.gone && b.x0 < p.x && p.x - b.x1 < 330 && !(rolls && b.x1 > rolls.spec.to && b.x0 < rolls.x)); // (what one still rolls toward is as good as black)
  if (FIRE_SKILL.reads && pale && r.stumps?.some((q) => p.x < q.x0 - 10 && q.x0 - p.x < 330 && B.fires.list.some((k) => k.phase !== 'gone' && !k.past && k.spec.side < 0 && k.x > p.x - 50 && k.x < q.x1 + 260)) && !B.fires.list.some((k) => k.phase !== 'gone' && !k.past && k.spec.side > 0 && Math.abs(k.spec.y - r.y) < 8 && k.x > p.x - 40 && k.x - p.x < 480)) { if (under) return ready ? tap() : { pad: {}, wait: true }; if (p.grounded) return { pad: black ? { left: true } : {}, wait: true }; }
  if (stump && !under && p.grounded && p.x < stump.x0) return spark || !ready ? { pad: {}, wait: true } : tap();
  if (stump && under) return { pad: { right: true }, wait: false };
  if (ride) { const wet = FIRE_SKILL.reads ? K!.best(K!.roots.indexOf(r)) : null, d = (wet ?? (p.x > r.x0 + 100 && p.x < r.x1 - 40 ? p.x : (r.x0 + r.x1) / 2 - 40)) - p.x; if (wet !== null && under && Math.abs(d) > 40 && !mine && ready) { m.tap = t; return { pad: { punch: true }, wait: true }; } if (ready && mine) { m.tap = t; return { pad: { punch: true }, wait: true }; } return { pad: Math.abs(d) > 34 && !under ? { right: d > 0, left: d < 0 } : {}, wait: Math.abs(d) <= 34 || under }; }
  if (ready && (mine || (under && t - m.tap > 1.1 && !there(1)))) return tap();
  return under ? { pad: { right: true }, wait: false } : null;
}
