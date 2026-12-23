/**
 * deepDive — THE PICTURE IN DEEP OPEN WATER (ENG-W6MUD, for the swim's camera; engine.ts updateCamera). In a shallow pool the water's top is held a little over
 * the middle and the picture follows his dive half way (`half`, the swim's own rule), so his dive, the bed and his leap are all seen: that does not change.
 * Deeper, half way is not enough: from about 420 px down, sideways, he swam out of the foot of the picture. So:
 *   he never leaves it     his feet stay over DEEP.keep of its height, whatever else it wants
 *   it leads him           going down he is held a little over the middle, so more is seen of what he swims to; going up he is held low, for the same reason
 *   it stops at the bed    no more than DEEP.under px of ground under the water's bed is shown for the lead's sake
 * Water less than DEEP.from px deep keeps the swim's own picture, to the pixel. It turns from one to the other over DEEP.turn s: a thumb that dips and lets go does not rock it.
 */
/** where his feet are held, as a share of the picture's height from its top: going down, along, going up; and never lower than `keep` */
export const DEEP = { down: 0.56, along: 0.66, up: 0.76, keep: 0.84, under: 110, turn: 0.55, goes: 70, from: 380 } as const;

/** the share his feet are held at, a step later: `at` before it, `vy` how fast he goes down (px/s) */
export function deepLead(at: number, vy: number, dt: number): number {
  const want = vy > DEEP.goes ? DEEP.down : vy < -DEEP.goes ? DEEP.up : DEEP.along;
  return at + (want - at) * (1 - Math.exp(-dt / DEEP.turn));
}
/** the picture's top: `half` is the shallow pool's, `y` his feet and `vy` his speed down, `vh` its height; the water from `top` down to `bed`. (The eased picture
 *  trails what it aims at by `lag` s: aimed that much ahead of him it is where it should be) */
export function deepView(half: number, y: number, vy: number, vh: number, top: number, bed: number, at: number, lag: number): number {
  if (bed - top < DEEP.from) return half;
  const to = Math.max(top, Math.min(bed, y + vy * lag));
  return Math.max(half, Math.min(to - vh * at, bed + DEEP.under - vh), to - vh * DEEP.keep);
}
