/**
 * w5GapMist — THE MIST IN AN OPEN DROP (ENG-LIGHT, 2026-12-22; the lead, on 5-1's stills). Over a gap the painted strips behind the play
 * showed a bright mossy bank a step under the lip, crisp as a floor, and with a drop that costs a heart a child would step down onto it.
 * So over a gap, from just under the lip, everything painted behind the play sinks into mist in the mood's own colour, and the mist into
 * the dark, and the dark goes on down darker, with the roots of the great trees hanging away into it (ROOTS): it has no floor and no water's line. What he can stand on or take in the gap, and the water of a pond, is drawn after it, crisp. EVERY open drop has it, whatever a
 * fall there costs and on both settings: with the free ones left bare, two holes side by side looked like two kinds (the lead, playing
 * 5-1). On World 5's direct levels: in their light row's mood, or, with no row yet, in their number's (gapLight).
 *
 * It lies level with the lip on HIS side of the gap and settles toward the other lip's height as he crosses: under the lower lip alone, the
 * painted bank (it scrolls with the view, always a step under his feet) still showed from the higher one (5-1's last lip); level with the higher
 * one all the way, it stood round him as a dark hill on the boughs by the lower (5-2 upright, 5-1 sideways). To each lip it comes aslant (mistLine):
 * in level steps, the lower one's pale top stood as an upright bar of light beside the dark of the higher (5-1 upright, a third of the way).
 */
import { MOOD_LOOK, lessMotion } from './w5LightLook.ts';
import type { LightMood } from './w5LightRow.ts';
import { canvasLost } from './canvasLost.ts';
import { w5Mood } from './w5Backdrop.ts';
import type { Platform } from './types.ts';

export const GAP_MIST = {
  /** px under the lip where it begins, and where it is near full (the lead asked for about 20 and 70; on 5-3 the painted moss lay level with the
   *  lip and bridged the gap like a floor, so it begins at the lip) */
  from: 0, full: 50,
  /** its top is no level line: its wisps begin up to this much lower */
  wisp: 24,
  /** px under the lip where it has gone down into the mood's dark (bright all the way down it read as a pool of water) */
  dark: 250,
  /** how much of what is behind it a full mist hides */
  a: 0.97,
  /** the least width it takes to come down to a lower lip, and the most it ever falls for its way (about 20 degrees: at 45 it stood as a dark wedge
   *  with a straight side, 5-9's doors) */
  slope: 120, steep: 0.36,
  /** how far over the lower lip it may come, a share of the gap's width: up a high bank's side it stops there, and lies level. Lips less than `step`
   *  apart meet whatever the gap's width, but for one narrower than that (`near` of it) */
  over: 0.2, step: 60, near: 0.7,
  /** never begun more than this over the lower lip (a cliff's foot is not a lip he steps off) */
  rise: 300,
  /** a gap narrower than this is a crack */
  least: 24,
  /** it runs on this far behind the ground either side, whose painted faces lean back as they go down (never past that ground's far end) */
  under: 80,
  /** its picture: one repeat's width and its height in the world; px a second it drifts. By its foot it is the last dark (ABYSS of the mood's), the same
   *  all across, and goes on down from there with no line and no streak */
  w: 480, h: 640, drift: 6,
} as const;
/** the drops under a web (`under`, drawGapMist; ENG-W5E, 5-4): the garden shows through its leaves, and the mist lies level, `down` px under the LOWER lip,
 *  thin at its top (whole by `full` px) and dark by `dark`: his web stands low in an upright view, so little of the deep is in it */
export const LOW = { down: 200, dark: 150, full: 170 } as const;
/** THE BOUGHS OVER A DROP (the lead and DIRECT-55, 12-23, 5-5): a drop's mist lay at its earth, and where the way over it hangs 270 px higher the painted bank ran
 *  on behind the boughs at the height of their tops, like ground. On a level that asks for it (direct/lay.ts boughMist) no bank is painted over a drop at all (scenery.ts
 *  setBankCuts), and the mist that hides what lies further back is never higher than where he walks: from the first bough to the last it lies at their tops, or
 *  under them where the next one hangs lower (`steep`, the most it falls for its way); with no bough, level with the lower lip.
 *  `high`: px over the lower lip a bough may hang and still be this drop's way; `chain`: the widest gap between two of them that is still one way; `fade`: px it
 *  thins out over at an end that hangs in the open or over lower ground */
export const BOUGHS = { high: 460, chain: 900, fade: 170, steep: 0.36, air: 60 } as const;
/** how dark the bottom of it is, a share of the mood's own dark */
const ABYSS = 0.5;
/** the great trees' roots, gone down past the lips: behind everything, slower than the ground as he walks (`par` of his way), seen in the mist and
 *  lost in the dark. One repeat's width and height in the world, and each one's place and width (px of the repeat) */
export const ROOTS = { w: 1280, h: 600, par: 0.6, a: 0.5, at: [[120, 96], [262, 13], [318, 20], [560, 40], [905, 124], [1010, 15], [1090, 26]] } as const;

/** an open drop: its two sides, and its lips' tops (the left's, the right's) */
export interface Drop { x0: number; x1: number; yl: number; yr: number; /** how far its mist may run on behind the ground each side */ ul: number; ur: number; /** the ways of boughs that hang over it (BOUGHS) */ boughs?: Way[] }
/** one way of boughs: its line [x, y], left to right, and whether each end thins out */
export interface Way { line: Array<[number, number]>; fl: boolean; fr: boolean }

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

/** how far down ground goes on this stage: to its water, or to its foot */
export const dropFloor = (stage: { waterY?: number; config: { levelHeight: number } }): number => Math.min(stage.waterY ?? Infinity, stage.config.levelHeight);

/**
 * Every opening between two pieces of ground (earth, cake, a cloth to the floor: anything solid that goes DEEP down, all the way to `foot`,
 * dropFloor). What hangs or stands in it (a bough, a pad, a cookie, a chair in the air) is no ground and changes nothing: it is drawn over the mist
 */
export function openDrops(platforms: readonly Platform[], foot: number): Drop[] {
  const earth = platforms.filter((q) => q.type === 'solid' && !q.broken && q.height >= DEEP && q.y + q.height >= foot - 1).sort((a, b) => a.x - b.x);
  const out: Drop[] = [];
  let end = -Infinity, start = -Infinity;
  // (a lip's top: of the pieces that end right at the gap, never of a thing standing on the ground near it)
  const lip = (x: number, side: (q: Platform) => number) => Math.min(...earth.filter((q) => Math.abs(side(q) - x) < 3).map((q) => q.y));
  // (how far it may run on behind a lip: under the ground that stands about as high as the lip, whose earth hides it. Behind a narrow bank with
  //  lower ground past it, it came out on the far side with a straight edge, 5-1 x 13280: there no further than the bank's middle and a little)
  const hid = (x: number, y: number, d: 1 | -1) => {
    let at = x;
    for (let more = true; more && Math.abs(at - x) < 240; ) {
      more = false;
      for (const q of earth) {
        const near = d > 0 ? q.x : q.x + q.width, far = d > 0 ? q.x + q.width : q.x;
        if (q.y <= y + 24 && d * (near - at) <= 3 && d * (far - at) > 0) { at = far; more = true; }
      }
    }
    const run = Math.abs(at - x);
    // (another gap past it has its own mist: the two meet behind the pier)
    const lower = earth.some((q) => (d > 0 ? q.x <= at + 3 && q.x + q.width > at + 3 : q.x + q.width >= at - 3 && q.x < at - 3));
    return run >= 240 || !lower ? GAP_MIST.under : Math.min(GAP_MIST.under, run * 0.6);
  };
  for (const q of earth) {
    const open = Number.isFinite(end) && q.x - end >= GAP_MIST.least, last = out[out.length - 1];
    // (the ground after the last gap ends here: how far that gap may run on behind it)
    if (open && last && last.x1 === start) last.ur = Math.min(GAP_MIST.under, end - start);
    if (open) out.push({ x0: end, x1: q.x, yl: lip(end, (b) => b.x + b.width), yr: lip(q.x, (b) => b.x), ul: Math.min(GAP_MIST.under, end - start), ur: GAP_MIST.under });
    if (open || !Number.isFinite(end)) start = q.x;
    end = Math.max(end, q.x + q.width);
  }
  for (const g of out) { g.ul = Math.min(g.ul, hid(g.x0, g.yl, -1)); g.ur = Math.min(g.ur, hid(g.x1, g.yr, 1)); }
  return out;
}

/** the ways over a drop: what he stands on up there, thin and of no use as ground, left to right; not over a web's leaves (`under`: LOW) */
export function boughWays(g: Drop, platforms: readonly Platform[], under?: ReadonlyArray<{ x0: number; x1: number }>): Way[] {
  // (a web's leaves have clear air round them: the mist lies `air` px under each, and garden shows between it and the leaf)
  const low = Math.max(g.yl, g.yr), leaf = (q: Platform) => !!under?.some((u) => q.x + q.width / 2 >= u.x0 - 1 && q.x + q.width / 2 <= u.x1 + 1);
  const on = platforms.filter((q) => q.height < DEEP && (q.type === 'solid' || q.type === 'fragile') && q.x + q.width > g.x0 && q.x < g.x1 && q.y >= low - BOUGHS.high)
    .map((q) => ({ x0: Math.max(g.x0, q.x), x1: Math.min(g.x1, q.x + q.width), y: q.y + (leaf(q) ? BOUGHS.air : 0) })).sort((a, b) => a.x0 - b.x0);
  // (one over the other: the lower one's height)
  const row: typeof on = [];
  for (const q of on) {
    const p = row[row.length - 1];
    if (p && q.x0 < p.x1 + 1) { p.x1 = Math.max(p.x1, q.x1); p.y = Math.max(p.y, q.y); } else row.push({ ...q });
  }
  const out: Way[] = [];
  for (let i = 0; i < row.length; ) {
    let j = i;
    while (j + 1 < row.length && row[j + 1].x0 - row[j].x1 <= BOUGHS.chain) j++;
    // (never higher than any of them, and never falling steeper than `steep`: by a low one the mist lies low, up to a high one it comes gently)
    const way = row.slice(i, j + 1), a = { ...row[i] }, b = { ...row[j] }, line: Way['line'] = [];
    const at = (x: number) => Math.max(...way.map((q) => q.y - BOUGHS.steep * Math.max(0, q.x0 - x, x - q.x1)));
    for (const [n, q] of way.entries()) {
      line.push([q.x0, at(q.x0)]);
      // (where the lines from two neighbours cross, over a bough or between two)
      const r = way[n + 1], steps = Math.max(1, Math.ceil((q.x1 - q.x0) / 60)), over = r ? Math.max(1, Math.ceil((r.x0 - q.x1) / 60)) : 0;
      for (let s = 1; s <= steps; s++) { const x = q.x0 + ((q.x1 - q.x0) * s) / steps; line.push([x, at(x)]); }
      for (let s = 1; s < over; s++) { const u = s / over, x = q.x1 + (r.x0 - q.x1) * u; line.push([x, Math.max(at(x), q.y + (r.y - q.y) * u)]); }
    }
    a.y = line[0][1]; b.y = line[line.length - 1][1];
    // (points on one straight stretch: only its ends)
    for (let n = line.length - 2; n > 0; n--) { const [p, q, r] = [line[n - 1], line[n], line[n + 1]]; if (Math.abs(p[1] + ((r[1] - p[1]) * (q[0] - p[0])) / Math.max(0.01, r[0] - p[0]) - q[1]) < 0.5) line.splice(n, 1); }
    // (an end near a lip runs on to it: behind a higher one's earth it is hidden, over a lower one's ground it thins out)
    const nearL = a.x0 - g.x0 <= BOUGHS.chain, nearR = g.x1 - b.x1 <= BOUGHS.chain;
    // (a bough that begins at a lower lip: he stands on it, and under it the mist thins out)
    if (nearL && (g.yl <= a.y || a.x0 - g.x0 > 24)) line.unshift([g.yl <= a.y ? g.x0 - g.ul : g.x0 - BOUGHS.fade, a.y]);
    if (nearR && (g.yr <= b.y || g.x1 - b.x1 > 24)) line.push([g.yr <= b.y ? g.x1 + g.ur : g.x1 + BOUGHS.fade, b.y]);
    out.push({ line, fl: !(nearL && g.yl <= a.y), fr: !(nearR && g.yr <= b.y) });
    i = j + 1;
  }
  return out;
}

/** its line over a gap with him at `x`: [x, y] from lip to lip. At each lip it lies at that lip's height; between them level with the lip on HIS side, on
 *  toward the other's as he crosses (never GAP_MIST.rise over the lower), and it comes to that aslant, gently. A lip high over
 *  the other it never climbs to (GAP_MIST.over): all that way aslant it stood as a pale shaft of light (5-1 upright, 57 s) or a dark wedge (5-9's
 *  doors), and level with the low lip it left the painted moss bare under the high one, like a floor */
export function mistLine(g: Pick<Drop, 'x0' | 'x1' | 'yl' | 'yr'>, x: number): Array<[number, number]> {
  const wide = g.x1 - g.x0, over = Math.min(GAP_MIST.rise, Math.max(Math.min(GAP_MIST.step, GAP_MIST.near * wide), GAP_MIST.over * wide));
  const cap = Math.max(g.yl, g.yr) - over, yl = Math.max(g.yl, cap), yr = Math.max(g.yr, cap);
  const mid = yl + (yr - yl) * Math.min(1, Math.max(0, (x - g.x0) / wide));
  const run = (y: number) => (Math.abs(mid - y) < 0.01 ? 0 : Math.max(GAP_MIST.slope, Math.abs(mid - y) / GAP_MIST.steep));
  const l = run(yl), r = run(yr), fit = Math.min(1, wide / (l + r || 1)), a = g.x0 + l * fit, b = g.x1 - r * fit;
  const line: Array<[number, number]> = [[g.x0, yl]];
  if (l && a < g.x1 - 0.5) line.push([a, mid]);
  if (r && b > g.x0 + 0.5 && b - line[line.length - 1][0] > 0.5) line.push([b, mid]);
  line.push([g.x1, yr]);
  return line;
}

/** the mist over the gap, how thick at `d` px under its line (0..GAP_MIST.a) */
export const mistAt = (d: number): number => {
  const u = Math.min(1, Math.max(0, (d - GAP_MIST.from) / (GAP_MIST.full - GAP_MIST.from)));
  return GAP_MIST.a * u * u * (3 - 2 * u);
};

/** how far into the mood's dark it is, `d` px under its line (0..1): slow at the lip, and slow into the dark, so no line shows where it ends */
export const mistDark = (d: number): number => {
  const u = Math.min(1, Math.max(0, d / GAP_MIST.dark));
  return u * u * (3 - 2 * u);
};
/** how far under its line it begins, `u` of the way across its picture (whole waves only, so it meets itself): wisps, some long, some short */
export const mistEdge = (u: number): number => {
  const w = u * Math.PI * 2;
  return GAP_MIST.wisp * Math.min(1, Math.max(0, 0.5 + 0.26 * Math.sin(w * 3 + 0.4) + 0.2 * Math.sin(w * 7 + 1.9) + 0.1 * Math.sin(w * 13 + 4.2)));
};

const PW = 192, PH = 256, STEPS = 12;
/** a colour of the light between two moods, in STEPS (r, g, b) */
const mixed = (of: 'mist' | 'deep', a: LightMood, b: LightMood, n: number): number[] => MOOD_LOOK[a][of].map((v, i) => v + (MOOD_LOOK[b][of][i] - v) * (n / STEPS));
const tones = new Map<string, string>();
/** the dark that light goes down into, as 'r, g, b': the water in a gap sinks into the same (stageArt.ts setWaterSinks) */
export function deepTone(light: { a: LightMood; b: LightMood; k: number }): string {
  const n = Math.round(light.k * STEPS), key = `${light.a}>${light.b}:${n}`;
  let t = tones.get(key);
  if (!t) tones.set(key, (t = mixed('deep', light.a, light.b, n).map(Math.round).join(', ')));
  return t;
}
/** a picture's shape, worked out once: of each pixel how much of the mood's mist (`m`) and of its dark (`d`) it is, and how solid (`a`). A light between two
 *  moods only mixes the two colours anew (tint): painted afresh at each step of the passage it stopped the game a sixth of a second, nine times over
 *  (5-1 x 23400 to 24600, ENG-LIGHT's frame times) */
interface Shape { w: number; h: number; m: Float32Array; d: Float32Array; a: Uint8ClampedArray }
const shapeOf = (w: number, h: number): Shape => ({ w, h, m: new Float32Array(w * h), d: new Float32Array(w * h), a: new Uint8ClampedArray(w * h) });
function tint(q: Shape, mist: readonly number[], deep: readonly number[]): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = q.w;
  cv.height = q.h;
  const c = cv.getContext('2d');
  if (!c) return null;
  const px = c.createImageData(q.w, q.h), to = px.data;
  for (let i = 0, o = 0; i < q.a.length; i++, o += 4) {
    const m = q.m[i], d = q.d[i];
    to[o] = mist[0] * m + deep[0] * d;
    to[o + 1] = mist[1] * m + deep[1] * d;
    to[o + 2] = mist[2] * m + deep[2] * d;
    to[o + 3] = q.a[i];
  }
  c.putImageData(px, 0, 0);
  return cv;
}

/** the mist's own shape: billows along its top that meet themselves, its colour going down into the dark */
const mistShapes: Array<Shape | undefined> = [];
function mistShape(low: boolean): Shape {
  const hit = mistShapes[+low];
  if (hit) return hit;
  const q = (mistShapes[+low] = shapeOf(PW, PH)), slow = low ? GAP_MIST.dark / LOW.dark : 1;
  for (let x = 0; x < PW; x++) {
    const w = (x / PW) * Math.PI * 2;
    for (let y = 0; y < PH; y++) {
      const d = (y / (PH - 1)) * GAP_MIST.h, i = y * PW + x;
      // (its wisps lean, as smoke does)
      const at = mistAt((d - mistEdge(x / PW + d / 700)) * (low ? GAP_MIST.full / LOW.full : 1)) + (1 - GAP_MIST.a) * mistDark(d * slow);
      // (the dark comes up into it in slow leaning billows, never a level line nor a column; none at the lip, and all of it by the picture's foot)
      const wave = 0.5 * Math.sin(w * 2 + d / 38 + 0.4) + 0.3 * Math.sin(w * 5 - d / 27 + 1.9) + 0.2 * Math.sin(w * 7 + d / 15 + 3.1);
      const s0 = mistDark((d + wave * 40 * Math.sin(Math.PI * Math.min(1, (d * slow) / GAP_MIST.dark))) * slow), s = low ? 0.35 + 0.65 * s0 : s0;
      // (and on down it darkens, slow pale breaths of it hanging there, fewer the deeper; none at its foot)
      const v = Math.min(1, Math.max(0, (d - 150) / (GAP_MIST.h - 170))), down = 1 - (1 - ABYSS) * v * v * (3 - 2 * v);
      const breath = Math.max(0, 0.45 * Math.sin(w + d / 61 + 0.8) + 0.35 * Math.sin(w * 2 - d / 47 + 2.6) + 0.2 * Math.sin(w * 3 + d / 29)) * Math.sin(Math.PI * v) * 0.24;
      q.m[i] = (1 - s) * down + breath * s;
      q.d[i] = s * down - breath * s;
      q.a[i] = 255 * at;
    }
  }
  return q;
}

/** the roots': soft trunks that lean and fork as they go down, dark against the mist, a little paler than the last dark */
let rootsShape: Shape | null = null;
function rootShape(): Shape {
  if (rootsShape) return rootsShape;
  const w = 512, h = 240, q = (rootsShape = shapeOf(w, h));
  for (let y = 0; y < h; y++) {
    const d = (y / (h - 1)) * ROOTS.h, u = d / ROOTS.h, low = Math.min(1, Math.max(0, (d - 170) / 200));
    // (in at the mist, whole by a third of the way, gone by its foot)
    const env = Math.min(1, Math.max(0, (d - 40) / 150)) * (1 - u) * (1 - u) * (1 + 1.6 * u);
    // (each root in this row, [its middle, its half width]: it leans, wavers and narrows; from half way down a thinner one parts from it)
    const row: Array<[number, number]> = [];
    ROOTS.at.forEach(([mid, wide], i) => {
      const thin0 = wide < 30, lean = Math.sin(i * 2.3 + 0.6) * (thin0 ? 130 : 70) * u * u + (thin0 ? 15 : 6) * Math.sin(d / 52 + i * 1.7) + 3 * Math.sin(d / 19 + i), half = (wide / 2) * (1 - 0.66 * u) + (thin0 ? 0.8 : 3) * Math.sin(d / 23 + i * 2.1);
      const side = i % 2 ? 1 : -1, fork = Math.max(0, u - 0.12 - 0.07 * (i % 3));
      row.push([mid + lean, half]);
      if (fork > 0) row.push([mid + lean + side * fork * (thin0 ? 120 : 260), half * 0.42]);
      if (fork > 0.16) row.push([mid + lean - side * (fork - 0.16) * 200, half * 0.26]);
    });
    for (let x = 0; x < w; x++) {
      const at = (x / w) * ROOTS.w, i = y * w + x;
      let k = 0;
      for (const [mid, half] of row) k = Math.max(k, Math.min(1, Math.max(0, (half - Math.abs(((at - mid + ROOTS.w * 1.5) % ROOTS.w) - ROOTS.w / 2)) / 5 + 0.5)));
      q.m[i] = 0.1 * low;
      q.d[i] = 0.86;
      q.a[i] = 255 * ROOTS.a * k * env;
    }
  }
  return q;
}

/** the mist's picture (and, `roots`, the roots') for the light between two moods */
const pics = new Map<string, HTMLCanvasElement>(), LOW_KEY = new WeakMap<HTMLCanvasElement, string>();
function pic(a: LightMood, b: LightMood, k: number, of: 'mist' | 'low' | 'roots'): HTMLCanvasElement | null {
  const n = Math.round(k * STEPS), key = `${n === 0 ? a : n === STEPS ? b : `${a}>${b}:${n}`} ${of}`, hit = pics.get(key);
  if (hit?.width) return hit;
  const cv = tint(of === 'roots' ? rootShape() : mistShape(of === 'low'), mixed('mist', a, b, n), mixed('deep', a, b, n));
  if (cv) { pics.set(key, cv); if (of === 'low') LOW_KEY.set(cv, key); }
  return cv;
}

let known: { of: readonly Platform[]; n: number; foot: number; gaps: Drop[] } | null = null;
/** the line's height at x */
const heightAt = (line: ReadonlyArray<readonly [number, number]>, x: number): number => {
  for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return b[0] - a[0] < 0.01 ? b[1] : a[1] + ((b[1] - a[1]) * Math.max(0, x - a[0])) / (b[0] - a[0]); }
  return line[line.length - 1][1];
};

/** the open drops of a stage, as spans of its x (scenery.ts setBankCuts: no painted bank over them) */
export function dropSpans(platforms: readonly Platform[], foot: number): Array<[number, number]> {
  return openDrops(platforms, foot).map((g) => [g.x0, g.x1]);
}
/** from which row (world y) down the mist hides ALL that is behind it, over each open drop between x0 and x1, left to right: [from, to, y]. Null before its first frame.
 *  What it hides whole need not be painted (scenery.ts setBackdropStop) */
export function mistHides(platforms: readonly Platform[], x0: number, x1: number, hisX: number, under?: ReadonlyArray<{ x0: number; x1: number }>, boughs?: boolean): Array<[number, number, number]> | null {
  if (known?.of !== platforms || known.n !== platforms.length) return null;
  const out: Array<[number, number, number]> = [];
  for (const g of known.gaps) {
    if (g.x1 + g.ur <= x0 || g.x0 - g.ul >= x1) continue;
    const low = !boughs && !!under?.some((q) => q.x0 < g.x1 && q.x1 > g.x0), line = low || boughs ? [[0, Math.max(g.yl, g.yr)]] : mistLine(g, hisX);
    out.push([g.x0 - g.ul, g.x1 + g.ur, Math.max(...line.map((q) => q[1]), ...(g.boughs ?? []).flatMap((q) => q.line.map((r) => r[1]))) + (low ? LOW.down + LOW.full : GAP_MIST.dark) + GAP_MIST.wisp + 12]);
  }
  return out;
}
/** every open drop in the view, misted, with him at `hisX`; `under` names the spans of his way that hang over drops as webs do (LOW) (world space: after the backdrop, before the water, the banks and all he can touch) */
export function drawGapMist(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], foot: number, view: { x0: number; x1: number; y0: number; y1: number }, light: { a: LightMood; b: LightMood; k: number }, hisX: number, t: number, under?: ReadonlyArray<{ x0: number; x1: number }>, boughs?: boolean): void {
  if (known?.of !== platforms || known.n !== platforms.length || known.foot !== foot) {
    known = { of: platforms, n: platforms.length, foot, gaps: openDrops(platforms, foot) };
    if (boughs) for (const g of known.gaps) g.boughs = boughWays(g, platforms, under);
  }
  // (their shapes at the first frame, drawn under the title card, not when the first drop comes into view)
  if (known.gaps.length) {
    mistShape(false);
    rootShape();
    if (under?.length) mistShape(true);
  }
  const quality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  for (const g of known.gaps) {
    // (under a web the painted garden shows through its leaves, and the mist begins lower and darkens slower: LOW)
    const low = !boughs && !!under?.some((q) => q.x0 < g.x1 && q.x1 > g.x0), line = low || boughs ? [[g.x0, Math.max(g.yl, g.yr)], [g.x1, Math.max(g.yl, g.yr)]] as Array<[number, number]> : mistLine(g, hisX), top = low ? LOW.down : 0;
    const x0 = g.x0 - g.ul, x1 = g.x1 + g.ur;
    if (x1 <= view.x0 || x0 >= view.x1 || Math.min(...line.map((q) => q[1] + top), ...(g.boughs ?? []).flatMap((q) => q.line.map((r) => r[1]))) + GAP_MIST.from >= view.y1) continue;
    const p = pic(light.a, light.b, light.k, low ? 'low' : 'mist');
    if (!p) continue;
    const slip = lessMotion() ? 0 : t * GAP_MIST.drift, on: Array<[number, number]> = [[x0, line[0][1]], ...line, [x1, line[line.length - 1][1]]];
    const pics = low && g.boughs?.length ? pic(light.a, light.b, light.k, 'mist') ?? p : p;
    // (where a way of boughs has it whole and well over this, this is not laid under it)
    const whole = (g.boughs ?? []).map((q) => [q.line[0][0] + (q.fl ? BOUGHS.fade : 0), q.line[q.line.length - 1][0] - (q.fr ? BOUGHS.fade : 0)] as const)
      .filter(([a, b], i) => b > a && [...g.boughs![i].line, ...on].every(([x]) => x < a || x > b || heightAt(on, x) + top >= heightAt(g.boughs![i].line, x) + GAP_MIST.full + GAP_MIST.wisp || !(g.boughs![i].fl || g.boughs![i].fr)));
    let from = on[0][0];
    for (const [a, b] of [...whole, [Infinity, Infinity] as const]) {
      if (Math.min(a, x1) - from > 0.5) lay(ctx, p, on, top, { ...view, x0: Math.max(view.x0, from), x1: Math.min(view.x1, a) }, slip);
      from = b;
    }
    for (const q of g.boughs ?? []) {
      const n = q.line.length - 1, a = q.line[0][0], b = q.line[n][0], room = Math.min(BOUGHS.fade, (b - a) / 2), l = a + (q.fl ? room : 0), r = b - (q.fr ? room : 0);
      if (b <= view.x0 || a >= view.x1) continue;
      lay(ctx, pics, q.line, 0, { ...view, x0: Math.max(view.x0, l), x1: Math.min(view.x1, r) }, slip);
      if (q.fl && l > view.x0) thin(ctx, pics, q.line, a, l, 1, view, slip);
      if (q.fr && r < view.x1) thin(ctx, pics, q.line, r, b, -1, view, slip);
    }
    // (the roots hang behind the whole gap, from under its lower lip: last, so the soft end between two heights of mist never cuts them)
    const r = pic(light.a, light.b, light.k, 'roots');
    if (r) sheet(ctx, r, x0, x1, Math.max(line[0][1], line[line.length - 1][1]) + top, view, -view.x0 * (1 - ROOTS.par), ROOTS);
  }
  ctx.imageSmoothingQuality = quality;
}

/** an end of a way's mist, a..b, coming in from nothing on its left (`dir` 1) or its right (-1): put together at its own small picture's size, thinned out there, and
 *  stamped once. In alpha steps it stood in upright bars */
let endCv: HTMLCanvasElement | null = null;
function thin(ctx: CanvasRenderingContext2D, p: HTMLCanvasElement, line: Way['line'], a: number, b: number, dir: 1 | -1, view: { y1: number }, slip: number): void {
  const k = PW / GAP_MIST.w, w = Math.ceil((b - a) * k);
  if (w < 2 || typeof document === 'undefined') return;
  if (!endCv || canvasLost(endCv, 'mist end')) endCv = document.createElement('canvas');
  if (endCv.width !== w) endCv.width = w;
  if (endCv.height !== PH) endCv.height = PH;
  const c = endCv.getContext('2d');
  if (!c) return;
  c.globalCompositeOperation = 'copy';
  // (its columns as they lie under a..b now; the picture meets itself)
  const s = (((a + slip) % GAP_MIST.w) + GAP_MIST.w) % GAP_MIST.w * k;
  c.drawImage(p, s, 0, PW - s, PH, 0, 0, PW - s, PH);
  c.globalCompositeOperation = 'source-over';
  if (PW - s < w) c.drawImage(p, 0, 0, PW, PH, PW - s, 0, PW, PH);
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 8; i++) { const u = i / 8, v = dir > 0 ? u : 1 - u; g.addColorStop(u, `rgba(0, 0, 0, ${v * v * (3 - 2 * v)})`); }
  c.fillStyle = g;
  c.fillRect(0, 0, w, PH);
  const ya = heightAt(line, a), yb = heightAt(line, b), m = (yb - ya) / (b - a);
  ctx.save();
  if (Math.abs(m) > 0.001) ctx.transform(1, m, 0, 1, 0, -m * a);
  const bottom = view.y1 - Math.min(ya, yb) + ya, h = Math.min(GAP_MIST.h, bottom - ya);
  if (h > 0) ctx.drawImage(endCv, 0, 0, (b - a) * k, (h / GAP_MIST.h) * PH, a, ya, b - a, h);
  if (bottom > ya + GAP_MIST.h) ctx.drawImage(endCv, 0, PH - 1, (b - a) * k, 1, a, ya + GAP_MIST.h - 0.5, b - a, bottom - ya - GAP_MIST.h + 0.5);
  ctx.restore();
}

/** the mist under a line, `top` px lower, in the view given */
function lay(ctx: CanvasRenderingContext2D, p: HTMLCanvasElement, on: ReadonlyArray<readonly [number, number]>, top: number, view: { x0: number; x1: number; y1: number }, slip: number): void {
  if (view.x1 - view.x0 < 0.5) return;
  // (level stretches that meet are one)
  for (let i = 1, a = on[0]; i < on.length; i++) {
    const b = on[i], next = on[i + 1];
    if (b[1] === a[1]) {
      if (next && next[1] === b[1]) continue;
      sheet(ctx, p, a[0], b[0], a[1] + top, view, slip);
    } else {
      const m = (b[1] - a[1]) / (b[0] - a[0]);
      ctx.save();
      ctx.transform(1, m, 0, 1, 0, a[1] + top - m * a[0]);
      sheet(ctx, p, a[0], b[0], 0, { ...view, y1: view.y1 - Math.min(a[1], b[1]) - top }, slip);
      ctx.restore();
    }
    a = b;
  }
}

/** the mist at the screen's own pixels, one of each kind (its light's, its size's): stretched over the view it cost a filter pass of all it covers every frame; stretched
 *  ONCE into this it is stamped from it as it drifts and the view moves. While the view zooms it is stretched as before (a new one each frame would cost more) */
const full = new Map<string, { of: HTMLCanvasElement; cv: HTMLCanvasElement; W: number; H: number; want: string; still: number }>();
function atScreen(p: HTMLCanvasElement, kind: string, W: number, H: number): HTMLCanvasElement | null {
  let q = full.get(kind);
  if (!q) full.set(kind, (q = { of: p, cv: document.createElement('canvas'), W: 0, H: 0, want: '', still: 0 }));
  if (q.of === p && q.W === W && q.H === H && !canvasLost(q.cv, 'mist')) return q.cv;
  const want = `${W}x${H}`;
  if (q.want !== want) { q.want = want; q.still = 0; }
  if (q.W && (q.W !== W || q.H !== H) && ++q.still < 4) return null;
  Object.assign(q, { of: p, W, H });
  q.cv.width = W;
  q.cv.height = H;
  const c = q.cv.getContext('2d');
  if (!c) return null;
  c.imageSmoothingQuality = 'low';
  c.drawImage(p, 0, 0, W, H);
  return q.cv;
}
/** a stage starts: let go of them */
export function dropMist(): void {
  for (const q of full.values()) q.cv.width = q.cv.height = 0;
  full.clear();
}

/** the mist over a..b, lying at y, down to the bottom of the view, its picture slid on by `slip` px */
function sheet(ctx: CanvasRenderingContext2D, p: HTMLCanvasElement, a: number, b: number, y: number, view: { x0: number; x1: number; y1: number }, slip: number, of: { w: number; h: number } = GAP_MIST): void {
  // (every edge on a whole device pixel: two copies met inside one, and the garden behind showed there as a hair down the mist)
  const m = ctx.getTransform?.(), on = (x: number) => (m && m.a > 0 ? (Math.round(x * m.a + m.e) - m.e) / m.a : x);
  const x0 = on(Math.max(a, view.x0)), x1 = on(Math.min(b, view.x1));
  if (x1 - x0 < 0.5 || y >= view.y1) return;
  const k = p.width / of.w;
  // (only the rows in the view)
  const h = Math.min(of.h, view.y1 - y), rows = (h / of.h) * p.height;
  const big = of === GAP_MIST && m && m.a > 0 && m.a === m.d && !m.b && !m.c && typeof document !== 'undefined' ? atScreen(p, pics.get(LOW_KEY.get(p) ?? '') === p ? 'low' : 'mist', Math.round(of.w * m.a), Math.round(of.h * m.a)) : null;
  if (big && m) {
    const Y = Math.round(y * m.a + m.f), X0 = Math.round(x0 * m.a + m.e), X1 = Math.round(x1 * m.a + m.e), H = Math.min(big.height, Math.round(view.y1 * m.a + m.f) - Y), W = big.width;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // (its first column under X0)
    let s = Math.round((((x0 + slip) % of.w) + of.w) % of.w * m.a) % W;
    if (H > 0) for (let x = X0; x < X1; ) { const n = Math.min(X1 - x, W - s); ctx.drawImage(big, s, 0, n, H, x, Y, n, H); x += n; s = 0; }
    ctx.restore();
  } else
  for (let n = Math.floor((x0 + slip) / of.w); n * of.w - slip < x1; n++) {
    const l = Math.max(x0, on(n * of.w - slip)), r = Math.min(x1, on((n + 1) * of.w - slip)), s = Math.max(0, l + slip - n * of.w);
    if (r - l > 0.001) ctx.drawImage(p, s * k, 0, Math.min(r - l, of.w - s) * k, rows, l, y, r - l, h);
  }
  // (and its last row's dark on down)
  if (of === GAP_MIST && view.y1 > y + GAP_MIST.h) ctx.drawImage(p, 0, PH - 1, PW, 1, x0, y + GAP_MIST.h - 0.5, x1 - x0, view.y1 - y - GAP_MIST.h + 0.5);
}
