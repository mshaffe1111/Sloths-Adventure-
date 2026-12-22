/**
 * THE GREAT TREE and THE HOLLOW ARCH (5-7, ENG-W5C 12-22; backdrop.ts kinds 'greatTree' and 'treeArch', drawn by pieces/backdropPiece.ts):
 * one picture each, made once by tools/art/w5/greattree.py from World 5's own painted bark. Only the part in view is drawn: one drawImage.
 * On a level with a light row it stands in that light: laid over once as it loads (w5NightWood.ts, ENG-LIGHT).
 */
import { nightWood, woodKey, type WoodLight } from './w5NightWood.ts';
import { canvasLost } from './canvasLost.ts';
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
  ctx.drawImage(lit[n]?.cv ?? (im as HTMLImageElement), sx, sy, ex - sx, ey - sy, box.x + sx / kx, box.y + sy / ky, (ex - sx) / kx, (ey - sy) / ky);
  return true;
}
