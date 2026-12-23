/** the spire kit's baked pictures (spireArt.ts, spireFoot.ts): made once, stamped by the frame */

/** a baked picture as the frame draws it: an ImageBitmap (PERFORMANCE-RULES §2.12), or the canvas where a browser has no OffscreenCanvas */
export type Pic = ImageBitmap | HTMLCanvasElement;

/** a baked canvas made an ImageBitmap at once (through an OffscreenCanvas): a frame stamps a bitmap, never a canvas it might copy
 *  (PERFORMANCE-RULES §2.12; the first proof measured the rock drawn from its canvas at about 20 ms a frame headless). The canvas is let go.
 *  `opaque`: nothing in it is see-through, so a frame only copies its px, never blends them (about a third less for the tower's skin) */
export function pic(cv: HTMLCanvasElement, opaque = false): Pic {
  if (typeof OffscreenCanvas === 'undefined') return cv;
  const off = new OffscreenCanvas(cv.width, cv.height);
  off.getContext('2d', { alpha: !opaque })!.drawImage(cv, 0, 0);
  cv.width = cv.height = 0;
  return off.transferToImageBitmap();
}

export function canvas(w: number, h: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w));
  cv.height = Math.max(1, Math.round(h));
  return cv;
}

/** let a baked picture go */
export function drop(p: Pic): void {
  if ('close' in p) p.close();
  else p.width = p.height = 0;
}
