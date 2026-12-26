/**
 * w5LightLook — how each mood of World 5's light row (w5LightRow.ts) is laid. The backdrop's own passage is scenery.ts setLightBackdrop.
 *
 * WHAT IS BRIGHT IS BEHIND HIM (the lead, 12-22, on 5-1's upright stills: the sunbeams lay over Pokey, the petals and the earth, and a
 * child lost him). drawLightBehind, straight after the backdrop and before the world: the low sun's glow, its beams, the moon's shafts, all
 * soft, all gone by the ground line. drawLightRow, after the world: one light wash, kept thin where he stands (WASH_ON_HIM), and the lamps'
 * own light on what is near them.
 *
 * What a frame costs: less than the live gold afternoon. The sun and its beams are small pictures stretched over the sky only, and gone
 * (PASS.sun) before the next sky comes in; the two moods' washes are one fill, of a gradient mixed in WASH_STEPS steps, each made once
 * and kept (PERFORMANCE-RULES 2.3); a dark mood is dark in its backdrop's own strips (`grade`, baked in, free).
 */
import { canvasLost } from './canvasLost.ts';
import type { LightBackdrop } from './scenery.ts';
import { stampSoft } from './softStamp.ts';
import { newStillView, stillView, type StillView } from './stillView.ts';
import { clearings, LIGHT_KIND, lightStem, moodAt, oneForest, passPart, risePart, type LightBy, type LightKind, type LightMood, type LightSource, type LightStop } from './w5LightRow.ts';
import type { W5Mood } from './w5Backdrop.ts';
import { fillView } from './w5Look.ts';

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
  /** the colour laid on a painted trunk that stands in this light (a carving's), so it is of one wood with the backdrop's trees there: the
   *  kit's bark is painted in daylight beige (unset: as painted) */
  bark?: string;
  /** the night laid on the great tree, whose wood is painted violet already (w5NightWood.ts; unset: as painted), and how much moonlit moss
   *  its thin boughs carry (0 none .. 1) */
  wood?: string;
  /** the colour of a bough or a fallen trunk he walks on where no great tree stands: of one wood with the painted trees behind it (unset: `wood`, at half) */
  limb?: string;
  rim?: number;
  /** how bright the moon lies along the great tree's top edges (0 none .. 1) */
  edgeLight?: number;
  /** the mist in an open drop, and the dark it sinks into (w5GapMist.ts; r, g, b) */
  mist: readonly [number, number, number];
  deep: readonly [number, number, number];
  /** the moon's soft shafts (0 none .. 1) */
  shafts?: number;
  /** petals coming down slow as snow (0 none .. 1) */
  snow?: number;
}
/** the most the wash may weigh where he stands (the wash's middle stop) */
export const WASH_ON_HIM = 0.1;
const TEA: MoodLook = { wash: [[255, 186, 104, 0.1], [255, 160, 100, 0.03], [80, 30, 50, 0.1]], sun: 0, base: 'dusk', grade: 'rgba(74, 24, 56, 0.25)', bark: 'rgba(50, 34, 84, 0.6)', wood: 'rgba(110, 58, 60, 0.5)', limb: 'rgba(146, 84, 84, 0.58)', mist: [158, 112, 122], deep: [38, 22, 32], lights: 1 };
export const MOOD_LOOK: Record<LightMood, MoodLook> = {
  gold: { wash: [[255, 214, 128, 0.1], [255, 190, 120, 0.04], [255, 170, 150, 0.02]], sun: 1, base: 'gold', mist: [232, 198, 184], deep: [46, 28, 22], lights: 0.25 },
  dusk: { wash: [[255, 170, 120, 0.14], [203, 137, 147, 0.09], [130, 80, 150, 0.16]], sun: 0, base: 'dusk', grade: 'rgba(224, 138, 112, 0.07)', bark: 'rgba(96, 48, 138, 0.5)', wood: 'rgba(110, 60, 80, 0.4)', mist: [186, 146, 176], deep: [48, 32, 42], lights: 0.6 },
  // the last orange going, plum below it, the lamps already lit
  lamps: { wash: [[255, 140, 90, 0.1], [130, 60, 120, 0.09], [70, 30, 100, 0.18]], sun: 0, base: 'dusk', grade: 'rgba(60, 20, 70, 0.22)', bark: 'rgba(80, 28, 108, 0.6)', wood: 'rgba(90, 40, 70, 0.45)', mist: [112, 70, 114], deep: [26, 11, 22], lights: 1 },
  // the tea hour: amber low between the trees, lamps on white cloths
  hall: TEA, clearing: TEA,
  // and dusk down on it: plum, so the lanterns are the light
  late: { wash: [[255, 170, 110, 0.05], [120, 60, 120, 0.05], [46, 16, 60, 0.16]], sun: 0, base: 'dusk', grade: 'rgba(40, 12, 66, 0.5)', bark: 'rgba(44, 24, 84, 0.6)', wood: 'rgba(60, 28, 56, 0.5)', limb: 'rgba(112, 62, 70, 0.62)', mist: [104, 66, 112], deep: [24, 11, 30], lights: 1 },
  // the blue hour
  evening: { wash: [[90, 120, 220, 0.1], [50, 74, 180, 0.1], [22, 32, 100, 0.28]], sun: 0, base: 'twilight', grade: 'rgba(16, 32, 98, 0.62)', bark: 'rgba(20, 35, 110, 0.55)', wood: 'rgba(0, 14, 58, 0.45)', rim: 0.85, edgeLight: 0.2, mist: [92, 102, 176], deep: [16, 18, 42], lights: 1 },
  moon: { wash: [[190, 210, 255, 0.08], [110, 130, 220, 0.08], [26, 34, 104, 0.3]], sun: 0, base: 'night', grade: 'rgba(26, 36, 96, 0.12)', bark: 'rgba(20, 40, 150, 0.55)', wood: 'rgba(0, 26, 104, 0.45)', rim: 0.8, edgeLight: 0.85, mist: [58, 82, 130], deep: [11, 16, 36], lights: 1, shafts: 1, snow: 1 },
  // the end of the night: deep violet, pink flowers, candle gold at the doors, a pale dawn low on the hills
  candles: { wash: [[255, 190, 120, 0.05], [120, 60, 170, 0.06], [36, 12, 74, 0.18]], sun: 0, base: 'twilight', grade: 'rgba(30, 10, 70, 0.08)', bark: 'rgba(52, 24, 104, 0.55)', wood: 'rgba(44, 20, 84, 0.45)', mist: [112, 74, 158], deep: [20, 9, 34], lights: 1 },
};

export type Mix = { a: LightMood; b: LightMood; k: number; /** by height (w5LightRow.ts RISE) */ rise?: boolean };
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

/** the wash over the view, from its top left corner to (0.4 vw, vh) */
const layWash = (ctx: CanvasRenderingContext2D, mix: Mix, vw: number, vh: number): void =>
  fillView(ctx, wash(ctx, mix.a, mix.b, mix.k), vw, vh, 0, 0, Math.atan2(vh, vw * 0.4), Math.hypot(vw * 0.4, vh));
/** the view's edge vignette, left out of this frame for the wash to carry (scenery.ts takeVignetteUnder) */
interface Under { pic: HTMLCanvasElement; key: string }
let over: { cv: HTMLCanvasElement; key: string } | null = null;
/** the wash laid over it in its own small canvas (both are smooth), made again only when either changes: two full-screen draws in one */
function washOver(under: Under, mix: Mix, vw: number, vh: number): HTMLCanvasElement | null {
  const { width: w, height: h } = under.pic, key = `${under.key}|${mix.a}>${mix.b}:${Math.round(mix.k * WASH_STEPS)}`;
  if (over && over.key === key && !canvasLost(over.cv, 'wash')) return over.cv;
  const cv = over && !canvasLost(over.cv, 'wash') ? over.cv : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.drawImage(under.pic, 0, 0);
  g.scale(w / vw, h / vh);
  layWash(g, mix, vw, vh);
  over = { cv, key };
  return cv;
}

/**
 * The two laid at the screen's own size, once: stretched from its small canvas over the whole screen it was the dearest picture of a World 5 frame
 * (a fifth of 5-4's), and it hardly ever changes. Made only when the same light has been asked for WASH_STILL frames running, so a light that
 * is passing over, or a view easing wider, stretches as before. Null: stretch it
 */
const WASH_STILL = 4;
/** (a whole number of the screen's own pixels) */
const whole = (v: number) => Math.abs(v - Math.round(v)) < 0.01;
/** the view's scale when it lies square on the screen from its very corner (never while it shakes), else null */
function square(ctx: CanvasRenderingContext2D): { x: number; y: number } | null {
  const T = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  return T && !T.b && !T.c && !T.e && !T.f ? { x: T.a, y: T.d } : null;
}
let full: { cv: HTMLCanvasElement; key: string } | null = null;
let asked = { key: '', n: 0 };
function washFull(both: HTMLCanvasElement, key: string, w: number, h: number): HTMLCanvasElement | null {
  const k = `${key}|${w}x${h}`;
  if (full && full.key === k && !canvasLost(full.cv, 'wash at full size')) return full.cv;
  asked = asked.key === k ? { key: k, n: asked.n + 1 } : { key: k, n: 1 };
  if (asked.n < WASH_STILL) return null;
  const cv = full && !canvasLost(full.cv, 'wash at full size') ? full.cv : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.imageSmoothingQuality = 'low';
  g.drawImage(both, 0, 0, both.width, both.height, 0, 0, w, h);
  full = { cv, key: k };
  return cv;
}

/** a small picture made once and stretched where it is wanted: a lamp's round warm light, the low sun's glow, a sunbeam or a moon shaft
 *  (soft across, fading down its length to nothing) */
type Pic = 'warm' | 'sun' | 'beam' | 'shaft';
const ROUND: Record<'warm' | 'sun', ReadonlyArray<readonly [number, string]>> = {
  warm: [[0, 'rgba(255, 196, 112, 0.6)'], [0.15, 'rgba(255, 190, 106, 0.5)'], [0.38, 'rgba(255, 181, 97, 0.3)'], [0.68, 'rgba(255, 169, 85, 0.1)'], [1, 'rgba(255, 156, 72, 0)']],
  sun: [[0, 'rgba(255, 240, 190, 0.8)'], [0.25, 'rgba(255, 226, 150, 0.5)'], [0.6, 'rgba(255, 206, 122, 0.2)'], [1, 'rgba(255, 190, 110, 0)']],
};
const pics = new Map<Pic, HTMLCanvasElement>();
function pic(name: Pic): HTMLCanvasElement | null {
  const hit = pics.get(name);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const round = name === 'warm' || name === 'sun';
  const cv = document.createElement('canvas');
  cv.width = round ? 128 : 64;
  cv.height = 128;
  const c = cv.getContext('2d');
  if (!c) return null;
  if (round) {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, col] of ROUND[name]) g.addColorStop(at, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  } else {
    const rgb = name === 'beam' ? '255, 250, 222' : '176, 204, 255';
    const g = c.createLinearGradient(0, 0, 64, 0);
    for (const [at, a] of [[0, 0], [0.2, 0.18], [0.5, 1], [0.8, 0.18], [1, 0]]) g.addColorStop(at, `rgba(${rgb}, ${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 128);
    c.globalCompositeOperation = 'destination-in';
    const d = c.createLinearGradient(0, 0, 0, 128);
    for (const [at, a] of [[0, 1], [0.45, 0.75], [0.8, 0.22], [1, 0]]) d.addColorStop(at, `rgba(0, 0, 0, ${a})`);
    c.fillStyle = d;
    c.fillRect(0, 0, 64, 128);
  }
  pics.set(name, cv);
  return cv;
}

/** the player asked the phone for less motion: no flame breathes, no shaft drifts */
let calm: boolean | null = null;
export const lessMotion = (): boolean => (calm ??= typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

/** a flame's breath at time t: a slow swell for a lamp, a quicker small one for a candle (1 at rest) */
export function lightBreath(kind: LightKind, x: number, t: number): number {
  if (lessMotion()) return 1;
  const p = x * 0.013;
  return kind === 'candle' ? 1 + 0.06 * Math.sin(t * 5.1 + p) + 0.04 * Math.sin(t * 8.3 + p * 2.1) : 1 + 0.05 * Math.sin(t * 1.4 + p) + 0.02 * Math.sin(t * 3.7 + p * 1.7);
}

/** where the ground line is in the view, a share of its height from the top (the camera keeps his floor near it): what is bright ends here */
const GROUND_LINE = 0.62;
/** the shafts of sun or moon: where each comes down (a share of the view's width), its width (of its height), its strength; uneven on purpose */
const SHAFTS = [{ at: 0.24, w: 0.24, a: 1 }, { at: 0.56, w: 0.12, a: 0.75 }, { at: 0.93, w: 0.19, a: 0.9 }] as const;

/** the sun or the moon in the sky: behind everything he can touch (after the backdrop, before the world), and gone by the ground line */
export function drawLightBehind(ctx: CanvasRenderingContext2D, vw: number, vh: number, mix: Mix, t: number): void {
  const { a, b, k } = mix;
  // (the sun goes in the passage's first part, and comes back in its last)
  const sun = MOOD_LOOK[a].sun * (1 - passPart('sun', k)) + MOOD_LOOK[b].sun * (1 - passPart('sun', 1 - k)), moon = mix.rise ? Math.round(mixed({ a, b, k: risePart('shaft', k) }, 'shafts') * WASH_STEPS) / WASH_STEPS : mixed(mix, 'shafts'); // (in steps: a climb would compose it every frame)
  if (sun <= 0.01 && moon <= 0.01) return;
  // (each composed small, then stretched once: the glow and the three beams lie over one another, four soft pictures over the same half screen,
  //  and cost a gold frame a quarter of its drawing. They move a pixel a second: composed again SKY_HZ times a second, stamped between)
  const ground = vh * GROUND_LINE, tick = (hz: number) => Math.floor(t * hz) / hz;
  if (sun > 0.01) staySky(ctx, 'sun', vw, ground, sun, tick(SKY_HZ.sun), 'source-over');
  if (moon > 0.025) staySky(ctx, 'moon', vw, ground, moon, tick(SKY_HZ.moon), 'lighter');
}

/** times a second: the sun's beams are strong; the moon's shafts breathe by under one step of 255 in half a second */
const SKY_HZ = { sun: 6, moon: 2 } as const;
/** view px a pixel of the composed sky stands for */
const SKY_PX = 2;
/** how far under the ground line a slanting beam's faded end reaches (a share of the ground line) */
const SKY_DOWN = 1.06;
const skies = new Map<'sun' | 'moon', { cv: HTMLCanvasElement; key: string; view: StillView }>();
function staySky(ctx: CanvasRenderingContext2D, which: 'sun' | 'moon', viewW: number, viewGround: number, strong: number, t: number, how: GlobalCompositeOperation): void {
  if (typeof document === 'undefined') return;
  let s = skies.get(which);
  if (!s || canvasLost(s.cv, 'sky light')) skies.set(which, (s = { cv: document.createElement('canvas'), key: '', view: newStillView() }));
  // (composed for the view he stood in, and laid over the view as it is: the same light on the screen while the camera opens wider, stillView.ts)
  const { vw, vh: ground } = stillView(s.view, viewW, viewGround), wide = viewW / vw;
  const w = Math.ceil(vw / SKY_PX), h = Math.ceil((ground * SKY_DOWN) / SKY_PX), key = `${w}x${h}|${strong.toFixed(3)}|${lessMotion() ? 0 : t}`;
  if (s.key !== key) {
    if (s.cv.width !== w || s.cv.height !== h) {
      s.cv.width = w;
      s.cv.height = h;
    }
    const g = s.cv.getContext('2d');
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    g.scale(1 / SKY_PX, 1 / SKY_PX);
    g.imageSmoothingQuality = 'low';
    paintSky(g, which, vw, ground, strong, t);
    s.key = key;
  }
  ctx.save();
  ctx.globalCompositeOperation = how;
  stampSoft(ctx, which, key, s.cv, 0, 0, w * SKY_PX * wide, h * SKY_PX * wide);
  ctx.restore();
}
function paintSky(g: CanvasRenderingContext2D, which: 'sun' | 'moon', vw: number, ground: number, strong: number, t: number): void {
  const glow = which === 'sun' ? pic('sun') : null, bar = pic(which === 'sun' ? 'beam' : 'shaft');
  if (glow) {
    // (low in the upper left; only the quarter of it that is in the view, down to the ground line)
    const r = Math.min(ground * 1.05, vw * 1.1);
    g.globalAlpha = strong * 0.8;
    g.drawImage(glow, 56, 56, 72, 72, -r / 8, -r / 8, (r * 9) / 8, (r * 9) / 8);
  }
  if (!bar) return;
  if (which === 'moon') g.globalCompositeOperation = 'lighter';
  SHAFTS.forEach((q, i) => {
    const w = ground * q.w, drift = lessMotion() ? 0 : 0.03 * Math.sin(t * 0.06 + i * 2.1);
    g.save();
    g.globalAlpha = strong * (which === 'sun' ? 0.72 : 0.2) * q.a * (lessMotion() ? 1 : 0.85 + 0.15 * Math.sin(t * 0.21 + i * 1.7));
    g.translate((q.at + drift) * vw, 0);
    g.rotate(-0.3);
    g.drawImage(bar, -w / 2, -ground * 0.06, w, ground * 1.08);
    g.restore();
  });
}

/**
 * The light of the row over the finished view (screen space), `k` of the way from mood `a` to mood `b`: its wash; then the lamps', lanterns'
 * and candles' own light on what is near them (`cam`: the view's left top in the world)
 */
export function drawLightRow(ctx: CanvasRenderingContext2D, vw: number, vh: number, mix: Mix, t: number, sources: readonly LightSource[] = [], cam = { x: 0, y: 0 }, under: Under | null = null): void {
  const both = under && washOver(under, mix, vw, vh);
  if (both) {
    const sq = square(ctx), W = sq ? vw * sq.x : 0, H = sq ? vh * sq.y : 0;
    const own = sq && whole(W) && whole(H) ? washFull(both, over!.key, Math.round(W), Math.round(H)) : null;
    if (own) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(own, 0, 0);
      ctx.restore();
    } else {
      const q = ctx.imageSmoothingQuality;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(both, 0, 0, both.width, both.height, 0, 0, vw, vh);
      ctx.imageSmoothingQuality = q;
    }
  } else layWash(ctx, mix, vw, vh);
  const lit = mixed(mix, 'lights');
  if (!sources.length || lit <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const warm = lit > 0.01 ? pic('warm') : null;
  if (warm) for (const q of sources) {
    const K = LIGHT_KIND[q.kind], x = q.x - cam.x, y = q.y - K.h * K.flame - cam.y;
    if (x < -K.reach || x > vw + K.reach || y < -K.reach || y > vh + K.reach) continue;
    const u = lightBreath(q.kind, q.x, t), r = K.reach;
    ctx.globalAlpha = Math.min(1, K.a * lit * u);
    // (its flame breathes in its strength; its width breathed too, by a pixel, and would be a new picture each frame)
    stampSoft(ctx, q.kind, 'warm', warm, x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** the colour of the light a painted trunk at `x` stands in; null in daylight, and on a level with no light row */
export const barkAt = (row: readonly LightStop[] | undefined, x: number): string | null => (row?.length ? MOOD_LOOK[moodAt(row, x)].bark ?? null : null);

/** the backdrops to hold for the light shown: `pair` is the stop whose set is held, `two` the next one's with it, `s` where the light is */
export function lightBackdrop(row: readonly LightStop[], pair: number, two: boolean, s: number, by?: LightBy): LightBackdrop {
  const next = two ? Math.min(pair + 1, row.length - 1) : pair, a = row[pair].mood, b = row[next].mood, clear = by ? [] : clearings(row);
  return { moodA: a, moodB: b, a: lightStem(a, by), b: lightStem(b, by), k: next > pair ? Math.min(1, Math.max(0, s - pair)) : 0, gradeA: MOOD_LOOK[a].grade, gradeB: MOOD_LOOK[b].grade, xA: pair ? row[pair].x : null, xB: next > pair ? row[next].x : null, ...(oneForest(row, by) ? { rise: true as const } : {}), ...(clear.length ? { clear } : {}) };
}
