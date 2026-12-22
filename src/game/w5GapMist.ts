/**
 * w5GapMist — THE MIST IN AN OPEN DROP (ENG-LIGHT, 2026-12-22; the lead, on 5-1's stills). Over a gap the painted strips behind the play
 * showed a bright mossy bank a step under the lip, crisp as a floor, and with a drop that costs a heart a child would step down onto it.
 * So over a gap, from just under the lip, everything painted behind the play sinks into mist in the mood's own colour, and the mist into
 * the dark. What he can stand on or take in the gap, and the water of a pond, is drawn after it, crisp. EVERY open drop has it, whatever a
 * fall there costs and on both settings: with the free ones left bare, two holes side by side looked like two kinds (the lead, playing
 * 5-1). On World 5's direct levels: in their light row's mood, or, with no row yet, in their number's (gapLight).
 *
 * It lies level with the lip on HIS side of the gap and settles toward the other lip's height as he crosses: under the lower lip alone, the
 * painted bank (it scrolls with the view, always a step under his feet) still showed from the higher one (5-1's last lip). Where the far
 * ground is lower than the mist lies, the mist ends softly before it.
 */
import { MOOD_LOOK, lessMotion } from './w5LightLook.ts';
import type { LightMood } from './w5LightRow.ts';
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
  /** the soft end's width, toward ground that is lower than the mist lies */
  end: 120,
  /** never begun more than this over the lower lip (a cliff's foot is not a lip he steps off) */
  rise: 300,
  /** a gap narrower than this is a crack */
  least: 24,
  /** it runs on this far behind the ground either side, whose painted faces lean back as they go down (never past that ground's far end) */
  under: 80,
  /** its picture: one repeat's width and its height in the world; px a second it drifts */
  w: 480, h: 320, drift: 6,
} as const;

/** an open drop: its two sides, and its lips' tops (the left's, the right's) */
export interface Drop { x0: number; x1: number; yl: number; yr: number; /** how far its mist may run on behind the ground each side */ ul: number; ur: number }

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

/** how high it lies (world y) with him at x: his side's lip, on toward the other's as he crosses; never GAP_MIST.rise over the lower */
export function mistLevel(g: Pick<Drop, 'x0' | 'x1' | 'yl' | 'yr'>, x: number): number {
  const u = Math.min(1, Math.max(0, (x - g.x0) / (g.x1 - g.x0)));
  return Math.max(g.yl + (g.yr - g.yl) * u, Math.max(g.yl, g.yr) - GAP_MIST.rise);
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

const PW = 192, PH = 128, STEPS = 12;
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
  const mist = mixed('mist', a, b, n), deep = mixed('deep', a, b, n), px = c.createImageData(PW, PH);
  for (let x = 0; x < PW; x++) {
    const w = (x / PW) * Math.PI * 2;
    for (let y = 0; y < PH; y++) {
      const d = (y / (PH - 1)) * GAP_MIST.h, i = (y * PW + x) * 4;
      // (its wisps lean, as smoke does)
      const at = mistAt(d - mistEdge(x / PW + d / 700));
      // (the dark comes up into it in slow leaning billows, never a level line nor a column; none at the lip, and all of it by the picture's foot)
      const wave = 0.5 * Math.sin(w * 2 + d / 38 + 0.4) + 0.3 * Math.sin(w * 5 - d / 27 + 1.9) + 0.2 * Math.sin(w * 7 + d / 15 + 3.1);
      const s = mistDark(d + wave * 40 * Math.sin(Math.PI * Math.min(1, d / GAP_MIST.dark)));
      for (let j = 0; j < 3; j++) px.data[i + j] = Math.round(mist[j] + (deep[j] - mist[j]) * s);
      px.data[i + 3] = Math.round(255 * at);
    }
  }
  c.putImageData(px, 0, 0);
  pics.set(key, cv);
  return cv;
}

/** the same, fading out across its width (from full at its left): the soft end toward lower ground */
const ends = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
function endPic(p: HTMLCanvasElement): HTMLCanvasElement | null {
  const hit = ends.get(p);
  if (hit?.width) return hit;
  const cv = document.createElement('canvas');
  cv.width = 48;
  cv.height = PH;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.drawImage(p, 0, 0, 48, PH, 0, 0, 48, PH);
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, 48, 0);
  for (const [at, a] of [[0, 1], [0.3, 0.84], [0.7, 0.16], [1, 0]]) g.addColorStop(at, `rgba(0, 0, 0, ${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 48, PH);
  ends.set(p, cv);
  return cv;
}

let known: { of: readonly Platform[]; n: number; foot: number; gaps: Drop[] } | null = null;

/** every open drop in the view, misted, with him at `hisX` (world space: after the backdrop, before the water, the banks and all he can touch) */
export function drawGapMist(ctx: CanvasRenderingContext2D, platforms: readonly Platform[], foot: number, view: { x0: number; x1: number; y0: number; y1: number }, light: { a: LightMood; b: LightMood; k: number }, hisX: number, t: number): void {
  if (known?.of !== platforms || known.n !== platforms.length || known.foot !== foot) known = { of: platforms, n: platforms.length, foot, gaps: openDrops(platforms, foot) };
  let p: HTMLCanvasElement | null = null;
  const quality = ctx.imageSmoothingQuality;
  for (const g of known.gaps) {
    const x0 = g.x0 - g.ul, x1 = g.x1 + g.ur, y = mistLevel(g, hisX);
    if (x1 <= view.x0 || x0 >= view.x1 || y + GAP_MIST.from >= view.y1) continue;
    p ??= pic(light.a, light.b, light.k);
    if (!p) return;
    ctx.imageSmoothingQuality = 'low';
    // (the lower side, if the mist lies over its ground: there it lies at that ground's own lip, and its higher sheet ends softly over it)
    const w = Math.min(GAP_MIST.end, (g.x1 - g.x0) * 0.4), left = g.yl > y + 8, right = g.yr > y + 8;
    // (it drifts; but where one lip is lower its billows are held still, the picture's edge at the soft end, so they run on into it unseamed)
    const slip = Math.abs(g.yl - g.yr) > 8 ? -(g.yl > g.yr ? g.x0 + w : g.x1 - w) : lessMotion() ? 0 : t * GAP_MIST.drift;
    sheet(ctx, p, left ? g.x0 + w : x0, right ? g.x1 - w : x1, y, view, slip);
    if (!left && !right) continue;
    sheet(ctx, p, left ? x0 : g.x1 - w, left ? g.x0 + w : x1, left ? g.yl : g.yr, view, slip);
    const e = endPic(p);
    if (!e) continue;
    ctx.save();
    ctx.translate(left ? g.x0 + w : g.x1 - w, y);
    if (left) ctx.scale(-1, 1);
    ctx.drawImage(e, 0, 0, w, GAP_MIST.h);
    if (view.y1 > y + GAP_MIST.h) ctx.drawImage(e, 0, PH - 1, 48, 1, 0, GAP_MIST.h, w, view.y1 - y - GAP_MIST.h);
    ctx.restore();
  }
  ctx.imageSmoothingQuality = quality;
}

/** the mist over a..b, lying at y, down to the bottom of the view, its picture slid on by `slip` px */
function sheet(ctx: CanvasRenderingContext2D, p: HTMLCanvasElement, a: number, b: number, y: number, view: { x0: number; x1: number; y1: number }, slip: number): void {
  const x0 = Math.max(a, view.x0), x1 = Math.min(b, view.x1);
  if (x1 - x0 < 0.5 || y >= view.y1) return;
  const k = PW / GAP_MIST.w;
  // (only the rows in the view)
  const h = Math.min(GAP_MIST.h, view.y1 - y), rows = (h / GAP_MIST.h) * PH;
  for (let x = x0; x < x1 - 0.001; ) {
    const s = (((x + slip) % GAP_MIST.w) + GAP_MIST.w) % GAP_MIST.w, w = Math.min(x1 - x, GAP_MIST.w - s);
    if (w <= 0.001) break;
    ctx.drawImage(p, s * k, 0, w * k, rows, x, y, w, h);
    x += w;
  }
  // (and its last row's dark on down)
  if (view.y1 > y + GAP_MIST.h) ctx.drawImage(p, 0, PH - 1, PW, 1, x0, y + GAP_MIST.h - 0.5, x1 - x0, view.y1 - y - GAP_MIST.h + 0.5);
}
