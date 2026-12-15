/**
 * lineReach — where a hop off a SOLDIERS' LINE goes (World 4, 4-4 "Both Hands"; ENG-44A P5), flown by the engine's own steps in the
 * engine's order (engine.ts updateRope's let-go, then each air frame: physics.ts airStep (steer, the held jump's apex hang, gravity, the
 * move), glide.ts glideStep and glideBrake (the leaf, held), and the gust's push on top (zones.ts windPush: the engine adds windV to his
 * move in the air)). Never a formula: the broken line's check (direct/lay.ts brokenFaults) and the level check's line links
 * (levelCheck.ts lineLinks) both fly it, and the lines tests hold it to the real engine.
 *
 * Pure (no engine, no canvas). No stage id, world number, seed or x of its own.
 */
import { PHYS, airStep } from './physics.ts';
import { glideBrake, glideStep, newGlide } from './glide.ts';
import { HAND_REACH, HANG_DROP, ROPE_GRAB, ropeYAt } from './rope.ts';
import type { Rope } from './types.ts';

/** the engine's hop off a rope (engine.ts updateRope, a jump pressed while hanging): this fast sideways, this share of a jump's launch up */
export const LINE_HOP = { vx: 230, up: 0.82 } as const;
/** the engine's fixed step (s: the loop is locked at 30 a second) */
const DT = 1 / 30;
/** a hop is flown this long at most (s): longer than any fall onto a line or a ledge in reach */
const HOP_MAX = 3;

/** how he flies the hop: Jump held this long (s; 0 a tap), the leaf opened when it can (held and learned), the gust's push (px/s, + right;
 *  or its push at each moment of the flight, s from the let-go: a gust rising and dying as he flies) */
export interface HopHow { hold: number; leaf: boolean; wind: number | ((s: number) => number) }

/** what he can catch or land on: the lines (their ropes) and the ledges (platform tops) */
export interface HopTargets { ropes: readonly Rope[]; ledges: ReadonlyArray<{ x: number; y: number; width: number }> }

/**
 * The hop off line `from` at x `x` (his hands there), the way `dir`, his thumb on `dir` the whole flight: what it catches first (a line,
 * by the engine's catch band: his hands 12 px over to 30 px under it, inside its ends and ROPE_GRAB past them; the line hopped from is
 * never caught again), lands on (a ledge's top crossed falling, inside it), or null (he falls past all of them)
 */
export function lineHop(from: Rope, x: number, dir: -1 | 1, how: HopHow, to: HopTargets): { rope: Rope } | { ledge: { x: number; y: number; width: number } } | null {
  const b = { x, y: ropeYAt(from, x) + HANG_DROP, vx: dir * LINE_HOP.vx, vy: -PHYS.jumpV * LINE_HOP.up };
  const glide = newGlide();
  for (let t = 0; t < HOP_MAX; t += DT) {
    const held = t < how.hold;
    const y0 = b.y;
    airStep(b, DT, dir, held);
    // (the leaf: the engine brakes the fall before the move; airStep moved him at the unbraked speed, so the move is put right)
    const cap = glideStep(glide, { has: how.leaf, airborne: true, held, vy: b.vy }, DT);
    const vy = glideBrake(b.vy, cap, DT);
    b.y += (vy - b.vy) * DT;
    b.vy = vy;
    b.x += (typeof how.wind === 'number' ? how.wind : how.wind(t)) * DT;
    if (b.vy < 0) continue;
    const hand = b.y - HAND_REACH;
    for (const r of to.ropes) {
      if (r === from || b.x < r.x0 - ROPE_GRAB || b.x > r.x1 + ROPE_GRAB) continue;
      const ry = ropeYAt(r, Math.max(r.x0, Math.min(r.x1, b.x)));
      if (hand > ry - 12 && hand < ry + 30) return { rope: r };
    }
    for (const l of to.ledges) if (b.x >= l.x && b.x <= l.x + l.width && y0 <= l.y && b.y >= l.y) return { ledge: l };
  }
  return null;
}

/** does the best hop off `from`'s end at `x` (Jump held through the rise, the leaf open) reach `target` with this push (px/s)? */
export function hopReaches(from: Rope, x: number, dir: -1 | 1, wind: number, target: Rope | { x: number; y: number; width: number }, to: HopTargets, leaf: boolean): boolean {
  for (const hold of [0, 0.2, 0.4, 0.6, 3]) {
    const hit = lineHop(from, x, dir, { hold, leaf, wind }, to);
    if (hit && ('rope' in hit ? hit.rope === target : hit.ledge === target)) return true;
  }
  return false;
}
