/**
 * stripAside: a backdrop strip's picture unpacked AWAY FROM THE MAIN THREAD (REL-51, 12-23). A strip is up to 3,520 x 1,736, 24 MB unpacked, and
 * a plain <img> is unpacked by the first draw that needs it: 75 to 130 ms in which nothing moves, at every change of World 5's light. Here
 * its file is made an ImageBitmap (that work is done on another thread), its fits are cut from that (scenery.ts makeFit), and it is let go
 * as soon as they are cut: the <img> itself, kept for its size and as the strip's name, is never unpacked at all.
 *
 * THE SAME PICTURE, PX FOR PX. The browser does not shrink an <img> as it is asked to ('high'): it halves it first where it is drawn at a
 * half or under, then draws that plain ('low'). A bitmap drawn 'high' is resampled another way (up to a whole step of 255 apart on a
 * leaf's edge), so a bitmap is drawn here by the <img>'s own road: 'low', from its half where the <img> would be. Proven on every strip at
 * the sizes it is cut (tools/perf/asidecheck.mjs: 0 px differ). An odd side has no exact half on a canvas: those are drawn from the <img>,
 * as before; so is everything where there is no createImageBitmap or the fetch fails.
 */

interface Aside { bm: ImageBitmap; half: HTMLCanvasElement | null; used: number }
const asides = new Map<HTMLImageElement, Aside>();
/** a copy nobody has cut from for this long goes by itself (ms): the map's or a story's strips, never fitted */
export const ASIDE_IDLE_MS = 10000;

/** the longest an unpacking is waited for (ms): one that hangs is given up, and the strip decoded as a picture, as before, well inside the title card's 8 s.
 *  While it is awaited in play the light he is in stays, whole: a set is passed to only when every strip of it is in (paintedBackdrops.ts `ready`) */
export const ASIDE_WAIT_MS = 4000;

/** the strip's file unpacked aside; resolves when it is in, or will not be (then `hasAside` says no) */
export async function unpackAside(img: HTMLImageElement, url: string): Promise<void> {
  if (asides.has(img) || typeof createImageBitmap !== 'function' || typeof fetch !== 'function') return;
  let late = false, stop: ReturnType<typeof setTimeout> | undefined;
  const wait = new Promise<void>((r) => { stop = setTimeout(() => { late = true; r(); }, ASIDE_WAIT_MS); });
  await Promise.race([wait, unpack(img, url, () => late)]);
  clearTimeout(stop);
}
async function unpack(img: HTMLImageElement, url: string, late: () => boolean): Promise<void> {
  try {
    const r = await fetch(url);
    if (!r.ok || late()) return;
    const bm = await createImageBitmap(await r.blob());
    if (late() || bm.width !== img.naturalWidth || bm.height !== img.naturalHeight || asides.has(img)) { bm.close(); return; }
    asides.set(img, { bm, half: null, used: performance.now() });
    idle(img);
  } catch {
    /* the picture itself is drawn, as before */
  }
}
function idle(img: HTMLImageElement): void {
  setTimeout(() => {
    const a = asides.get(img);
    if (!a) return;
    if (performance.now() - a.used >= ASIDE_IDLE_MS) letAsideGo(img);
    else idle(img);
  }, ASIDE_IDLE_MS);
}
/**
 * May a fit be cut from this strip now without unpacking it here? Asked in play, where one is cut again (the picture's quality stepped, the phone turned) long
 * after the copies went: the first asking sends for the copy, and until it is in, or will not be, the answer is no. (170 ms in one frame, 5-4 at a step.)
 */
export function asideIn(img: HTMLImageElement): boolean {
  if (asides.has(img) || typeof createImageBitmap !== 'function' || typeof fetch !== 'function' || !img.src) return true;
  const s = asked.get(img);
  if (s === 'never') return true;
  if (s !== 'coming') {
    asked.set(img, 'coming');
    void unpackAside(img, img.src).then(() => { asked.set(img, asides.has(img) ? 'came' : 'never'); });
  }
  return false;
}
const asked = new WeakMap<HTMLImageElement, 'coming' | 'came' | 'never'>();
export const hasAside = (img: object): boolean => asides.has(img as HTMLImageElement);
/** how many copies are held, and their MB (for the checks) */
export const asidesHeld = (): { n: number; mb: number } => {
  let mb = 0;
  for (const a of asides.values()) mb += (a.bm.width * a.bm.height + (a.half ? a.half.width * a.half.height : 0)) * 4e-6;
  return { n: asides.size, mb };
};
export function letAsideGo(img: object | null | undefined): void {
  const a = asides.get(img as HTMLImageElement);
  if (!a) return;
  a.bm.close();
  if (a.half) a.half.width = a.half.height = 0;
  asides.delete(img as HTMLImageElement);
}

/** the road an <img> of W x H drawn w x h device px takes: as it is, from its half, or one there is no copy of (its quarter, an odd half) */
export function roadOf(W: number, H: number, w: number, h: number): 'whole' | 'half' | 'img' {
  if (W < 2 * w || H < 2 * h) return 'whole';
  return W % 2 || H % 2 || (W >= 4 * w && H >= 4 * h) ? 'img' : 'half';
}
/** the half this draw will ask for made now (a turn of its own: about 20 ms); false: there was nothing to make */
export function makeHalf(img: object, w: number, h: number): boolean {
  const a = asides.get(img as HTMLImageElement);
  if (!a || a.half || roadOf(a.bm.width, a.bm.height, w, h) !== 'half') return false;
  const cv = document.createElement('canvas');
  cv.width = a.bm.width / 2;
  cv.height = a.bm.height / 2;
  const g = cv.getContext('2d');
  if (!g) return false;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'low';
  g.drawImage(a.bm, 0, 0, a.bm.width, a.bm.height, 0, 0, cv.width, cv.height);
  a.half = cv;
  return true;
}

/**
 * Of a set whose every fit is cut, the pictures whose copies may go: not those the OTHER light held has still to cut from. By height two lights are one set of
 * pictures in two grades (5-7's dusk and evening): the finished dusk let go, each frame, the copies the evening had just been sent, the evening sent for them
 * again, and the light stood at dusk nearly to the top (ENG-W5JOIN, READ-2, 12-23). `other`: the other light's pictures while it is not all cut, else none.
 */
export function spentCopies<T extends object>(mine: ReadonlyArray<T | null | undefined>, other: ReadonlyArray<T | null | undefined> | null): T[] {
  return mine.filter((im): im is T => !!im && !other?.includes(im));
}
/** every copy let go: a stage's fits are all cut (stageReady.ts) */
export function letAsidesGo(): void {
  for (const img of [...asides.keys()]) letAsideGo(img);
}

/** c.drawImage(img, 0, 0, its size, x, y, w, h) with smoothing 'high', the same px, from the copy unpacked aside where there is one */
export function drawAside(c: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement, W: number, H: number, x: number, y: number, w: number, h: number): void {
  const a = asides.get(img as HTMLImageElement);
  // (the road goes by the device px it covers: a fit's canvas is drawn on 1:1, the game's own at the picture's scale)
  const m = a && typeof c.getTransform === 'function' ? c.getTransform() : null, kx = m ? Math.abs(m.a) : 1, ky = m ? Math.abs(m.d) : 1;
  const road = a ? roadOf(W, H, w * kx, h * ky) : 'img';
  if (!a || road === 'img') { c.drawImage(img, 0, 0, W, H, x, y, w, h); return; }
  a.used = performance.now();
  if (road === 'half') makeHalf(img, w * kx, h * ky);
  const src = road === 'half' && a.half ? a.half : a.bm, q = c.imageSmoothingQuality;
  c.imageSmoothingQuality = 'low';
  c.drawImage(src, 0, 0, src.width, src.height, x, y, w, h);
  c.imageSmoothingQuality = q;
}
