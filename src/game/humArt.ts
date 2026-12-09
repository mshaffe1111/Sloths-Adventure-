/**
 * humArt — World 3's painted hum pieces (humArtData.ts: the glowworm thread and its knot, the drip hanging, falling and splashing, the
 * grotto backdrop), loaded the way every painted sheet loads (atlasLoader.ts trackAtlas: decoded before it counts as ready, retried on a
 * failed fetch, let go when play moves to another world).
 *
 * Every state a piece is drawn in is BAKED ONCE as its picture comes in, never in a frame (PERFORMANCE-RULES §8: no tint, filter,
 * gradient or shadow per frame): the thread's tile and its knot in each state (lit as painted, dark, gold, a rumble's flash: humArtData.ts
 * gradePx), each at twice its drawn size, and the drip's pictures at twice theirs, so a frame only copies a baked picture at about its own
 * size (drawcheck's 'shrunk' rule). The grotto is baked at its own size with its top and sides faded out (GROTTO_FADE): it is drawn
 * bigger than painted, never shrunk.
 *
 * Until a picture is in nothing is drawn in its place (no stand-in shapes). `paintHumForTest` hands the drawers stand-in pictures that
 * carry their name and state, so a test can see what was drawn.
 */
import { trackAtlas } from './atlasLoader.ts';
import { DRIP_ART, HUM_PIC, HUM_URLS, STALACTITE_ART, THREAD_ART, gradePx, type HumPicKey, type ThreadState } from './humArtData.ts';
import { W3_FRAMES } from './w3PropsData.ts';

/** a picture a drawer may draw: anything drawImage takes that knows its size (a test's stand-in carries its name) */
export type HumPic = CanvasImageSource & { width: number; height: number; tag?: string };

/** the grotto's top and sides fade out over these shares of its height and width (baked once) */
export const GROTTO_FADE = { top: 0.16, side: 0.06 } as const;

/** baked pictures are this many px a drawn world px (twice: a phone's canvas at q0 is 2x its CSS size) */
export const HUM_BAKE = 2;

const raw = new Map<HumPicKey, HTMLImageElement>();
const asked = new Set<HumPicKey>();
const baked = new Map<string, HumPic>();
let test: ((key: string) => HumPic | null) | null = null;

const THREAD_STATES: readonly ThreadState[] = ['lit', 'dark', 'gold', 'flash'];

/** a canvas `w` x `h` with the picture drawn into it whole, every pixel through `px` (none: as painted); null with no canvas */
function bakeOne(im: HTMLImageElement, w: number, h: number, px?: (r: number, g: number, b: number) => [number, number, number], src?: { x: number; y: number; w: number; h: number }): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w));
  cv.height = Math.max(1, Math.round(h));
  const c = cv.getContext('2d');
  if (!c) return null;
  c.imageSmoothingQuality = 'high';
  if (src) c.drawImage(im, src.x, src.y, src.w, src.h, 0, 0, cv.width, cv.height);
  else c.drawImage(im, 0, 0, cv.width, cv.height);
  if (px) {
    try {
      const d = c.getImageData(0, 0, cv.width, cv.height);
      const a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        if (!a[i + 3]) continue;
        const [r, g, b] = px(a[i], a[i + 1], a[i + 2]);
        a[i] = r; a[i + 1] = g; a[i + 2] = b;
      }
      c.putImageData(d, 0, 0);
    } catch {
      return null;
    }
  }
  return cv;
}

/** bake what a newly loaded picture gives (once, as it comes in: never in a frame of play) */
function bake(key: HumPicKey, im: HTMLImageElement) {
  const P = HUM_PIC[key];
  if (key === 'thread' || key === 'knot') {
    const w = P.w * THREAD_ART.scale * HUM_BAKE, h = P.h * THREAD_ART.scale * HUM_BAKE;
    for (const s of THREAD_STATES) {
      const cv = bakeOne(im, w, h, s === 'lit' ? undefined : (r, g, b) => gradePx(s, r, g, b));
      if (cv) baked.set(`${key}:${s}`, cv);
    }
    return;
  }
  if (key === 'grotto') {
    // (its top and sides fade out into the world's own backdrop, baked once: a cut line across the view read as a box, ENG-34P's first
    //  stills. Its foot is behind the floor)
    const cv = bakeOne(im, P.w, P.h);
    const c = cv?.getContext('2d');
    if (cv && c) {
      c.globalCompositeOperation = 'destination-out';
      const top = c.createLinearGradient(0, 0, 0, P.h * GROTTO_FADE.top);
      top.addColorStop(0, 'rgba(0,0,0,1)');
      top.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = top;
      c.fillRect(0, 0, P.w, P.h * GROTTO_FADE.top);
      const sw = P.w * GROTTO_FADE.side;
      for (const [x0, x1] of [[0, sw], [P.w, P.w - sw]]) {
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(Math.min(x0, x1), 0, sw, P.h);
      }
      baked.set(key, cv);
    }
    return;
  }
  if (key === 'stalactite') {
    // (cut from World 3's sheet, at twice its drawn size)
    const w = STALACTITE_ART.w, cv = bakeOne(im, w * HUM_BAKE, ((w * P.h) / P.w) * HUM_BAKE, undefined, W3_FRAMES.stalactite);
    if (cv) baked.set(key, cv);
    return;
  }
  // (the drip's pictures: at twice the size each is drawn, its full size)
  const tall = key === 'hang' ? DRIP_ART.hang : key === 'fall' ? DRIP_ART.fall : (DRIP_ART.splash * P.h) / P.w;
  const cv = bakeOne(im, (tall * P.w * HUM_BAKE) / P.h, tall * HUM_BAKE);
  if (cv) baked.set(key, cv);
}

function load(key: HumPicKey) {
  if (asked.has(key) || typeof Image === 'undefined') return;
  asked.add(key);
  const im = new Image();
  trackAtlas(
    im,
    HUM_URLS[key],
    () => { raw.set(key, im); bake(key, im); },
    () => { asked.delete(key); },
    () => { raw.delete(key); asked.delete(key); for (const k of [...baked.keys()]) if (k === key || k.startsWith(`${key}:`)) baked.delete(k); },
  );
}

/** the pictures each part needs */
export const HUM_PARTS = {
  thread: ['thread', 'knot'],
  drip: ['stalactite', 'hang', 'fall', 'splashA', 'splashB'],
  grotto: ['grotto'],
} as const satisfies Record<string, readonly HumPicKey[]>;
export type HumPart = keyof typeof HUM_PARTS;

/** start loading the pictures of `parts` (all: every one); whether they are all in */
export function humArtReady(parts: readonly HumPart[] = ['thread', 'drip', 'grotto']): boolean {
  if (test) return true;
  let ok = true;
  for (const p of parts) for (const k of HUM_PARTS[p]) {
    load(k);
    if (!raw.has(k)) ok = false;
  }
  return ok;
}

/** the addresses of the pictures of `parts` (a stage's preload waits on them) */
export const humUrls = (parts: readonly HumPart[]): string[] => parts.flatMap((p) => HUM_PARTS[p].map((k) => HUM_URLS[k]));

/** the thread's tile or its knot in a state (baked at HUM_BAKE x its drawn size), or null while it loads */
export function threadPic(which: 'thread' | 'knot', state: ThreadState): HumPic | null {
  if (test) return test(`${which}:${state}`);
  load(which);
  return baked.get(`${which}:${state}`) ?? null;
}

/** a drip's picture (baked at HUM_BAKE x its drawn size), or null while it loads */
export function dripPic(which: 'stalactite' | 'hang' | 'fall' | 'splashA' | 'splashB'): HumPic | null {
  if (test) return test(which);
  load(which);
  return baked.get(which) ?? null;
}

/** the grotto backdrop's picture (its edges faded, baked once), or null while it loads */
export function grottoPic(): HumPic | null {
  if (test) return test('grotto');
  load('grotto');
  return baked.get('grotto') ?? null;
}

/** (tests) draw with these pictures instead of loading any: `make` gives the stand-in for a key ('thread:lit', 'knot:gold', 'hang',
 *  'splashB', 'grotto', ...), null to draw nothing; null for `make` puts the real loader back */
export function paintHumForTest(make: ((key: string) => HumPic | null) | null): void {
  test = make;
}
