/**
 * heldSheet — a gameplay sheet held decoded for good (PERFORMANCE-RULES.md §2.12): fetched, then made an ImageBitmap from its bytes, which
 * decodes off the main thread and keeps the decoded copy alive. A plain <img> is decoded into the browser's own cache, which throws it
 * away when the stage's other pictures crowd it, and the next draw decodes it again on the frame (inside the canvas's flush): Pokey's
 * yawn, 1712x2310, warmed at the stage's start and first drawn 10 s later, cost one frame of 96-134 ms on 4-9 that way (ENG-ZOOMFLUSH,
 * 12-20: the trace showed the webp decoded twice, at the warm-up and again at the yawn). No resize option (with that, the creatures went
 * missing on Matt's Pixel, 2026-10-30): the bitmap is the sheet at its own size, the same pixels as the <img>.
 * Where a browser has no createImageBitmap (or the fetch fails), the plain picture as before.
 */

/** a held sheet: the bitmap, or the plain picture where there is none */
export type HeldSheet = ImageBitmap | HTMLImageElement;

/** a sheet's own width and height (a picture's natural size, a bitmap's size) */
export function sheetSize(s: HeldSheet): { w: number; h: number } {
  return 'naturalWidth' in s ? { w: s.naturalWidth, h: s.naturalHeight } : { w: s.width, h: s.height };
}

/** whether a draw source is a held sheet ready to draw (a picture loaded, or a bitmap not closed) */
export function isHeldSheet(s: unknown): s is HeldSheet {
  if (typeof HTMLImageElement !== 'undefined' && s instanceof HTMLImageElement) return s.complete && s.naturalWidth > 0;
  return typeof ImageBitmap !== 'undefined' && s instanceof ImageBitmap && s.width > 0;
}

/** get `url` and hold it decoded; `done` with the sheet, or `fail` (the caller asks again later, as with a failed picture). `stop`: nobody wants it any more; a file still on its way stops there, and that is a `fail` */
export function holdSheet(url: string, done: (s: HeldSheet) => void, fail: () => void, stop?: AbortSignal): void {
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function') {
    fetch(url, stop && { signal: stop })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.blob();
      })
      .then((b) => createImageBitmap(b))
      .then(done, () => (stop?.aborted ? fail() : plain(url, done, fail, stop)));
    return;
  }
  plain(url, done, fail, stop);
}

function plain(url: string, done: (s: HeldSheet) => void, fail: () => void, stop?: AbortSignal) {
  if (typeof Image === 'undefined') {
    fail();
    return;
  }
  const im = new Image();
  im.onload = () => done(im);
  im.onerror = () => fail();
  im.src = url;
  stop?.addEventListener('abort', () => { if (!im.complete) im.src = ''; });
}
