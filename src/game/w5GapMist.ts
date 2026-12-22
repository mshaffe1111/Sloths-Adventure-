/**
 * w5GapMist — THE MIST IN A GAP THAT COSTS (ENG-LIGHT, 2026-12-22; the lead, on 5-1's stills). Over a gap the painted strips behind the play
 * showed a bright mossy bank a step under the lip, crisp as a floor, and with a drop that costs a heart a child would step down onto it.
 * So over a gap, from just under the lip, everything painted behind the play sinks into mist in the mood's own colour, and the mist into
 * the dark. What he can stand on or take in the gap is drawn after it, crisp. A gap that costs nothing (a pool he is set back from:
 * GeneratedStage.safeWater, laid per setting) has no mist, so the look itself says which gap costs. On World 5's direct levels: in their light
 * row's mood, or, with no row yet, in their number's (gapLight).
 *
 * The line it begins at follows the HIGHER lip, where he steps off, and eases down to the lower one by the far side: under the lower lip
 * alone, the bank still showed beside the higher (5-1's last lip).
 */
import { MOOD_LOOK, lessMotion } from './w5LightLook.ts';
import type { LightMood } from './w5LightRow.ts';
import { w5Mood } from './w5Backdrop.ts';
import type { Platform } from './types.ts';

export const GAP_MIST = {
  /** px under the lip's line where it begins, and where it is near full */
  from: 20, full: 70,
  /** how much of what is behind it a full mist hides */
  a: 0.97,
  /** the part of the gap's width over which its line eases from the higher lip to the lower */
  ease: 0.25,
  /** never begun more than this over the lower lip (a cliff's foot is not a lip he steps off) */
  rise: 300,
  /** a gap narrower than this is a crack */
  least: 24,
  /** it runs on this far behind the ground either side, whose painted faces lean back as they go down (never past that ground's far end) */
  under: 80,
  /** its picture: one repeat's width and its height in the world; px a second it drifts */
  w: 480, h: 320, drift: 6,
} as const;

/** what of the stage says a fall is free: its water and the pools he is set back from, and Easy's soft falls where there is no water */
export interface FallCost { waterY?: number; safeWater?: ReadonlyArray<{ x0: number; x1: number }>; softLand?: boolean }
/** a gap that costs: its two sides, and its lips' tops (the left's, the right's) */
export interface CostlyGap { x0: number; x1: number; yl: number; yr: number; /** how far it may run on behind the ground each side */ ul: number; ur: number }

/** a solid piece this deep is ground (a thinner one is a bough or a ledge) */
const DEEP = 90;

/** the light a stage's mist takes: its row's, or its number's own on a World 5 level with no row; null on any other stage */
export function gapLight(stage: { direct?: boolean; config: { id: string } }, row: { a: LightMood; b: LightMood; k: number } | null | undefined): { a: LightMood; b: LightMood; k: number } | null {
  if (row) return row;
  const m = stage.direct ? w5Mood(stage.config.id) : null;
  if (!m) return null;
  const mood: LightMood = m === 'twilight' ? 'evening' : m === 'night' ? 'moon' : m;
  return { a: mood, b: mood, k: 0 };
}

/**
 * The gaps with no ground at all between two pieces of it (earth, cake, a cloth to the floor: anything solid that goes DEEP down), but not those a free pool fills (more than half of it): there a fall is
 * a splash and back. What stands in a gap (a bough, a pad, a cookie) is no ground and changes nothing: it is drawn over the mist
 */
export function costlyGaps(platforms: readonly Platform[], stage: FallCost): CostlyGap[] {
  if (stage.waterY === undefined && stage.softLand) return [];
  const earth = platforms.filter((q) => q.type === 'solid' && !q.broken && q.height >= DEEP).sort((a, b) => a.x - b.x);
  const out: CostlyGap[] = [];
  let end = -Infinity, start = -Infinity;
  // (a lip's top: of the pieces that end right at the gap, never of a thing standing on the ground near it)
  const lip = (x: number, side: (q: Platform) => number) => Math.min(...earth.filter((q) => Math.abs(side(q) - x) < 3).map((q) => q.y));
  for (const q of earth) {
    const open = Number.isFinite(end) && q.x - end >= GAP_MIST.least, last = out[out.length - 1];
    // (the ground after the last gap ends here: how far that gap may run on behind it)
    if (open && last && last.x1 === start) last.ur = Math.min(GAP_MIST.under, end - start);
    if (open) {
      const g = { x0: end, x1: q.x, yl: lip(end, (b) => b.x + b.width), yr: lip(q.x, (b) => b.x), ul: Math.min(GAP_MIST.under, end - start), ur: GAP_MIST.under };
      const free = stage.waterY === undefined ? 0 : (stage.safeWater ?? []).reduce((n, s) => n + Math.max(0, Math.min(s.x1, g.x1) - Math.max(s.x0, g.x0)), 0);
      if (free <= (g.x1 - g.x0) / 2) out.push(g);
    }
    if (open || !Number.isFinite(end)) start = q.x;
    end = Math.max(end, q.x + q.width);
  }
  return out;
}

/** the line the mist hangs from at x (world y): the higher lip's, easing to the lower one's by its side (straight, so it is one slant) */
export function mistLine(g: Pick<CostlyGap, 'x0' | 'x1' | 'yl' | 'yr'>, x: number): number {
  const low = Math.max(g.yl, g.yr), high = Math.max(Math.min(g.yl, g.yr), low - GAP_MIST.rise);
  const u = (x - g.x0) / (g.x1 - g.x0), toLow = g.yr >= g.yl ? u : 1 - u;
  return high + (low - high) * Math.min(1, Math.max(0, (toLow - (1 - GAP_MIST.ease)) / GAP_MIST.ease));
}

/** the mist over the gap, how thick at `d` px under its line (0..GAP_MIST.a) */
export const mistAt = (d: number): number => {
  const u = Math.min(1, Math.max(0, (d - GAP_MIST.from) / (GAP_MIST.full - GAP_MIST.from)));
  return GAP_MIST.a * u * u * (3 - 2 * u);
};

const PW = 192, PH = 128, STEPS = 12;
const pics = new Map<string, HTMLCanvasElement>();
/** its picture for the light between two moods: billows along its top that meet themselves, its colour going down into the dark */
function pic(a: LightMood, b: LightMood, k: number): HTMLCanvasElement | null {
  const n = Math.round(k * STEPS), key = n === 0 ? a : n === STEPS ? b : `${a}>${b}:${n}`;
  const hit = pics.get(key);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = PW;
  cv.height = PH;
  const c = cv.getContext('2d');
  if (!c) return null;
  const mix = (of: 'mist' | 'deep') => MOOD_LOOK[a][of].map((v, i) => v + (MOOD_LOOK[b][of][i] - v) * (n / STEPS));
  const mist = mix('mist'), deep = mix('deep'), px = c.createImageData(PW, PH);
  for (let x = 0; x < PW; x++) {
    const w = (x / PW) * Math.PI * 2;
    const wave = 7 * Math.sin(w * 2 + 0.4) + 4 * Math.sin(w * 5 + 1.9) + 2 * Math.sin(w * 9 + 4.2);
    for (let y = 0; y < PH; y++) {
      const d = (y / (PH - 1)) * GAP_MIST.h, i = (y * PW + x) * 4;
      // (the billows only ever thin its first px: by `full` it is full everywhere)
      const at = mistAt(d + (d < GAP_MIST.full ? Math.min(0, wave * 0.6) * (1 - d / GAP_MIST.full) : 0));
      const u = Math.min(1, Math.max(0, (d - GAP_MIST.from + wave) / (GAP_MIST.h - GAP_MIST.from - 14)));
      const s = Math.min(1, u * u * (3 - 2 * u));
      for (let j = 0; j < 3; j++) px.data[i + j] = Math.round(mist[j] + (deep[j] - mist[j]) * s);
      px.data[i + 3] = Math.round(255 * at);
    }
  }
  c.putImageData(px, 0, 0);
  pics.set(key, cv);
  return cv;
}

let known: { of: readonly Platform[]; n: number; soft: boolean; gaps: CostlyGap[] } | null = null;

/** every costly gap in the view, misted (world space: after the backdrop, before the water, the banks and all he can touch) */
export function drawGapMist(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], stage: FallCost, view: { x0: number; x1: number; y0: number; y1: number }, light: { a: LightMood; b: LightMood; k: number }, t: number): void {
  if (known?.of !== platforms || known.n !== platforms.length || known.soft !== !!stage.softLand) known = { of: platforms, n: platforms.length, soft: !!stage.softLand, gaps: costlyGaps(platforms, stage) };
  let p: HTMLCanvasElement | null = null;
  const quality = ctx.imageSmoothingQuality;
  for (const g of known.gaps) {
    const x0 = Math.max(view.x0, g.x0 - g.ul), x1 = Math.min(view.x1, g.x1 + g.ur);
    if (x1 <= x0 || Math.min(mistLine(g, g.x0), mistLine(g, g.x1)) + GAP_MIST.from >= view.y1) continue;
    p ??= pic(light.a, light.b, light.k);
    if (!p) return;
    ctx.imageSmoothingQuality = 'low';
    // (three runs of its line: level, the slant, level; each one straight, so the picture is only ever leaned)
    const turn = g.x0 + (g.x1 - g.x0) * (g.yr >= g.yl ? 1 - GAP_MIST.ease : GAP_MIST.ease);
    const cuts = [x0, g.x0, turn, g.x1, x1].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) if (cuts[i + 1] - cuts[i] > 0.01) run(ctx, p, g, cuts[i], cuts[i + 1], view.y1, t);
  }
  ctx.imageSmoothingQuality = quality;
}

function run(ctx: CanvasRenderingContext2D, p: HTMLCanvasElement, g: CostlyGap, a: number, b: number, bottom: number, t: number): void {
  const at = (x: number) => mistLine(g, Math.min(g.x1, Math.max(g.x0, x))), ya = at(a), lean = (at(b) - ya) / (b - a);
  const slip = lessMotion() ? 0 : t * GAP_MIST.drift, k = PW / GAP_MIST.w;
  ctx.save();
  ctx.transform(1, lean, 0, 1, a, ya);
  for (let x = 0; x < b - a; ) {
    const s = (((a + x + slip) % GAP_MIST.w) + GAP_MIST.w) % GAP_MIST.w, w = Math.min(b - a - x, GAP_MIST.w - s);
    if (w <= 0.001) break;
    ctx.drawImage(p, s * k, 0, w * k, PH, x, 0, w, GAP_MIST.h);
    x += w;
  }
  // (and its last row's dark on down to the bottom of the view)
  const y = GAP_MIST.h - 1, h = bottom - Math.min(ya, at(b)) - y;
  if (h > 0) ctx.drawImage(p, 0, PH - 1, PW, 1, 0, y, b - a, h);
  ctx.restore();
}
