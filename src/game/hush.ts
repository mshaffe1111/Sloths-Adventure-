/**
 * hush — the hunted ground's pieces (3-5's kit, ENG-35G): the BORDER and its hush, the LANTERNS (a checkpoint a hunter will not enter),
 * the TANGLE (a soft catch, back at the last lantern), DRY LEAVES (a floor that makes a noise on every step) and the MOSS CURTAIN (a
 * hanging cover in the front layer). Each is a row a level lays (direct/lay.ts); this file holds their numbers, their checks and the
 * pure reads the engine makes of them each step. No canvas, no engine, no stage ids.
 *
 * Sizes are against Pokey (his drawn height, POKEY_H): a curtain ~1.4 of him, a lantern ~0.8 of him.
 */
import type { Sound } from './heroNoise.ts';
import type { LurePost } from './predators/lure.ts';

/** Pokey's drawn height (px; dressArt.ts POKEY_H): every piece here is sized against it */
export const POKEY_H = 89.1;

export const HUSH = {
  /** the lantern: its drawn height (~0.8 of Pokey), and the reach a hunter that fears it will not come inside (px along the ground) */
  lantern: { h: Math.round(POKEY_H * 0.8), w: 52, reach: 240, fear: 'lantern', /** its light's ring in a dark stretch (px): under its reach */ glow: 170, /** a put-back to a lantern stands him this far off its middle, the side he came from: beside the stone, in its light */ stand: 60 },
  /** the edge glow: a lantern this far off screen (px) or nearer shows its glow on that edge; its radius on the screen (CSS px) */
  edge: { far: 2200, r: 110 },
  /** the moss curtain: its drawn height (~1.4 of Pokey), and its width (the cover is this wide, as 3-2's fern is FERN_W) */
  curtain: { h: Math.round(POKEY_H * 1.4), w: 150 },
  /** the border: the hush comes in over `fade` seconds past its x, and goes out as fast back over it */
  border: { fade: 1.2, cool: 0.16, vignette: 0.42 },
  /**
   * dry leaves: a step every `step` px walked on them; a walk's step carries `walk` px, a creep's (at or under `creepV` px/s) `creep`;
   * standing (at or under the stillness speed, stillness.ts) makes none
   */
  leaves: { step: 56, walk: 300, creep: 140, creepV: 120, still: 25 },
  /** the tangle: the thorns curl over him this long (s), then the warm fade */
  tangle: { curl: 0.8 },
  /** a noise ring (the muted phone's sound): it opens to its sound's reach over `life` s, drawn at most this wide on screen (world px) */
  ring: { life: 0.7, maxR: 72, k: 0.22 },
} as const;

/** a lantern as a level lays it (direct/lay.ts Beat.lanterns): where it stands and the floor under it */
export interface Lantern { x: number; y: number }
/** a strip of dry leaves along a floor (direct/lay.ts Beat.leaves): its ends and the floor's top */
export interface LeafStrip { x0: number; x1: number; y: number }
/** the border (direct/lay.ts DirectLayout.border): its x and which way is in (+1: right of it is the hunted ground) */
export interface Border { x: number; dir: 1 | -1 }

/** the lure post a lantern is: a hunter that fears 'lantern' is turned off at its reach (predators/lure.ts stepLures) */
export const lanternPost = (l: Lantern): LurePost => ({ x: l.x, y: l.y, fear: HUSH.lantern.fear, reach: HUSH.lantern.reach });

/** is he past the border (inside the hunted ground)? */
export const pastBorder = (b: Border, x: number): boolean => (x - b.x) * b.dir > 0;

/** one step of the hush (0 warm .. 1 hushed): eases toward 1 past the border, toward 0 back over it */
export function stepHush(k: number, b: Border | undefined, x: number, dt: number): number {
  if (!b) return 0;
  const want = pastBorder(b, x) ? 1 : 0;
  const d = dt / HUSH.border.fade;
  return want > k ? Math.min(want, k + d) : Math.max(want, k - d);
}

/** the leaf strip under his feet (grounded, on its floor, between its ends), or null */
export function leafUnder(strips: readonly LeafStrip[], p: { x: number; y: number; grounded: boolean }): LeafStrip | null {
  if (!p.grounded) return null;
  for (const s of strips) if (p.x >= s.x0 && p.x <= s.x1 && Math.abs(p.y - s.y) < 10) return s;
  return null;
}

/** how far he has walked on leaves since the last step's sound (px) */
export interface LeafState { walked: number }
export const newLeaves = (): LeafState => ({ walked: 0 });

/**
 * One fixed step on the leaves: every HUSH.leaves.step px walked on a strip is a step, and a step is a sound (a walk's carries further
 * than a creep's); standing makes none, and off the leaves the count starts over. Returns the sound made this step, or null
 */
export function leafStep(s: LeafState, strips: readonly LeafStrip[], p: { x: number; y: number; vx: number; grounded: boolean }, dt: number, t: number): Sound | null {
  const L = HUSH.leaves;
  const sp = Math.abs(p.vx);
  if (!leafUnder(strips, p) || sp <= L.still) {
    if (!leafUnder(strips, p)) s.walked = 0;
    return null;
  }
  // (the first step onto the leaves sounds at once: a foot set down on them)
  const first = s.walked === 0;
  s.walked += sp * dt;
  if (!first && s.walked < L.step) return null;
  if (!first) s.walked -= L.step;
  else s.walked = Math.max(s.walked, 1e-6);
  return { x: p.x, y: p.y, t, r: sp <= L.creepV ? L.creep : L.walk, from: 'leaves' };
}

/** the last lantern he has reached (the furthest along the way on, `dir`), or null */
export function lastLantern(lanterns: readonly (Lantern & { reached?: boolean })[], dir: 1 | -1 = 1): Lantern | null {
  let best: Lantern | null = null;
  for (const l of lanterns) if (l.reached && (!best || (l.x - best.x) * dir > 0)) best = l;
  return best;
}

/** where the edge glow sits for the lantern nearest the view and off it: the screen side (-1 left, +1 right) and its strength, or null */
export function edgeGlow(lanterns: readonly Lantern[], viewX0: number, viewX1: number): { side: -1 | 1; k: number; x: number; y: number } | null {
  let best: { side: -1 | 1; k: number; x: number; y: number } | null = null;
  let bestD = Infinity;
  for (const l of lanterns) {
    if (l.x >= viewX0 && l.x <= viewX1) return null; // one in sight: he can see where to run
    const d = l.x < viewX0 ? viewX0 - l.x : l.x - viewX1;
    if (d > HUSH.edge.far || d >= bestD) continue;
    bestD = d;
    best = { side: l.x < viewX0 ? -1 : 1, k: 1 - 0.6 * (d / HUSH.edge.far), x: l.x, y: l.y };
  }
  return best;
}

/** the rows' checks (direct/lay.ts runs them on every layout): each lantern on a floor, each strip on a floor, the border inside the world */
export function hushFaults(
  rows: { lanterns: readonly Lantern[]; leaves: readonly LeafStrip[]; curtains: ReadonlyArray<{ x: number; y: number }>; border?: Border },
  floors: ReadonlyArray<{ x: number; y: number; width: number }>,
  width: number,
): string[] {
  const out: string[] = [];
  const on = (x: number, y: number) => floors.some((f) => x >= f.x && x <= f.x + f.width && Math.abs(f.y - y) < 1);
  for (const l of rows.lanterns) if (!on(l.x, l.y)) out.push(`lantern at ${l.x} stands on no floor at ${l.y}`);
  // (where a put-back stands him, beside it: on the same floor; `dir` the way on, the border's, else +1)
  const dir = rows.border?.dir ?? 1;
  for (const l of rows.lanterns) if (on(l.x, l.y) && !on(l.x - dir * HUSH.lantern.stand, l.y)) out.push(`lantern at ${l.x}: no floor beside it at ${l.x - dir * HUSH.lantern.stand} to be put back on`);
  for (const s of rows.leaves) {
    if (s.x1 - s.x0 < HUSH.leaves.step) out.push(`leaf strip ${s.x0}-${s.x1} is shorter than one step (${HUSH.leaves.step} px)`);
    if (!on(s.x0, s.y) || !on(s.x1, s.y)) out.push(`leaf strip ${s.x0}-${s.x1} is not on one floor at ${s.y}`);
  }
  for (const c of rows.curtains) {
    const half = HUSH.curtain.w / 2;
    if (!on(c.x - half + 10, c.y) || !on(c.x + half - 10, c.y)) out.push(`curtain at ${c.x} hangs over no floor at ${c.y} across its width`);
  }
  const b = rows.border;
  if (b && (b.x <= 0 || b.x >= width)) out.push(`border at ${b.x} is outside the world (0-${width})`);
  if (b) for (const l of rows.lanterns) if (Math.abs(l.x - b.x) < HUSH.lantern.reach) out.push(`lantern at ${l.x} is within its reach of the border (${b.x}): its light would sit across the line`);
  return out;
}
