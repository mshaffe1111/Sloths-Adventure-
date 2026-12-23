/**
 * HOW HIGH HE IS (ENG-LIGHT, 2026-12-22; the lead, on 5-7): the painted backdrop knew only left and right, so up the great tree the forest floor, its ferns
 * and the black under it stood behind him at every height, as if the ground came along. A World 5 level that climbs (its `crown` row, backdrop.ts) has this:
 *   the ground stays where it is in the world: the near row sinks away under him as he leaves it (highOf `near`), and the trees thin out
 *   over them come the tops of the forest, seen from above: two rows (tools/art/w5/high.py), the far one hazier, lower under him the higher he goes
 *   the far country (tools/art/w5/highfar.py: open hills, no tree beside him) sinks too, and near the top most of the view is sky, its moon over the hills.
 * scenery.ts lays it, between the far strip and the mist. Every other stage: `highOf` is null, and nothing of this runs.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { LightMood } from './w5LightRow.ts';
import { myTurn, turnTaken } from './remake.ts';

export const HIGH = {
  /** where in the view his ground stands before the backdrop begins to sink (a share of its height, upright and sideways): a little under where the camera rests it */
  rest: { tall: 0.8, wide: 0.66 },
  /** px the near row goes down for each px he goes up, from `lead` px under where the tops begin to come in (a level of hills walks on at half its height: its ground
   *  stays till then); the far country's whole way down, a share of the strips' height. The trees stand: they end just over the view, and sunk they showed
   *  their cut tops (5-9, 5-5); they thin out as the tops of the forest come in */
  near: 0.62, lead: 340, far: 0.38,
  /** a row's top in the view as it comes in and with him at the very top (shares of the view's height), its size (px of the picture a design px), and how much of his
   *  walk it goes by with (between the far strip's 0.05 and the trees' 0.2; the near strip's is 0.42) */
  back: { at: [0.47, 0.69], size: 0.66, par: 0.1 },
  front: { at: [0.62, 0.83], size: 0.62, par: 0.24 },
  /** each mood's light over them, and the dark they go down into */
  tint: { gold: [226, 168, 96, 0.5], dusk: [150, 78, 118, 0.3], lamps: [130, 60, 110, 0.32], evening: [44, 36, 98, 0.42], moon: [16, 42, 98, 0.62], candles: [40, 18, 92, 0.5] } as Partial<Record<LightMood, readonly [number, number, number, number]>>,
} as const;

/** the climb as the engine tells it: his ground's height (world y), how far over it the level goes, and the crown row's `from` and `over` */
export interface Climb { floor: number; rise: number; from: number; over: number; trees?: boolean }
export interface High { /** how far the near row has sunk, and the far country (view px) */ near: number; far: number; /** how much the tops have come in */ k: number; /** the great trees stand on over them to the very top (the crown row's `trees`) */ trees: boolean; /** how high, 0 to 1 */ u: number }

/** what the backdrop does with the camera's top at `camY`, in a view `vw` by `vh`; `ps` the strips' scale. Null: he is at his ground, or on no climb */
export function highOf(c: Climb | null, camY: number, vw: number, vh: number, ps: number): High | null {
  if (!c) return null;
  const up = c.floor - camY - vh * (vh > vw ? HIGH.rest.tall : HIGH.rest.wide);
  if (up <= 0) return null;
  // (the tops come in by where HE is, held either way: by the view's own rest, upright they came 130 px of climbing later, over a black gap under 5-9's landing)
  const s = Math.min(1, Math.max(0, (c.floor - camY - vh * HIGH.rest.wide - c.from) / c.over)), u = Math.min(1, Math.max(0, (up - c.from) / Math.max(1, c.rise - c.from)));
  return { near: Math.max(0, up - Math.max(0, c.from - HIGH.lead)) * HIGH.near, far: HIGH.far * u * 720 * ps, k: s * s * (3 - 2 * s), u, trees: !!c.trees };
}

const URLS = { back: new URL('../assets/backdrops/w5high-back.webp', import.meta.url).href, front: new URL('../assets/backdrops/w5high-front.webp', import.meta.url).href };
type Row = keyof typeof URLS;
const pics: Partial<Record<Row, HTMLImageElement>> = {}, ready = new Set<Row>();
/** both rows are in (starts them loading): until then the old ground stays, never a hole */
export function highReady(): boolean {
  if (typeof Image === 'undefined') return false;
  for (const r of ['back', 'front'] as const) if (!pics[r]) {
    const im = new Image();
    pics[r] = im;
    trackAtlas(im, URLS[r], () => { ready.add(r); }, () => { delete pics[r]; }, () => { delete pics[r]; ready.delete(r); });
  }
  return ready.size === 2;
}

interface Fit { cv: HTMLCanvasElement; foot: string }
const fits = new Map<string, Fit>();
/** a row in a mood's light at the size it is drawn, one device px for one (kept: the two moods of a passage, two rows each). Where only one of another size is there (the
 *  picture has stepped sharper or lighter) that one, until it is this one's turn to be cut: remake.ts */
function fit(r: Row, mood: LightMood, w: number, h: number): Fit | null {
  const of = `${r} ${mood} `, key = `${of}${w}x${h}`, hit = fits.get(key);
  if (hit?.cv.width) {
    fits.delete(key);
    fits.set(key, hit);
    return hit;
  }
  const old = [...fits].find(([k, f]) => k.startsWith(of) && f.cv.width);
  if (old && !myTurn()) return old[1];
  turnTaken();
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.imageSmoothingQuality = 'high';
  c.drawImage(pics[r]!, 0, 0, w, h);
  const t = HIGH.tint[mood] ?? HIGH.tint.evening!, base = r === 'back' ? [118, 100, 164] : [40, 30, 74];
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(${t.join(', ')})`;
  c.fillRect(0, 0, w, h);
  const f = { cv, foot: `rgb(${base.map((v, i) => Math.round(v + (t[i] - v) * t[3])).join(', ')})` };
  if (old) { old[1].cv.width = old[1].cv.height = 0; fits.delete(old[0]); }
  fits.set(key, f);
  while (fits.size > 4) {
    const [old, v] = fits.entries().next().value!;
    v.cv.width = v.cv.height = 0;
    fits.delete(old);
  }
  return f;
}
/** let go of the rows (a stage with no climb starts) */
export function dropHigh(): void {
  for (const f of fits.values()) f.cv.width = f.cv.height = 0;
  fits.clear();
}

/** where a row stands: its top and its height in the view, for a picture `h0` px tall */
export const rowAt = (r: Row, q: High, vh: number, ps: number, h0: number): { top: number; h: number } => ({ top: vh * (HIGH[r].at[0] + (HIGH[r].at[1] - HIGH[r].at[0]) * q.u), h: h0 * HIGH[r].size * ps });

/** the view row where the far row of tops begins */
export const highTop = (q: High, vh: number): number => vh * (HIGH.back.at[0] + (HIGH.back.at[1] - HIGH.back.at[0]) * q.u);
/** from which view row a row of tops hides all that is behind it, once it is wholly in (its first row with no clear px, measured on the picture); Infinity till then */
const FULL: Record<Row, number> = { back: 108, front: 224 };
export const highCover = (r: Row, q: High, vh: number, ps: number): number => (q.k < 1 || !pics[r] ? Infinity : rowAt(r, q, vh, ps, FULL[r]).top + FULL[r] * HIGH[r].size * ps + 1);
/** the tops of the forest under him, over the far strip and the trees he has left; `k` px of the device a view px */
export function drawHigh(ctx: CanvasRenderingContext2D, q: High, camX: number, vw: number, vh: number, ps: number, dpr: number, light: { a: LightMood; b: LightMood; k: number }, stop = Infinity): void {
  const quality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  for (const r of ['back', 'front'] as const) {
    // (nothing of the far row where the near one hides it, nor of either under the backdrop's stop)
    const end = Math.min(vh, stop + 2, r === 'back' ? highCover('front', q, vh, ps) : Infinity);
    const R = HIGH[r], im = pics[r]!, w = Math.round(im.naturalWidth * R.size * ps * dpr), at = rowAt(r, q, vh, ps, im.naturalHeight), h = Math.round(at.h * dpr), top = snap(at.top);
    for (const [mood, a] of [[light.a, 1], [light.b, light.a === light.b ? 0 : light.k]] as const) {
      const f = a > 0.004 ? fit(r, mood, w, h) : null;
      if (!f) continue;
      ctx.globalAlpha = q.k * a;
      let x = snap(-((((camX * R.par) % (w / dpr)) + w / dpr) % (w / dpr)));
      const rows = Math.min(h, Math.ceil((end - top) * dpr));
      for (; rows > 0 && x < vw; x += w / dpr) {
        const cols = Math.min(w, Math.ceil((vw - x) * dpr));
        // (one of another size, scaled: as it is for a moment after a step of the picture's quality)
        const kx = f.cv.width / w, ky = f.cv.height / h;
        ctx.drawImage(f.cv, 0, 0, cols * kx, rows * ky, x, top, cols / dpr, rows / dpr);
      }
      // (on down to the foot of the view in its last row's own colour: the far row's is the haze between the two)
      if (top + h / dpr < end) {
        ctx.fillStyle = f.foot;
        ctx.fillRect(0, top + h / dpr, vw, end - top - h / dpr);
      }
    }
  }
  ctx.globalAlpha = 1;
  ctx.imageSmoothingQuality = quality;
}
