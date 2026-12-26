/**
 * Where a painted backdrop strip's paint starts (INT-3, 11-13: PERFORMANCE-RULES §8.1, the 1-4 sideways drawcheck breach).
 *
 * A middle or near strip is a silhouette of trees over clear air: its top 27-52% of rows are fully transparent (World 1's strips,
 * measured 11-13). The fitted strips (scenery.ts drawFitted) stamped those clear rows every frame anyway, about a screen of drawImage
 * area a set for nothing; up a climb, where the strips cross-fade to the canopy ones, two sets of it (1-4 sideways: 8.02 screens > 7.5).
 * Clear rows drawn under source-over change no pixel, so leaving them out is exact.
 *
 * The rows are data (stripInkData.ts, measured by tools/perf/stripink.mjs with the search below). They used to be measured when a strip had
 * decoded: far, middle, near and sky in one block, a quarter of a second in the middle of play at World 5's change of light (REL-51, 12-22).
 * A strip with no row there (a new picture not measured yet) is measured as before; one never asked about (a canvas stand-in, no document,
 * the node tests) starts at row 0: drawn whole.
 */
import { STRIP_INK } from './stripInkData.ts';

/** rows read back at a time while looking for the first painted one (the search stops at it: about half a strip is read) */
const BAND = 64;
const inks = new WeakMap<object, number>(), foots = new WeakMap<object, number>();
/** (ENG-W6LEAF) the near strips whose paint ends before the picture does: the row down to which it is whole all across, as a share of the height (measured 12-23 on every near strip;
 *  the others are whole to the last row). Ragged and clear under it: with no ground over it, what lies behind showed there as a dark pool */
export const STRIP_FOOT: Readonly<Record<string, number>> = { 'w2-near': 1532 / 1736, 'w7-near': 1599 / 1736, 'w7dawn-near': 1616 / 1736, 'w7dusk-near': 1585 / 1736 };
/** how far down `img` is whole (a share of its height); 1 when unknown */
export const inkFoot = (img: object | null | undefined): number => (img && foots.get(img)) || 1;

/** the first row of `img` (a fraction of its height, 0..1) holding any pixel that is not fully clear; 0 when unknown */
export function inkTop(img: object): number {
  return inks.get(img) ?? 0;
}

/**
 * The fraction of rows from the top that hold no paint at all, from the alpha of `w` x `h` pixels read `rows` at a time by `read(y0, n)`
 * (RGBA bytes of rows y0..y0+n-1). Pure, so the node tests run it on hand-made pixels. A strip with no paint at all reads 0 (drawn whole:
 * never trim what is not understood).
 */
export function firstInkRow(w: number, h: number, read: (y0: number, n: number) => Uint8ClampedArray | null, rows = BAND): number {
  for (let y0 = 0; y0 < h; y0 += rows) {
    const n = Math.min(rows, h - y0);
    const d = read(y0, n);
    if (!d) return 0;
    for (let y = 0; y < n; y++) {
      const base = y * w * 4;
      for (let x = 0; x < w; x++) if (d[base + x * 4 + 3] !== 0) return (y0 + y) / h;
    }
  }
  return 0;
}

let one: CanvasRenderingContext2D | null = null;
/**
 * One decoded strip made ready for its first cut (paintedBackdrops.ts, each in a turn of its own between frames): its first painted row,
 * by its file's name, and one pixel of it drawn, which unpacks the picture now and not in the frame that cuts it.
 */
export function readyStrip(img: HTMLImageElement, name: string, aside = false): void {
  if (typeof document === 'undefined') return;
  const row = STRIP_INK[name];
  if (STRIP_FOOT[name]) foots.set(img, STRIP_FOOT[name]);
  if (row === undefined || !img.naturalHeight) { measureInk(img); return; }
  inks.set(img, row / img.naturalHeight);
  // (its picture is unpacked aside already, stripAside.ts: nothing is drawn from the <img>)
  if (aside) return;
  if (!one) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    one = cv.getContext('2d', { willReadFrequently: true });
  }
  try {
    one?.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
    one?.getImageData(0, 0, 1, 1);
  } catch {
    /* not drawable: the first cut unpacks it, as before */
  }
}

/** measure a decoded strip once: one with no row in stripInkData.ts */
export function measureInk(img: HTMLImageElement): void {
  if (inks.has(img) || typeof document === 'undefined') return;
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) return;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = Math.min(BAND, h);
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) return;
  let ink = 0;
  try {
    ink = firstInkRow(w, h, (y0, n) => {
      c.clearRect(0, 0, w, cv.height);
      // (pixel for pixel: no scaling, so every clear row reads clear and every painted one painted)
      c.drawImage(img, 0, y0, w, n, 0, 0, w, n);
      return c.getImageData(0, 0, w, n).data;
    });
  } catch {
    ink = 0;
  }
  inks.set(img, ink);
  // (its pixels are freed now, not whenever the collector gets to them)
  cv.width = 0;
}

/**
 * The first row of a fitted strip's canvas (scenery.ts makeFit: the strip `d` device rows tall from row `oy`, resampled from `ih`
 * source rows) that can hold paint: `ink` of the way down, less a margin for the resampling filter, which spreads paint up to about two
 * source rows (bicubic enlarging) or a couple of device rows (shrinking). 0 when nothing is known.
 */
export function fitInkRow(ink: number, oy: number, d: number, ih: number): number {
  if (!(ink > 0) || !(d > 0) || !(ih > 0)) return 0;
  const margin = Math.ceil(3 * Math.max(1, d / ih)) + 3;
  return Math.max(0, Math.floor(oy + ink * d) - margin);
}
