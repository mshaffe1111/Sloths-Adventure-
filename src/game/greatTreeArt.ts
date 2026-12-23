/**
 * THE GREAT TREE and THE HOLLOW ARCH (5-7, ENG-W5C 12-22; backdrop.ts kinds 'greatTree' and 'treeArch', drawn by pieces/backdropPiece.ts):
 * one picture each, made once by tools/art/w5/greattree.py from World 5's own painted bark. Only the part in view is drawn: one drawImage.
 * What its solid trunk hides is not drawn at all (trunkHides; engine.ts behindTrunk).
 * On a level with a light row it stands in that light: laid over once as it loads (w5NightWood.ts, ENG-LIGHT).
 */
import { nightWood, woodKey, type WoodLight } from './w5NightWood.ts';
import { canvasLost } from './canvasLost.ts';
import { backdropBox, type Backdrop } from './backdrop.ts';
const URLS = {
  greatTree: new URL('../assets/w5tree/w5-greattree.webp', import.meta.url).href,
  treeArch: new URL('../assets/w5tree/w5-treearch.webp', import.meta.url).href,
} as const;
export type TreeArt = keyof typeof URLS;
/** (once the night copy is made the picture itself is let go, its size kept: 12 MB nothing draws) */
const pics: Partial<Record<TreeArt, HTMLImageElement | { naturalWidth: number; naturalHeight: number }>> = {}, lit: Partial<Record<TreeArt, { key: string; cv: HTMLCanvasElement | null; light: WoodLight | null }>> = {}, ready: Partial<Record<TreeArt, boolean>> = {};

/** start a picture's load (once a page, and again for another light), to stand in `light` (null: as painted) */
export function warmTreeArt(n: TreeArt, light: WoodLight | null = null): void {
  const key = woodKey(light);
  if ((lit[n]?.key ?? '') !== key) {
    if (lit[n]?.cv) lit[n]!.cv!.width = 0;
    lit[n] = { key, cv: null, light };
    delete pics[n];
    ready[n] = false;
  }
  if (pics[n] || typeof Image === 'undefined') return;
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => {
    if (pics[n] !== im) return; // (another light was asked for meanwhile)
    if (key) lit[n]!.cv = nightWood(im, im.naturalWidth, im.naturalHeight, light!, n === 'greatTree');
    if (lit[n]?.cv) pics[n] = { naturalWidth: im.naturalWidth, naturalHeight: im.naturalHeight };
    ready[n] = true;
  };
  im.onerror = () => { if (pics[n] === im) delete pics[n]; };
  im.src = URLS[n];
  pics[n] = im;
}

/**
 * THE SOLID TRUNK (ENG-W5G, 12-22, 5-7's frame): for each 32 rows of the great tree's picture, the columns where every pixel of it is wholly
 * solid (alpha 255), the one unbroken run about the trunk's middle. What is painted behind it there can never be seen, so the engine leaves
 * it undrawn (trunkHides). Read off w5-greattree.webp by tools/art/w5/trunksolid.py: a new picture needs a new table (greatTree.test.ts
 * holds the two together by the picture's own hash)
 */
export const TRUNK_ROWS = 32;
export const TRUNK_SOLID: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [452, 620], [397, 657], [302, 725], [297, 776], [381, 707], [373, 698], [445, 626], [445, 612], [444, 612], [441, 613], [437, 618],
  [437, 622], [438, 621], [389, 621], [418, 622], [434, 625], [433, 626], [432, 626], [430, 627], [427, 630], [424, 746], [422, 712], [422, 664],
  [422, 637], [421, 638], [417, 639], [415, 642], [416, 644], [416, 645], [320, 646], [358, 646], [395, 647], [406, 649], [404, 652], [401, 654],
  [399, 654], [397, 654], [396, 655], [395, 658], [393, 773], [392, 737], [391, 705], [389, 670], [387, 670], [386, 672], [383, 674], [380, 676],
  [378, 677], [269, 677], [307, 678], [348, 680], [376, 680], [375, 681], [373, 682], [370, 684], [368, 686], [368, 689], [367, 690], [363, 692],
  [362, 799], [361, 761], [358, 731], [356, 698], [356, 698], [356, 698], [354, 699], [353, 700], [353, 702], [223, 706], [266, 709], [297, 711],
  [339, 713], [346, 713], [343, 715], [340, 718], [339, 721], [340, 721], [340, 722], [339, 869], [335, 818], [331, 786], [330, 755], [330, 730],
  [329, 732], [324, 736], [318, 738], [160, 742], [208, 744], [253, 748], [293, 754], [299, 758], [348, 763], [346, 729], [405, 663], [483, 594],
  [485, 593],
];
/** px of the picture kept clear of the run's ends: smoothing mixes a pixel with its neighbours */
const TRUNK_IN = 2;
/** the picture's width (px): what the table's columns are of */
const TREE_PX = 1056;
/** the trunk's own wood at a world height, [x0, x1], off the table alone (limbLine.ts: what a limb may grow from); null: no great tree there */
export function trunkAt(rows: readonly Backdrop[], y: number): readonly [number, number] | null {
  const b = rows.find((q) => q.kind === 'greatTree');
  if (!b) return null;
  const box = backdropBox(b), i = Math.floor(((y - box.y) / box.h) * TRUNK_SOLID.length), r = TRUNK_SOLID[Math.min(TRUNK_SOLID.length - 1, i)];
  return i < 0 || y > b.floor + 40 ? null : [box.x + (r[0] / TREE_PX) * box.w, box.x + (r[1] / TREE_PX) * box.w];
}
type Box = { x: number; y: number; w: number; h: number };
type Span = { x0: number; x1: number; y0: number; y1: number };
/** the biggest upright box of the view (world px) that the solid trunk covers; null: none, or the picture is not in */
export function trunkHides(box: Box, view: Span): Span | null {
  const im = pics.greatTree, own = lit.greatTree;
  if (!im || !ready.greatTree || (own?.cv && canvasLost(own.cv, 'great tree'))) return null;
  return solidOver(box, view, im.naturalWidth, im.naturalHeight);
}
/** the same, off the table alone, for a picture `pw` x `ph` */
export function solidOver(box: Box, view: Span, pw: number, ph: number): Span | null {
  if (Math.ceil(ph / TRUNK_ROWS) !== TRUNK_SOLID.length) return null;
  const kx = pw / box.w, ky = ph / box.h, R = TRUNK_ROWS / ky, from = Math.max(0, Math.floor((view.y0 - box.y) / R)), to = Math.min(TRUNK_SOLID.length - 1, Math.floor((view.y1 - box.y) / R));
  let best: Span | null = null, most = 0;
  // (from each row down, as long as the run they share could still beat the best: a screen is 30 rows or so)
  for (let a = from; a <= to; a++) {
    const y0 = Math.max(view.y0, box.y + a * R + TRUNK_IN / ky);
    let l = view.x0, r = view.x1;
    for (let i = a; i <= to; i++) {
      l = Math.max(l, box.x + (TRUNK_SOLID[i][0] + TRUNK_IN) / kx);
      r = Math.min(r, box.x + (TRUNK_SOLID[i][1] - TRUNK_IN) / kx);
      if (r <= l || y0 >= view.y1 || (r - l) * (view.y1 - y0) <= most) break;
      const y1 = Math.min(view.y1, box.y + (Math.min(ph, (i + 1) * TRUNK_ROWS) - TRUNK_IN) / ky), size = (r - l) * (y1 - y0);
      if (size > most) { most = size; best = { x0: l, x1: r, y0, y1 }; }
    }
  }
  return best;
}

/** the picture over its world box, its part inside the view only. False: not loaded yet */
export function drawTreeArt(ctx: CanvasRenderingContext2D, n: TreeArt, box: { x: number; y: number; w: number; h: number }, view: { x0: number; x1: number; y0: number; y1: number }): boolean {
  const im = pics[n];
  if (!im || !ready[n]) return false;
  const own = lit[n];
  if (own?.cv && canvasLost(own.cv, 'great tree')) {
    // (the phone took the night copy back: made again from the file)
    delete lit[n];
    delete pics[n];
    ready[n] = false;
    warmTreeArt(n, own.light);
    return false;
  }
  const kx = im.naturalWidth / box.w, ky = im.naturalHeight / box.h;
  // (whole source pixels, a pixel past the view: its edges never swim)
  const sx = Math.max(0, Math.floor((view.x0 - box.x) * kx) - 1), sy = Math.max(0, Math.floor((view.y0 - box.y) * ky) - 1);
  const ex = Math.min(im.naturalWidth, Math.ceil((view.x1 - box.x) * kx) + 1), ey = Math.min(im.naturalHeight, Math.ceil((view.y1 - box.y) * ky) + 1);
  if (ex <= sx || ey <= sy) return true;
  // (it is drawn about three times larger than its picture on a phone's screen: smoothed 'low', as PERFORMANCE-RULES §8 and 5-3's feast. ENG-W5G)
  const was = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(lit[n]?.cv ?? (im as HTMLImageElement), sx, sy, ex - sx, ey - sy, box.x + sx / kx, box.y + sy / ky, (ex - sx) / kx, (ey - sy) / ky);
  ctx.imageSmoothingQuality = was;
  return true;
}
