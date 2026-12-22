/**
 * w5LightLook — how each mood of World 5's light row (w5LightRow.ts) is laid over the view, after the world is drawn (w5Play.ts drawLight).
 * The backdrop's own passage, strip by strip, is scenery.ts setLightBackdrop. The gold here is the gold every live World 5 stage has
 * (w5Look.ts drawW5Light), to the number.
 *
 * What a frame costs: at most what the gold afternoon does. The sun and its beams are gone (PASS.sun) before the first strip of the next
 * backdrop comes in; the two moods' washes are one fill, of a gradient mixed in WASH_STEPS steps, each made once and kept
 * (PERFORMANCE-RULES 2.3); a dark mood is dark in its backdrop's own strips (`grade`, baked in, free), and only lightly in the wash over the
 * world, so Pokey, the bark, the soft and what hurts stay as clear as in the gold.
 */
import type { LightBackdrop } from './scenery.ts';
import { LIGHT_KIND, LIGHT_STEM, passPart, type LightKind, type LightMood, type LightSource, type LightStop } from './w5LightRow.ts';
import type { W5Mood } from './w5Backdrop.ts';
import { drawW5Light } from './w5Look.ts';

type Rgba = readonly [number, number, number, number];
interface MoodLook {
  /** the wash, from the top left to the bottom, at 0, 0.55 and 1 */
  wash: readonly [Rgba, Rgba, Rgba];
  /** the low sun's glow and its beams (1: the gold afternoon's) */
  sun: number;
  /** the colour laid into its backdrop's strips (unset: the look's own, the gold afternoon's) */
  grade?: string;
  /** the look its level's ground, water and leaves take when a level opens in it (scenery.ts W5_MOOD_LOOKS) */
  base: W5Mood;
  /** how much of their light the lamps, lanterns and candles give (0 by day, 1 in the dark) */
  lights: number;
  /** the moon's soft shafts (0 none .. 1) */
  shafts?: number;
  /** petals coming down slow as snow (0 none .. 1) */
  snow?: number;
}
export const MOOD_LOOK: Record<LightMood, MoodLook> = {
  gold: { wash: [[255, 214, 128, 0.1], [255, 190, 120, 0.04], [255, 170, 150, 0.02]], sun: 1, base: 'gold', lights: 0.25 },
  dusk: { wash: [[255, 170, 120, 0.2], [203, 137, 147, 0.167], [160, 110, 170, 0.14]], sun: 0, base: 'dusk', grade: 'rgba(224, 138, 112, 0.07)', lights: 0.6 },
  // the last orange going, plum below it, the lamps already lit
  lamps: { wash: [[255, 140, 90, 0.1], [130, 60, 120, 0.12], [70, 30, 100, 0.16]], sun: 0, base: 'dusk', grade: 'rgba(60, 20, 70, 0.22)', lights: 1 },
  // under the leaves: warm, dim, hushed
  hall: { wash: [[255, 190, 120, 0.06], [120, 72, 40, 0.1], [60, 32, 30, 0.14]], sun: 0, base: 'dusk', grade: 'rgba(56, 32, 18, 0.6)', lights: 1 },
  // the blue hour
  evening: { wash: [[90, 120, 220, 0.1], [50, 74, 180, 0.13], [22, 32, 100, 0.28]], sun: 0, base: 'twilight', grade: 'rgba(16, 32, 98, 0.62)', lights: 1 },
  moon: { wash: [[190, 210, 255, 0.08], [110, 130, 220, 0.08], [26, 34, 104, 0.3]], sun: 0, base: 'night', grade: 'rgba(26, 36, 96, 0.12)', lights: 1, shafts: 1, snow: 1 },
  // dark wood, wine and honey
  candles: { wash: [[255, 180, 110, 0.06], [130, 60, 50, 0.1], [64, 22, 40, 0.15]], sun: 0, base: 'twilight', grade: 'rgba(48, 14, 26, 0.62)', lights: 1 },
};

type Mix = { a: LightMood; b: LightMood; k: number };
const mixed = (m: Mix, of: 'lights' | 'shafts' | 'snow'): number => {
  const A = MOOD_LOOK[m.a][of] ?? 0, B = MOOD_LOOK[m.b][of] ?? 0;
  return A + (B - A) * m.k;
};
/** how thick the slow petals fall in the light shown (0 none) */
export const lightSnow = (m: Mix): number => mixed(m, 'snow');

const WASH_STEPS = 32;
const washes = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasGradient>>();
function wash(ctx: CanvasRenderingContext2D, a: LightMood, b: LightMood, k: number): CanvasGradient {
  const n = Math.round(k * WASH_STEPS);
  const key = n === 0 ? a : n === WASH_STEPS ? b : `${a}>${b}:${n}`;
  let m = washes.get(ctx);
  if (!m) washes.set(ctx, (m = new Map()));
  let g = m.get(key);
  if (!g) {
    g = ctx.createLinearGradient(0, 0, 1, 0);
    const A = MOOD_LOOK[a].wash, B = MOOD_LOOK[b].wash, u = n / WASH_STEPS;
    [0, 0.55, 1].forEach((at, i) => {
      const c = A[i].map((v, j) => v + (B[i][j] - v) * u);
      g!.addColorStop(at, `rgba(${c.slice(0, 3).map(Math.round).join(', ')}, ${+c[3].toFixed(4)})`);
    });
    m.set(key, g);
  }
  return g;
}

/** a small picture made once and stretched where it is wanted: a lamp's round warm light, a moon shaft's soft bar */
const pics = new Map<string, HTMLCanvasElement>();
function pic(name: 'warm' | 'shaft'): HTMLCanvasElement | null {
  const hit = pics.get(name);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = name === 'warm' ? 128 : 64;
  cv.height = 128;
  const c = cv.getContext('2d');
  if (!c) return null;
  if (name === 'warm') {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, a] of [[0, 0.6], [0.15, 0.5], [0.38, 0.3], [0.68, 0.1], [1, 0]]) g.addColorStop(at, `rgba(255, ${Math.round(196 - at * 40)}, ${Math.round(112 - at * 40)}, ${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  } else {
    // (soft across, and fading down its length)
    const g = c.createLinearGradient(0, 0, 64, 0);
    for (const [at, a] of [[0, 0], [0.3, 0.6], [0.5, 1], [0.7, 0.6], [1, 0]]) g.addColorStop(at, `rgba(176, 204, 255, ${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 128);
    c.globalCompositeOperation = 'destination-in';
    const d = c.createLinearGradient(0, 0, 0, 128);
    for (const [at, a] of [[0, 1], [0.55, 0.6], [1, 0]]) d.addColorStop(at, `rgba(0, 0, 0, ${a})`);
    c.fillStyle = d;
    c.fillRect(0, 0, 64, 128);
  }
  pics.set(name, cv);
  return cv;
}

/** the player asked the phone for less motion: no flame breathes, no shaft drifts */
let calm: boolean | null = null;
const lessMotion = (): boolean => (calm ??= typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

/** a flame's breath at time t: a slow swell for a lamp, a quicker small one for a candle (1 at rest) */
export function lightBreath(kind: LightKind, x: number, t: number): number {
  if (lessMotion()) return 1;
  const p = x * 0.013;
  return kind === 'candle' ? 1 + 0.06 * Math.sin(t * 5.1 + p) + 0.04 * Math.sin(t * 8.3 + p * 2.1) : 1 + 0.05 * Math.sin(t * 1.4 + p) + 0.02 * Math.sin(t * 3.7 + p * 1.7);
}

/**
 * The light of the row over the view (screen space), `k` of the way from mood `a` to mood `b`; then the lamps', lanterns' and candles' own
 * light on what is near them (`cam`: the view's left top in the world)
 */
export function drawLightRow(ctx: CanvasRenderingContext2D, vw: number, vh: number, mix: Mix, t: number, sources: readonly LightSource[] = [], cam = { x: 0, y: 0 }): void {
  const { a, b, k } = mix;
  // (the sun goes in the passage's first part, and comes back in its last)
  const sun = MOOD_LOOK[a].sun * (1 - passPart('sun', k)) + MOOD_LOOK[b].sun * (1 - passPart('sun', 1 - k));
  drawW5Light(ctx, vw, vh, { sun: sun > 0.004 ? sun : 0, wash: wash(ctx, a, b, k) }, t);
  const moon = mixed(mix, 'shafts'), lit = mixed(mix, 'lights');
  if (moon <= 0.01 && (!sources.length || lit <= 0.01)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const quality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  const shaft = moon > 0.01 ? pic('shaft') : null;
  if (shaft) {
    const drift = lessMotion() ? 0 : 1;
    for (let i = 0; i < 3; i++) {
      const w = vh * (0.16 + 0.05 * i);
      ctx.save();
      ctx.globalAlpha = moon * (0.2 - 0.03 * i);
      ctx.translate((((i * 0.37 + 0.2) % 1) + drift * 0.015 * Math.sin(t * 0.07 + i)) * vw, -vh * 0.05);
      ctx.rotate(-0.3);
      ctx.drawImage(shaft, -w / 2, 0, w, vh * 0.95);
      ctx.restore();
    }
  }
  const warm = lit > 0.01 ? pic('warm') : null;
  if (warm) for (const q of sources) {
    const K = LIGHT_KIND[q.kind], x = q.x - cam.x, y = q.y - K.h * K.flame - cam.y;
    if (x < -K.reach || x > vw + K.reach || y < -K.reach || y > vh + K.reach) continue;
    const u = lightBreath(q.kind, q.x, t), r = K.reach * (0.94 + 0.06 * u);
    ctx.globalAlpha = Math.min(1, K.a * lit * u);
    ctx.drawImage(warm, x - r, y - r, r * 2, r * 2);
  }
  ctx.imageSmoothingQuality = quality;
  ctx.restore();
}

/** the backdrops to hold for the light shown: `pair` is the stop whose set and the next one's are held, `s` where the light is */
export function lightBackdrop(row: readonly LightStop[], pair: number, s: number): LightBackdrop {
  const next = Math.min(pair + 1, row.length - 1), a = row[pair].mood, b = row[next].mood;
  return { a: LIGHT_STEM[a], b: LIGHT_STEM[b], k: Math.min(1, Math.max(0, s - pair)), gradeA: MOOD_LOOK[a].grade, gradeB: MOOD_LOOK[b].grade, xA: pair ? row[pair].x : null, xB: next > pair ? row[next].x : null };
}
