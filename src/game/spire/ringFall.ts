/**
 * A FALL TO THE RING BELOW MAKES THE RING HE FELL FROM WHOLE (ENG-SPIRECRUMBLE; STAGE-RULES §1 "a required crumbling platform is whole
 * again when he respawns"). On a spire a miss lands on the ring below at no cost (ringCatch.ts): no life is lost and there is no soft fall,
 * so the engine's set-back (engine.ts crumbledWhole) never runs. Without this rule the ledge he broke would wait regrow.ts's 30-35 s off
 * screen, and back up the vine after ~6 s he would face a hole where a crumbling ledge stood (4-9 run B: whole only after 40 s).
 *
 * THE RULE, one for every spire, none in a level: the moment he LANDS on a ring lower than the last ring floor he stood on, every
 * crumbling ledge on the rings from that one down to just above where he landed is whole again: its crack and its timer are gone, along
 * the whole strip (every turn's copy is the same place round the spire). Landing is the earliest moment he is surely off that ring, and it
 * holds whatever way he goes back up (a vine, a door, steps, a jump). He is standing a ring (ringH) below, so he can never be on a ledge
 * as it comes whole, and the guard below keeps any ledge his body overlaps as it is anyway.
 *
 * Pure: the engine calls it at the landing (engine.ts, a spire stage only; a stage with no spire never calls it).
 */
import type { SpireSpec } from './spire.ts';
import type { Platform } from '../types.ts';

/** the ring a floor's top is on (0 the foot, 1 the ring over it ...), or null: off the rings' grid (as ringCatch.ts ringOf) */
export function ringAt(s: SpireSpec, y: number): number | null {
  const k = (s.ringY - y) / s.ringH;
  return Math.abs(k - Math.round(k)) < 1e-6 ? Math.round(k) : null;
}

/** his body's box overlaps the platform (regrow.ts mayRegrow's own test): a ledge never comes whole round him */
const inside = (p: Platform, hero: { x: number; y: number }): boolean =>
  hero.x + 20 > p.x && hero.x - 20 < p.x + p.width && hero.y > p.y - 70 && hero.y < p.y + p.height + 10;

/**
 * He has landed on a floor at `landY` and the last ring floor he stood on was `fromY` (null: none yet). When the landing is on a lower
 * ring, every crumbling ledge on the rings from `fromY`'s down to the one over the landing is made whole (broken off, its timer and its
 * regrow cleared), except one his body overlaps. Returns the ledges that WERE broken and are whole now (the engine shows each one re-form).
 */
export function ringFallWhole(s: SpireSpec, fromY: number | null, landY: number, platforms: readonly Platform[], hero: { x: number; y: number }): Platform[] {
  if (fromY === null) return [];
  const from = ringAt(s, fromY), to = ringAt(s, landY);
  if (from === null || to === null || to >= from) return [];
  const out: Platform[] = [];
  for (const p of platforms) {
    if (p.type !== 'fragile') continue;
    const k = ringAt(s, p.y);
    if (k === null || k <= to || k > from || inside(p, hero)) continue;
    if (p.broken) out.push(p);
    p.broken = false;
    p.fragileTimer = undefined;
    p.regrowAt = undefined;
  }
  return out;
}
