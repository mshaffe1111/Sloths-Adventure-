/**
 * eyes — the AMBER EYE PAIR (W3-KIT K4; 3-3's end, 3-8, 3-9): two eyes far back in the dark, the Prowler watching. Scenery only: it has
 * no hit box, hurts nothing, sees nothing and blocks nothing. It rests open, half or shut, blinks on its own count, and when he comes
 * near it narrows, slides away into the dark and is gone.
 *
 * FAR BACK (the lead, 12-05): drawn behind the playfield on a layer that scrolls slower than his ground (eyeDrawnX), small and dim.
 * It is laid only where the backdrop is dark: the catalog picture carries a dark patch round the eyes whose rim shows on a lit wall
 * (the painted blink job cleans it; nothing here paints over it).
 *
 * Pure: where the lids and the pair stand at a moment (the piece steps it, pieces/eyesPiece.ts; eyesArt.ts draws it). The picture is
 * the catalog's w3-props#catEyes (one pose, open); half and shut are a lid drawn over it until the painted blink lands.
 */

export type EyePose = 'open' | 'half' | 'shut';

export interface EyePair {
  id: number;
  /** the middle of the pair (world px) */
  x: number;
  y: number;
  /** drawn width (px). Unset: EYES.w, a third of the catalog's near size: far back, about a third of Pokey's head */
  w?: number;
  /** how far back: the share of his ground's scroll it moves by along the way (1: with his ground; 0.5: half as fast, a layer well
   *  behind). Unset: EYES.depth. It is drawn BEHIND every floor and wall, and on screen it drifts up to (1 - depth) x half a screen
   *  either side of `x`: lay it over open, dark backdrop that wide */
  depth?: number;
  /** how it rests between blinks. Unset: open */
  pose?: EyePose;
  /** it blinks every this many seconds (unset: EYES.every; 0: never), first after `offset` s */
  every?: number;
  offset?: number;
  /** it is not there until he comes within this far of it along the way (px): then it opens. Unset: there from the start */
  appear?: number;
  /** it leaves when he comes within `near` px along the way: it narrows and slides `dx`, `dy` px over `secs` s (unset: EYES.leave), fading, and is gone */
  leave?: { near: number; dx: number; dy?: number; secs?: number };
}

export const EYES = {
  /** the picture's NEAR width (px): w3-props#catEyes 200x105 at 70 wide is 37 px tall, 0.42 of Pokey (the catalog's row; the ring's
   *  leap draws it so, engine.ts drawRingDrops), and the share of it a pair far back is drawn at (the lead, 12-05: "about a third of
   *  his head", so a player never takes it for a creature on his path) */
  near: 70,
  back: 0.34,
  /** the pair's drawn width far back (px): near x back */
  w: 24,
  /** it scrolls at this share of his ground's speed (a layer well behind the playfield), and is drawn this solid (dimmer than the cast) */
  depth: 0.5,
  dim: 0.82,
  /** a blink: the lids close over `down` s, stay shut `shut` s, open over `up` s */
  down: 0.09,
  shut: 0.07,
  up: 0.14,
  /** it blinks this often when its row does not say (s) */
  every: 3.4,
  /** it opens over this long when it appears, and slides away over this long (s) */
  open: 0.5,
  leave: 1.1,
  /** its opening in the dark (zones.ts lights, `far`), px at EYES.w: a hole just round the two eyes, so they glow and light nothing
   *  (not the cave behind them, not him) */
  glow: 17,
} as const;

/** how far the lids are closed at rest in a pose (0 open .. 1 shut) */
export const POSE_LID: Record<EyePose, number> = { open: 0, half: 0.52, shut: 1 };

/** the pose a lid reads as (the three the painted blink will have) */
export const poseOf = (lid: number): EyePose => (lid < 0.26 ? 'open' : lid < 0.86 ? 'half' : 'shut');

const BLINK = EYES.down + EYES.shut + EYES.up;

/** the lids at `t` s on the pair's own count (0 open .. 1 shut): its resting pose, and a blink at the end of every `every` s */
export function lidAt(e: Pick<EyePair, 'pose' | 'every' | 'offset'>, t: number): number {
  const rest = POSE_LID[e.pose ?? 'open'];
  const every = e.every ?? EYES.every;
  if (!(every > BLINK) || rest >= 1) return rest;
  const c = (((t - (e.offset ?? 0)) % every) + every) % every;
  const into = c - (every - BLINK);
  if (into < 0) return rest;
  const u = into < EYES.down ? into / EYES.down : into < EYES.down + EYES.shut ? 1 : 1 - (into - EYES.down - EYES.shut) / EYES.up;
  return rest + (1 - rest) * u;
}

export type EyePhase = 'hidden' | 'there' | 'leaving' | 'gone';

/** one pair as it runs: its phase, the seconds it has been in it, and its own count (s; it starts when it appears) */
export interface EyeRun { phase: EyePhase; t: number; count: number }

export const newEyeRun = (e: Pick<EyePair, 'appear'>): EyeRun => ({ phase: e.appear === undefined ? 'there' : 'hidden', t: 0, count: 0 });

/** one fixed step: `dx` how far he is from the pair along the way (px, either side) */
export function eyeStep(e: EyePair, r: EyeRun, dt: number, dx: number): void {
  r.t += dt;
  if (r.phase === 'hidden') {
    if (Math.abs(dx) <= (e.appear ?? Infinity)) { r.phase = 'there'; r.t = 0; r.count = 0; }
    return;
  }
  if (r.phase === 'gone') return;
  r.count += dt;
  if (r.phase === 'there' && e.leave && Math.abs(dx) <= e.leave.near) { r.phase = 'leaving'; r.t = 0; }
  if (r.phase === 'leaving' && r.t >= (e.leave?.secs ?? EYES.leave)) { r.phase = 'gone'; r.t = 0; }
}

const ease = (u: number) => u * u * (3 - 2 * u);

/** what a pair shows now: where it is, how shut its lids are, how solid it is (0 gone .. 1) */
export interface EyeShow { x: number; y: number; lid: number; alpha: number }

export function eyeShow(e: EyePair, r: EyeRun, out: EyeShow): EyeShow {
  out.x = e.x;
  out.y = e.y;
  if (r.phase === 'hidden' || r.phase === 'gone') { out.lid = 1; out.alpha = 0; return out; }
  const blink = lidAt(e, r.count);
  if (r.phase === 'there') {
    // (appearing: the lids lift from shut as it comes up out of the dark)
    const u = e.appear === undefined ? 1 : Math.min(1, r.t / EYES.open);
    out.lid = Math.max(blink, 1 - ease(u));
    out.alpha = ease(u);
    return out;
  }
  const u = Math.min(1, r.t / (e.leave?.secs ?? EYES.leave)), s = ease(u);
  out.x = e.x + (e.leave?.dx ?? 0) * s;
  out.y = e.y + (e.leave?.dy ?? 0) * s;
  // (leaving: it narrows first, then shuts as it slides off)
  out.lid = Math.max(blink, Math.min(1, POSE_LID.half * Math.min(1, u / 0.2) + (1 - POSE_LID.half) * Math.max(0, (u - 0.55) / 0.45)));
  out.alpha = 1 - s * s;
  return out;
}

/**
 * where a thing far back is drawn (world px on one axis) when the view's middle is at `mid`: at its own place when the view is centred
 * on it, and otherwise moved toward the view's middle, so it crosses the screen at `depth` of the speed his ground does
 */
export const eyeDrawn = (at: number, mid: number, depth: number): number => at + (mid - at) * (1 - depth);
