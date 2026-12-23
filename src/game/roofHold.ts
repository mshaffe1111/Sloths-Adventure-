/**
 * A ROOF (Platform.roof): the one block that is stone from below. Every other block in the game lets him rise up through its underside (a
 * shelf he hops onto from under it), so a beam laid low over a gap held nobody down: he jumped up through it and glided across inside it.
 * Under a roof his DRAWN head meets the stone (he is drawn 89 px tall, his body is 48), and in the air its end is a wall to all of him.
 * Its top is a floor like any other's.
 */
import type { Platform } from './types.ts';

/** his feet stand at least this far under a roof's underside (px): his drawn height, as under a shut fig gate (fieldPlay.ts GATE.head) */
export const ROOF_HEAD = 89;
/** half of his width against a roof's end, the engine's wall's own */
const HALF = 19;

interface Body { x: number; y: number; vx: number; vy: number; grounded: boolean }

/** Is a body with its feet at `feet` in this roof's stone (its drawn head over the underside, its feet under the top)? */
const inside = (r: Platform, x: number, feet: number): boolean =>
  x + HALF > r.x && x - HALF < r.x + r.width && feet - ROOF_HEAD < r.y + r.height && feet > r.y + 6;

/**
 * One frame, after his move: from (x0, y0) to where he is now. Rising into the underside his feet stop under it and the climb is spent; moved
 * across into its end he is held at the end. On the ground nothing is done: a floor laid closer than his head under a roof is the level's fault
 * (roofFaults), never a trap.
 */
export function roofHold(p: Body, roofs: readonly Platform[], x0: number, y0: number): boolean {
  let hit = false;
  for (const r of roofs) {
    if (r.broken || !inside(r, p.x, p.y)) continue;
    if (!inside(r, x0, p.y) && !p.grounded) {
      p.x = x0 + HALF <= r.x + 1 ? r.x - HALF : r.x + r.width + HALF;
      p.vx = 0;
      hit = true;
    } else if (p.y < y0 && y0 - ROOF_HEAD >= r.y + r.height - 1) {
      p.y = r.y + r.height + ROOF_HEAD;
      if (p.vy < 0) p.vy = 0;
      hit = true;
    }
  }
  return hit;
}
