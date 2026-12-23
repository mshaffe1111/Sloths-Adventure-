/**
 * THE BOTS, THE FIREFLIES AND THE POD-LANTERNS (ENG-W6LIGHTS; fireflies.ts, pieces/firefliesPiece.ts): what a player who has seen it once does, on any
 * stage's rows by its data, with the thumb alone. FIREFLIES_SKILL.on off is the control: he plays on as if none of it were there.
 *   a lantern  he stops beside an empty one and stands until Flicker is in it and its water is clear
 *   a circle   that floats: he swims with it, near its middle; off its front he waits
 *   a bunch    in his way over water: he dives under it. In a circle it dims, too
 * One hook in firsttimer.ts pad().
 */
import { LIGHT } from '../../src/game/waterLight.ts';
import { BUG, LANTERN, standOf } from '../../src/game/fireflies.ts';
import type { FirefliesPiece } from '../../src/game/pieces/firefliesPiece.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const FIREFLIES_SKILL = { on: true };
/** how far into the place to stand he walks before he stops (px), and how far ahead of a bunch he goes under (px) */
const IN = 26, UNDER = 150;

interface Bot {
  e: { pieces?: ReadonlyArray<{ kind: string }>; standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: { openWater?: ReadonlyArray<{ kind: string; x0: number; x1: number; y: number }> } };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null; relocate?(p: { x: number; y: number }, level?: boolean): void };
}
/** where he left his way for a lantern, and which */
const offWay = new WeakMap<object, { x: number; i: number; back?: boolean }>();
export function firefliesBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, w = b.e.pieces?.find((q) => q.kind === 'fireflies') as FirefliesPiece | undefined;
  if (!FIREFLIES_SKILL.on || !w) return null;
  const p = b.sim.p, to = b.prog.target(p, 200), dir: -1 | 1 = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
  if (p.grounded && !p.climbing && !p.swim) {
    // (he left his way to stand by one behind bars: back to where he left it, and on)
    const left = offWay.get(b);
    if (left !== undefined && w.lanterns[left.i].lit && w.lanterns[left.i].row.x < p.x) offWay.delete(b);
    else if (left !== undefined && w.lanterns[left.i].lit && w.lanterns[left.i].k > 0.96) {
      if (!left.back && !barredAhead(b)) offWay.delete(b);
      else if (((left.back = true), Math.abs(p.x - left.x) > 24)) return { pad: on(left.x - p.x) };
      else { offWay.delete(b); b.prog.relocate?.(p, true); }
      return null;
    }
    // (one that floats, its water clear, at his lip: in, and it goes)
    const boat = w.lanterns.find((l) => l.to !== undefined && l.lit && l.k > 0.96 && Math.abs(l.x - p.x) < l.r + 60 && (l.to - p.x) * dir > 0);
    if (boat) return { pad: on(dir) };
    const i = w.byLantern(p.x, p.y);
    if (i < 0) {
      // (one further on along his floor, still empty: to it first, whatever the way on after it)
      const f = b.sim.platforms.find((q) => q.id === b.e.standingOnId), n = f && w.lanterns.find((q) => { const [a, z] = standOf(q.row), m = (a + z) / 2; return !q.lit && m > f.x && m < f.x + f.width && Math.abs(m - p.x) < 620 && Math.abs(q.y - p.y) < LANTERN.reach && (q.x - p.x) * b.way > -40; });
      if (n && !offWay.has(b)) offWay.set(b, { x: p.x, i: w.lanterns.indexOf(n) });
      return n ? { pad: on(standOf(n.row)[0] + standOf(n.row)[1] > 2 * p.x ? 1 : -1) } : null;
    }
    const l = w.lanterns[i], [a, z] = standOf(l.row), deep = dir > 0 ? p.x - a : z - p.x;
    if (l.lit && l.k > 0.96) return null;
    // (he goes a step in, lets go, and stands)
    if (deep < IN) return { pad: on(dir) };
    return { pad: {}, wait: true };
  }
  if (!p.swim) return null;
  // under a bunch he would brush
  const float = w.lanterns.find((l) => l.to !== undefined && l.lit && Math.abs(p.x - l.x) < l.r * 1.3);
  const low = w.bunches.find((q) => q.home && (q.x - p.x) * dir > -70 && (q.x - p.x) * dir < UNDER && p.swim && q.y + (q.row.r ?? BUG.r) > p.swim.surfaceY - 24);
  // (as deep as it takes and no deeper: his thumb held down on the bed is a duck, and he stops)
  const down = low && p.y < low.y + (low.row.r ?? BUG.r) + 96 ? { down: true } : {};
  if (float) {
    const half = Math.max(30, float.r * float.k) + LIGHT.kind, ahead = (p.x - float.x) * dir;
    // (it has come to its end: out)
    if (Math.abs(float.x - float.to!) < 6 && (float.to! - float.x0) * dir > 0) return { pad: on(dir) };
    if (ahead > half * 0.32) return { pad: { ...(p.vx * dir > 40 ? on(-dir) : {}), ...down } };
    return { pad: { ...on(dir), ...down } };
  }
  return low ? { pad: { ...on(dir), ...down } } : null;
}
/** a wall stands between him and the lip ahead: there is no going in from here, however light the water past it is (the way on is another) */
export function barredAhead(bot: unknown): boolean {
  const b = bot as Bot, p = b.sim.p;
  if (!b.e.pieces?.some((q) => q.kind === 'fireflies') || !p.grounded) return false;
  return b.sim.platforms.some((q) => q.type === 'solid' && q.y < p.y - 130 && q.y + q.height > p.y - 40 && Math.min(Math.abs(q.x - p.x), Math.abs(q.x + q.width - p.x)) < 170);
}
