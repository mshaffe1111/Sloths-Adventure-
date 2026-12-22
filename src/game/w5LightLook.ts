/**
 * w5LightLook — how each mood of World 5's light row (w5LightRow.ts) is laid over the view, after the world is drawn (w5Play.ts drawLight).
 * The backdrop's own passage, strip by strip, is scenery.ts setLightBackdrop. The gold here is the gold every live World 5 stage has
 * (w5Look.ts drawW5Light), to the number.
 *
 * What a frame costs: at most what the gold afternoon does. The sun and its beams are gone (PASS.sun) before the first strip of the next
 * backdrop comes in, and the two moods' washes are one fill, of a gradient mixed in WASH_STEPS steps, each made once and kept
 * (PERFORMANCE-RULES 2.3).
 */
import type { LightBackdrop } from './scenery.ts';
import { LIGHT_STEM, passPart, type LightMood, type LightStop } from './w5LightRow.ts';
import type { W5Mood } from './w5Backdrop.ts';
import { drawW5Sun, fillView } from './w5Look.ts';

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
}
export const MOOD_LOOK: Record<LightMood, MoodLook> = {
  gold: { wash: [[255, 214, 128, 0.1], [255, 190, 120, 0.04], [255, 170, 150, 0.02]], sun: 1, base: 'gold' },
  dusk: { wash: [[255, 170, 120, 0.2], [203, 137, 147, 0.167], [160, 110, 170, 0.14]], sun: 0, base: 'dusk', grade: 'rgba(224, 138, 112, 0.07)' },
};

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

/** the light of the row over the view (screen space), `k` of the way from mood `a` to mood `b` */
export function drawLightRow(ctx: CanvasRenderingContext2D, vw: number, vh: number, mix: { a: LightMood; b: LightMood; k: number }, t: number): void {
  const { a, b, k } = mix;
  const down = passPart('sun', k), up = 1 - passPart('sun', 1 - k);
  // (the sun goes in the passage's first part, and comes back in its last)
  const sun = MOOD_LOOK[a].sun * (1 - down) + MOOD_LOOK[b].sun * up;
  ctx.save();
  if (sun > 0.004) drawW5Sun(ctx, vw, vh, t, sun, 'sun');
  fillView(ctx, wash(ctx, a, b, k), vw, vh, 0, 0, Math.atan2(vh, vw * 0.4), Math.hypot(vw * 0.4, vh));
  if (sun > 0.004) drawW5Sun(ctx, vw, vh, t, sun, 'beams');
  ctx.restore();
}

/** the backdrops to hold for the light shown: `pair` is the stop whose set and the next one's are held, `s` where the light is */
export function lightBackdrop(row: readonly LightStop[], pair: number, s: number): LightBackdrop {
  const a = row[pair].mood, b = row[Math.min(pair + 1, row.length - 1)].mood;
  return { a: LIGHT_STEM[a], b: LIGHT_STEM[b], k: Math.min(1, Math.max(0, s - pair)), gradeA: MOOD_LOOK[a].grade, gradeB: MOOD_LOOK[b].grade };
}
