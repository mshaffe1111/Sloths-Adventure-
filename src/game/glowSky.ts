/**
 * THE GLOWWORM SKY (R-165.634 item 5; reference/design/3-1.md beat 9, the signature): a glowworm dark may carry a SKY, one light set with
 * its own wide reach. At its named lip he stands still (GLOW_STILL, the glowworms' own patience) and the WHOLE roof wakes at once:
 * thousands of small lights over the grotto, every sleeping glowworm in that dark with them (the way down lit to the floor), and the
 * camera pulls out while it wakes, then comes home. Any stage whose dark names a sky gets it (no stage id: generalitycheck).
 *
 * Pure: the engine (engine.ts stepGlowworms / the zoom / the back pass) and its tests read these. The lights are baked ONCE into one
 * layer (glowSkyArt.ts) and drawn as one image a frame (PERFORMANCE-RULES §3: nothing allocated per frame).
 */
import { GLOW_STILL } from './zones.ts';

/** a sky: its lip (where a stop wakes it; his feet on the lip's top) and its box (where its lights hang; world px) */
export interface GlowSky {
  lip: { x0: number; x1: number; y: number };
  x0: number;
  x1: number;
  top: number;
  bottom: number;
}

export const SKY = {
  /** the stop that wakes it (s): the glowworms' own GLOW_STILL (zones.ts), so the lesson is the one he was taught */
  still: GLOW_STILL,
  /** the box over and under the lip (px): the roof above him and the grotto's air down to its floor (beat 9: 4 shelves of 300-400 px).
   * The roof sits this close over the lip so its band is IN the view at the moment, upright (pulled out, clear under the HUD) and sideways
   * (looking up) */
  above: 410,
  below: 1500,
  /** the ROOF (the lead's pass-2 ruling, 11-30: "the stars are a roof"): this share of the lights gathered in a band this deep under the
   * box's top; the rest a sparser field down the walls of the shaft, thinning slowly (half again every `fall` * ln 2 px), so the view's top
   * holds stars on every shelf of the long way down (pass 3: "UNDER THE STARS") */
  roof: 240,
  gather: 0.72,
  fall: 1100,
  /** under a woken sky every standable footing in its box keeps this much light of its own (the roof's light on the moss): soft holes
   * this wide every `footStep` px along its top, cut after the shade, so no ledge on the way down is darker than a lit dark beat's */
  footR: 95,
  footStep: 150,
  footA: 0.38,
  /** under a woken sky the grotto below its roof band goes evenly back toward the dark: the veil laid back over the lights at this
   * strength (the lead's (i): about half as bright), every glowworm keeping its own share of light, so no footing loses more than any other */
  shade: 0.62,
  /** sideways the camera LOOKS UP instead of pulling out (never a stretch, never wider than the box): his feet at least this share of
   * the view's height above its bottom edge */
  feetUp: 0.18,
  /** the camera while it wakes: eased out to this zoom over `pullIn`, held, eased home over `pullOut` (s) */
  zoom: 0.7,
  pullIn: 1.4,
  hold: 2.6,
  pullOut: 1.6,
  /** the roof's lights open over this long (s): all woken at once, but drawn opening, never snapped on */
  bloom: 1.1,
  /** one light per this many square px of the box, at most `maxStars` */
  per: 1800,
  maxStars: 4000,
  /** his feet within this of the lip's top, and his x within its ends plus this (px) */
  onLip: 6,
} as const;

/** is a stop at (`x`, his feet `feet`) on the sky's lip? */
export function skyStop(sky: GlowSky, x: number, feet: number): boolean {
  return x >= sky.lip.x0 - SKY.onLip && x <= sky.lip.x1 + SKY.onLip && Math.abs(feet - sky.lip.y) <= SKY.onLip;
}

const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** how far the camera is pulled out, 0 (home) .. 1 (all the way), `since` seconds after the sky woke (undefined: asleep) */
export function skyPull(since: number | undefined): number {
  if (since === undefined || since <= 0) return 0;
  if (since < SKY.pullIn) return smooth(since / SKY.pullIn);
  if (since < SKY.pullIn + SKY.hold) return 1;
  return 1 - smooth((since - SKY.pullIn - SKY.hold) / SKY.pullOut);
}

/** the camera's zoom factor for the sky (1 at home) */
export function skyZoom(since: number | undefined): number {
  return 1 - (1 - SKY.zoom) * skyPull(since);
}

/** how open the roof's lights are, 0..1, `since` seconds after it woke */
export function skyBloom(since: number | undefined): number {
  return since === undefined ? 0 : smooth(since / SKY.bloom);
}

/** a small seeded hash (0..1) */
function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * The sky's lights as a flat list [x, y, size, x, y, size, ...] (world px; size 0..1), seeded by the box so a stage's sky is the same every
 * load. Gathered on the roof (glowworms hang from it), a few down the drop. Called once, when the layer is baked.
 */
export function skyStars(sky: GlowSky): number[] {
  const w = Math.max(1, sky.x1 - sky.x0), h = Math.max(1, sky.bottom - sky.top);
  const n = Math.min(SKY.maxStars, Math.round((w * h) / SKY.per));
  const seed = Math.round(sky.lip.x0) * 7919 + Math.round(sky.lip.y) * 104729;
  const out: number[] = [];
  const roof = Math.min(SKY.roof, h);
  for (let i = 0; i < n; i++) {
    const u = hash(seed + i * 3), v = hash(seed + i * 3 + 1), s = hash(seed + i * 3 + 2);
    // (the ROOF: SKY.gather of them in its band, densest at the top (glowworms hang from the rock); the rest thinning fast below it)
    const y = v < SKY.gather ? (v / SKY.gather) ** 2 * roof : roof - Math.log(1 - (v - SKY.gather) / (1 - SKY.gather) * 0.999) * SKY.fall;
    out.push(sky.x0 + u * w, sky.top + Math.min(h, y), s);
  }
  return out;
}

/** the engine's wake for one sky, as a pure fold: the stop's clock and the moment it woke */
export interface SkyState { still: number; at: number | undefined; held?: number }

/**
 * Sideways, the look's let-go (the lead's (B): the way down stays visible): 1 while he keeps still on the lip; ANY input (a touch, or him
 * no longer still) and it is 0 at once and stays 0 for the rest of that wake, so the camera's aim is home the frame he moves.
 */
export function skyLetGo(held: number, touched: boolean): number {
  return touched ? 0 : held;
}

/**
 * One step: standing still (`still`: grounded and not walking, as the glowworms' wake reads it) ON the lip for SKY.still wakes the sky at
 * `t`, and every sleeping light in its dark with it, ALL at that one moment (`woke`: the engine's glowWake map, by id). Before that,
 * nothing; once woken, nothing more. Allocates nothing.
 */
export function skyWake(
  sky: GlowSky, st: SkyState, him: { x: number; feet: number; still: boolean }, t: number,
  lights: ReadonlyArray<{ sleep?: boolean; id?: number }>, woke: Map<number, number>, dt: number,
): SkyState {
  if (st.at !== undefined) return st;
  const on = him.still && skyStop(sky, him.x, him.feet);
  st.still = on ? st.still + dt : 0;
  if (st.still < SKY.still - 1e-9) return st;
  st.at = t;
  for (const l of lights) if (l.sleep && l.id !== undefined && !woke.has(l.id)) woke.set(l.id, t);
  return st;
}

/** the dark's lift over a woken sky: a hole this wide every `step` px over the screen's share of its box (px), at this strength */
export const SKY_HOLE = { r: 300, step: 360, a: 0.45 } as const;

/**
 * The veil's holes for a woken sky at `bloom` (0..1): a grid over the part of its box on screen (screen px into `out`), so the whole roof
 * reads lit; bounded by the screen (a phone's view at the pulled-out zoom holds at most about 4 x 5 of them).
 */
export function skyHoles(sky: GlowSky, bloom: number, cx0: number, cy0: number, vw: number, vh: number, out: Array<{ x: number; y: number; r: number; a?: number }>): void {
  if (bloom <= 0.01) return;
  const x0 = Math.max(sky.x0, cx0 - SKY_HOLE.r), x1 = Math.min(sky.x1, cx0 + vw + SKY_HOLE.r);
  // (the roof band only: below it the grotto keeps its dark, lit by its glowworms' own pools, the lead's (i))
  const y0 = Math.max(sky.top, cy0 - SKY_HOLE.r), y1 = Math.min(sky.top + SKY.roof, cy0 + vh + SKY_HOLE.r);
  if (x0 > x1 || y0 > y1) return;
  const gx = Math.floor(x0 / SKY_HOLE.step) * SKY_HOLE.step, gy = Math.floor(y0 / SKY_HOLE.step) * SKY_HOLE.step;
  for (let y = gy; y <= y1; y += SKY_HOLE.step) {
    for (let x = gx; x <= x1; x += SKY_HOLE.step) out.push({ x: x - cx0, y: y - cy0, r: SKY_HOLE.r * (0.6 + 0.4 * bloom), a: SKY_HOLE.a * bloom });
  }
}

/** the veil's shade under a woken sky at `bloom` (0..1), the view's top at world y `cy0`: from the roof band's foot (veil px), at its strength */
export function skyShade(sky: GlowSky, bloom: number, cy0: number): { y: number; a: number; keep?: ReadonlyArray<{ x: number; y: number; r: number; a?: number }>; keepN?: number } {
  return { y: sky.top + SKY.roof - cy0, a: SKY.shade * Math.max(0, Math.min(1, bloom)) };
}

/** what share of the lights (skyStars' flat list) inside the view `v` (world px) sit in its top third (NaN when none are in it) */
export function roofShare(stars: ReadonlyArray<number>, v: { x: number; y: number; w: number; h: number }): number {
  let on = 0, top = 0;
  for (let i = 0; i < stars.length; i += 3) {
    const x = stars[i], y = stars[i + 1];
    if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + v.h) continue;
    on++;
    if (y < v.y + v.h / 3) top++;
  }
  return on ? top / on : NaN;
}

/**
 * Sideways the camera LOOKS UP at the roof instead of pulling out (the lead's (iii): painted art never stretched, never wider than the
 * box): the view's top `camY` eased up by `pull` (skyPull, the same ease as the pull-out) toward the roof's top, but never so far that his
 * feet (`feet`) sit less than SKY.feetUp of the view's height `vh` above its bottom; never down. Pure; the engine's camera aims with it.
 */
export function skyLook(camY: number, sky: GlowSky, feet: number, vh: number, pull: number): number {
  if (pull <= 0) return camY;
  const look = Math.max(sky.top - vh * 0.04, feet - (1 - SKY.feetUp) * vh);
  return look >= camY ? camY : camY + (look - camY) * Math.min(1, pull);
}

/** at most this many footing lights a frame (a phone's view holds a dozen footings at most) */
const FOOT_MAX = 40;

/**
 * The light every standable footing (not decorative, not soil) of a woken sky's box keeps on screen: soft holes along its top (veil px,
 * the view's top-left at `cx0`, `cy0`) into `out`, whose objects are reused frame to frame (nothing allocated once it has grown). Returns
 * how many it filled.
 */
export function skyFootings(
  sky: GlowSky, bloom: number, plats: ReadonlyArray<{ x: number; y: number; width: number; decorative?: boolean; soil?: boolean }>,
  cx0: number, cy0: number, vw: number, vh: number, out: Array<{ x: number; y: number; r: number; a: number }>,
): number {
  if (bloom <= 0.01) return 0;
  let n = 0;
  for (const q of plats) {
    if (q.decorative || q.soil || q.y < sky.top + SKY.roof || q.y > sky.bottom || q.x + q.width < sky.x0 || q.x > sky.x1) continue;
    if (q.x + q.width < cx0 - SKY.footR || q.x > cx0 + vw + SKY.footR || q.y < cy0 - SKY.footR || q.y > cy0 + vh + SKY.footR) continue;
    const k = Math.max(1, Math.round(q.width / SKY.footStep));
    for (let i = 0; i < k && n < FOOT_MAX; i++, n++) {
      const o = out[n] ?? (out[n] = { x: 0, y: 0, r: 0, a: 0 });
      o.x = q.x + (q.width * (i + 0.5)) / k - cx0;
      o.y = q.y - 12 - cy0;
      o.r = SKY.footR;
      o.a = SKY.footA * bloom;
    }
  }
  return n;
}
