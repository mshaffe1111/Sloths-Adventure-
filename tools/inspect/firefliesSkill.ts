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
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null; relocate?(p: { x: number; y: number }, level?: boolean): void; pts?: ReadonlyArray<{ x: number; y: number }> };
}
/** the circle he is dropping into */
const dropping = new WeakMap<object, { x: number; r: number }>();
/** where he left his way for a lantern, and which */
const offWay = new WeakMap<object, { x: number; i: number; back?: boolean }>();
export function firefliesBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, w = b.e.pieces?.find((q) => q.kind === 'fireflies') as FirefliesPiece | undefined;
  if (!FIREFLIES_SKILL.on || !w) return null;
  const p = b.sim.p, to = b.prog.target(p, 200), dir: -1 | 1 = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
  // LET GO: up on a limb with one of Flicker's circles under its lip and no limb further on, he walks off it, and steers for the middle as he falls
  const under = dropping.get(b);
  if (under && !p.grounded && !p.swim && !p.climbing) { const d = under.x - p.x; return { pad: Math.abs(d) > under.r * 0.55 ? on(d) : {} }; }
  dropping.delete(b);
  if (p.grounded && !p.climbing && !p.swim) {
    const limb = b.sim.platforms.find((q) => q.id === b.e.standingOnId), lip = limb ? (dir > 0 ? limb.x + limb.width : limb.x) : NaN;
    const drop = w.lanterns.find((q) => q.lit && q.k > 0.96 && q.to === undefined && q.water && limb && limb.y < q.water.y - 120 && Math.abs(lip + dir * 34 - q.water.x) < q.r - 20);
    if (drop && Math.abs(lip - p.x) < 260 && !notIn(b)) { dropping.set(b, { x: drop.water!.x, r: drop.r }); return { pad: on(dir) }; }
    // (up on a limb over gray with a light that goes to and fro under its lip, and nothing further on in reach: he waits at the lip till it is under him as he
    //  comes down, clear of its bunch, and lets himself off)
    const o = (b.e as unknown as { openW?: { litAt(x: number, s?: number): boolean } | null }).openW, sea = limb && o ? b.sim.stage.openWater?.find((q) => lip + dir * 40 > q.x0 && lip + dir * 40 < q.x1 && limb.y < q.y - 100) : undefined;
    const rides = sea ? w.bunches.filter((q) => { const l = (sea as unknown as { lights?: Array<{ id?: string; to?: number }> }).lights?.find((k) => k.id !== undefined && k.id === q.row.light); return l?.to !== undefined; }) : [];
    if (limb && o && rides.length && !b.sim.platforms.some((q) => q !== limb && q.type === 'solid' && !q.bed && q.y < sea!.y && (dir > 0 ? q.x : -q.x - q.width) - dir * lip > 0 && (dir > 0 ? q.x - lip : lip - q.x - q.width) < 420)) {
      if ((lip - p.x) * dir > 34) return { pad: on(dir) };
      const x = lip + dir * 90, go = [0.45, 0.6, 0.9].every((s) => o.litAt(x - 30, s) && o.litAt(x + 30, s)) && rides.every((q) => q.home && Math.abs(q.x - x) > 112);
      if (!go) return { pad: {}, wait: true };
      dropping.set(b, { x, r: 110 });
      return { pad: on(dir) };
    }
    // (Flicker's boat is on its way to him, where he stands: he waits for it at the lip)
    const come = w.lanterns.find((l) => l.to !== undefined && l.lit && w.waitsFor(p, b.sim.platforms, l) !== null);
    if (come) {
      const at = w.waitsFor(p, b.sim.platforms, come)!, f = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
      if ((come.to! - come.x0) * dir > 0 && f && (come.to! - f.x) * dir > f.width && Math.abs(come.x - at) > 8 && (dir > 0 ? f.x + f.width - p.x : p.x - f.x) < 60) return { pad: {}, wait: true };
    }
    // (he left his way to stand by one behind bars: back to where he left it, and on)
    const left = offWay.get(b);
    if (left !== undefined && w.lanterns[left.i].lit && w.lanterns[left.i].row.x < p.x) offWay.delete(b);
    else if (left !== undefined && w.lanterns[left.i].lit && w.lanterns[left.i].k > 0.96) {
      // (nor when his way goes up from here: he turns to it where he stands)
      if (!left.back && (!barredAhead(b) || wayHere(b))) { offWay.delete(b); b.prog.relocate?.(p, true); }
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
  // (stepped off a lip toward a bunch that hangs over the water ahead: he lets himself in, and does not leap up through it)
  if (!p.swim && !p.climbing && !p.grounded && p.vy > -40) {
    const r = b.sim.stage.openWater?.find((q) => p.x > q.x0 - 30 && p.x < q.x1);
    if (r && p.y > r.y - 60 && w.bunches.some((q) => q.home && q.y < r.y && (q.x - p.x) * dir > 0 && (q.x - p.x) * dir < 460)) return { pad: on(dir) };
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
/** his way has a point within a few steps of him, on this floor */
const wayHere = (b: Bot): boolean => !!b.prog.pts?.some((q) => Math.abs(q.x - b.sim.p.x) < 70 && Math.abs(q.y - b.sim.p.y) < 40);
/** a wall stands between him and the lip ahead: there is no going in from here, however light the water past it is (the way on is another) */
/** nothing for the light's own skill here (firsttimer.ts pad): bars stand before the lip, or he is up on a limb and his way goes on along the next one, over the water */
export function notIn(bot: unknown): boolean {
  if (barredAhead(bot)) return true;
  const b = bot as Bot, p = b.sim.p;
  if (!b.e.pieces?.some((q) => q.kind === 'fireflies') || !p.grounded) return false;
  const f = b.sim.platforms.find((q) => q.id === b.e.standingOnId), w = b.sim.stage.openWater?.find((q) => p.x > q.x0 - 200 && p.x < q.x1);
  if (!f || !w) return false;
  const dir = b.way < 0 ? -1 : 1, lip = dir > 0 ? f.x + f.width : f.x;
  if (f.y > w.y - 120) return outAbove(b, f, lip, dir);
  return b.sim.platforms.some((q) => q !== f && q.type === 'solid' && q.width >= 60 && Math.abs(q.y - f.y) < 110 && ((dir > 0 ? q.x : q.x + q.width) - lip) * dir > 4 && ((dir > 0 ? q.x : q.x + q.width) - lip) * dir < 330);
}
/** a root over his head goes further out over the gray, and no light ever comes to the lip he stands at: the way is up there */
function outAbove(b: Bot, f: { x: number; width: number; y: number }, lip: number, dir: -1 | 1): boolean {
  const o = (b.e as unknown as { openW?: { litAt(x: number, s?: number): boolean } | null }).openW;
  if (!o || !b.sim.platforms.some((q) => q.type === 'solid' && !q.bed && q.y < f.y - 60 && q.y > f.y - 180 && q.x < lip && q.x + q.width > lip && (dir > 0 ? q.x + q.width - lip : lip - q.x) > 90)) return false;
  for (let s = 0; s < 9; s += 0.25) if (o.litAt(lip + dir * 40, s)) return false;
  return true;
}
export function barredAhead(bot: unknown): boolean {
  const b = bot as Bot, p = b.sim.p;
  if (!b.e.pieces?.some((q) => q.kind === 'fireflies') || !p.grounded) return false;
  return b.sim.platforms.some((q) => q.type === 'solid' && q.y < p.y - 130 && q.y + q.height > p.y - 40 && Math.min(Math.abs(q.x - p.x), Math.abs(q.x + q.width - p.x)) < 170);
}
