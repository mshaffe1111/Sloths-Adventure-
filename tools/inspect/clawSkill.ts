/**
 * THE BOTS AND THE CLAW (ENG-W6CLAW; clawRoot.ts): what a player who has met each move once does, on any stage's rows by its data, with the
 * game's own thumb. One hook in firsttimer.ts pad(). CLAW_SKILL.on off is the control: he does not know that down rolls him under or that a
 * glide catches, and the toy stops him at its first stump.
 *   under   a stump stands across his way on a marked root: he stops short of it and holds down
 *   along   hanging, he creeps his way; past the last stump, a flick up; round a round end the thumb just stays
 *   on      an end he can neither go round nor come up at: he lets go with a slide down, his way held, and the next root takes him
 *   leap    a marked root over a gap, its near end walled on top: off the lip at a run, the leaf held open till his claws have it
 */
import { clawSpan, isTop, roundsAt, type ClawRoot } from '../../src/game/clawRoot.ts';
import { clawRoom } from '../../src/game/clawReach.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

export const CLAW_SKILL = { on: true };
/** how near the stump he stops (px), and the lip he jumps from; the least gap he takes as one for the leaf; how far he sees (px) */
const NEAR = 70, LIP = 26, GAP = 200, SEES = 760, TALL = 160;

interface Bot {
  t: number;
  e: { standingOnId: number };
  sim: { p: PlayerState; platforms: Platform[]; stage: { clawRoots?: ClawRoot[] } };
  who: { stopReact: number };
  way: number;
  prog: { target(p: PlayerState, ahead: number): { x: number; y: number } | null };
}
/** what stands on it across his way: its stumps, and a trunk he cannot see the top of */
const walls = (r: ClawRoot): Array<{ x0: number; x1: number; up: number }> => [...(r.stumps ?? []), ...(r.trunk ? [{ ...r.trunk, up: Infinity }] : [])];
/** what he is in the middle of: the leap (its root, its way), and since when he has wanted the next thing */
const MIND = new WeakMap<object, { leap?: { id: number; dir: -1 | 1; /** he let go: no leaf, only his way held */ drop?: true }; dir?: -1 | 1; want?: string; since: number }>();

export function clawBotStep(bot: unknown): { pad: Pad; wait?: true } | null {
  const b = bot as Bot, roots = b.sim.stage.clawRoots;
  if (!CLAW_SKILL.on || !roots?.length) return null;
  const p = b.sim.p, m = MIND.get(b) ?? { since: b.t };
  MIND.set(b, m);
  // (hanging, he goes on the way he was going: a next step that lies on top of the very root he hangs from is no reason to turn round)
  const to = b.prog.target(p, 200), hung = p.clawStill !== undefined && m.dir !== undefined;
  const dir: -1 | 1 = m.leap ? m.leap.dir : hung ? m.dir! : to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : b.way < 0 ? -1 : 1;
  m.dir = dir;
  const on = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
  /** he has seen it for as long as he takes to act on a thing */
  const ready = (what: string): boolean => { if (m.want !== what) { m.want = what; m.since = b.t; } return b.t - m.since >= b.who.stopReact; };
  if (p.clawTurn !== undefined) return { pad: {} };
  if (p.clawStill !== undefined) {
    m.leap = undefined;
    const y = p.y - 86, r = roots.find((q) => p.x >= q.x0 - 41 && p.x <= q.x1 + 41 && Math.abs(q.y + q.thick - y) < 2);
    if (!r) return null;
    const end = clawSpan(r)[dir > 0 ? 1 : 0], left = (end - p.x) * dir;
    const stumpAhead = walls(r).some((q) => (dir > 0 ? q.x1 : -q.x0) > p.x * dir - 24);
    if (r.roll && !stumpAhead && clawRoom(r, p.x, b.sim.platforms) && left > 24) return ready('up') ? { pad: { jump: true, press: true } } : { pad: {}, wait: true };
    if (left > 1 || roundsAt(r, dir)) return { pad: on(dir) };
    if (!ready('drop')) return { pad: {}, wait: true };
    m.leap = { id: r.id, dir, drop: true };
    return { pad: { down: true } };
  }
  if (m.leap) {
    // (off a root or a lip: his way held, the leaf open, till he has hold of it or is down)
    if (!p.grounded && !p.swim) return { pad: m.leap.drop ? on(m.leap.dir) : { ...on(m.leap.dir), jump: true } };
    m.leap = undefined;
  }
  if (!p.grounded) return null;
  const here = roots.find((r) => isTop(r, b.e.standingOnId));
  if (here) {
    const s = here.roll && walls(here).find((q) => q.up > TALL && (dir > 0 ? q.x0 - p.x : p.x - q.x1) > -10 && (dir > 0 ? q.x0 - p.x : p.x - q.x1) < NEAR);
    if (s) return ready('under') ? { pad: { down: true } } : { pad: {}, wait: true };
  }
  const floor = b.sim.platforms.find((q) => q.id === b.e.standingOnId);
  if (!floor) return null;
  const lip = dir > 0 ? floor.x + floor.width : floor.x;
  for (const r of roots) {
    const near = dir > 0 ? r.x0 : r.x1, gap = (near - lip) * dir, wall = walls(r).some((q) => q.up > TALL && Math.abs((dir > 0 ? q.x0 : q.x1) - near) < 60);
    // (or high up with nothing on top to land on from here: its near end grows out of what holds it)
    const high = !!r.grown?.some((g) => g.end === -dir) && r.y < floor.y;
    if (r === here || !r.catch || !(wall || high) || gap < GAP || (near - p.x) * dir > SEES) continue;
    // (a higher ledge between is where he goes from, not this one)
    if (b.sim.platforms.some((q) => q !== floor && q.y < floor.y - 8 && !roots.some((c) => isTop(c, q.id)) && q.type === 'solid' && q.y > r.y - 40 && (q.x + q.width / 2 - p.x) * dir > 0 && (near - q.x - q.width / 2) * dir > 0)) continue;
    // (lower than his hands can come down to it from: not from here)
    if (floor.y > r.y + r.thick + 70) continue;
    if ((lip - p.x) * dir > LIP) return { pad: on(dir) };
    m.leap = { id: r.id, dir };
    return { pad: { ...on(dir), jump: true, press: true } };
  }
  return null;
}
