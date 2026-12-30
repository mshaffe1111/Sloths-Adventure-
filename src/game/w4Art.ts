/**
 * w4Art — World 4's painted pieces (art batch 1, Hugging Face 2026-10-25: tools/art/w4): the falling rocks and their shards, the
 * fern frond from curled to bridge, the chimes still and swinging, boulders, the falls' rocks, the pools full and drained, the cave,
 * the ribbon log, and the capuchin's poses. Batch 2: 4-5's cover (a moss-curtain stump, a fern clump, a wide low bush, a mossy rock
 * shrub), the fruit tree full and picked with its orange and the peel, the falls' lips (trickling and pouring), and the eaglet's nest
 * full and empty, and the eaglet flying. Every draw does nothing (returns false) until the atlas has loaded, so callers keep a
 * stand-in for that moment.
 */
import { trackAtlas } from './atlasLoader.ts';
import { W4_FRAMES } from './w4PropsData.ts';
import { W4_BELLIES } from './w4BelliesData.ts';

export type W4Piece = keyof typeof W4_FRAMES;

/** the sheet's address (stagePreload.ts decodes it before a World 4 stage starts) */
export const W4_PROPS_URL = new URL('../assets/props/w4-props.webp', import.meta.url).href;
let img: HTMLImageElement | null = null;
let ready = false;
function load() {
  if (img || typeof Image === 'undefined') return;
  const im = new Image();
  img = im;
  trackAtlas(im, W4_PROPS_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
}

/** [ENG-W6MUD] what lies under the capuchins: the bellies, hands, feet and ears that were cut away with the paper, so that one saw the forest through them (ENG-W89's find, 12-24; reference/art/fur-fill/fill.py) */
export const W4_BELLIES_URL = new URL('../assets/props/w4-bellies.webp', import.meta.url).href;
let bellies: HTMLImageElement | null = null, belliesIn = false;
export function w4BelliesReady(): boolean {
  if (!bellies && typeof Image !== 'undefined') { const im = (bellies = new Image()); trackAtlas(im, W4_BELLIES_URL, () => { belliesIn = true; }, () => { bellies = null; }, () => { bellies = null; belliesIn = false; }); }
  return belliesIn && !!bellies;
}

/** the tests set the sheet straight in (a stand-in with its size), or clear it */
export function setW4ArtForTest(im: HTMLImageElement | null): void {
  img = im;
  ready = !!im;
}

/** whether the World 4 pieces have loaded (starts the load) */
export function w4ArtReady(): boolean {
  load();
  return ready && !!img;
}

/** a piece's drawn height at width w */
export function w4Height(n: W4Piece, w: number): number {
  const f = W4_FRAMES[n];
  return (w * f.h) / f.w;
}

/**
 * Draw a piece `w` wide with its bottom middle at (x, bottom), turned `rot` radians about that point, mirrored with `flip`.
 * Returns false (and draws nothing) before the atlas has loaded.
 */
export function drawW4(ctx: CanvasRenderingContext2D, n: W4Piece, x: number, bottom: number, w: number, opts: { flip?: boolean; rot?: number; alpha?: number } = {}): boolean {
  if (!w4ArtReady()) return false;
  const f = W4_FRAMES[n];
  const h = (w * f.h) / f.w;
  ctx.save();
  ctx.translate(x, bottom);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
  const b = W4_BELLIES[n], k = w / f.w; // [ENG-W6MUD]
  if (b && w4BelliesReady()) ctx.drawImage(bellies!, b.x, b.y, b.w, b.h, -w / 2 + b.dx * k, -h + b.dy * k, b.w * k, b.h * k);
  ctx.drawImage(img!, f.x, f.y, f.w, f.h, -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

/** how many bake px per frame px a bent piece is baked at (BENT_SCALE x the painting: room for a device scale of 2-3 on a piece drawn near
 *  its own size, and the deck's sub-pixel bend resolved on a grid twice as fine as the painting's own) */
export const BENT_SCALE = 2;

/** the fern bridge painting's deck (the walk along its stem): its top in the frame's own px at column `col`, a curve fitted to the
 *  painting (tools/art/frond/opaque.py measures it; frame 408 x 130, w4PropsData.ts frondBridge) */
export const FROND_DECK = { top: (col: number) => 135.1 - 0.4456 * col + 0.0010804 * col * col } as const;

/** a bent piece, baked once: the painting with every column moved so the line `deckTop` names lies flat on row `deckRow` (bake px) */
type BentBake = { cv: HTMLCanvasElement; deckRow: number; of: HTMLImageElement; piece: W4Piece };
const bentBakes = new WeakMap<(col: number) => number, BentBake>();

/**
 * Bake a bent piece once: the frame drawn BENT_SCALE x into a scratch canvas, then copied a 1-px column at a time into the bake, each
 * column lowered by its own (sub-pixel) amount so the line `deckTop(col)` (frame px, col the column's middle) lands on one row. One
 * piece per curve: the bend lives in the painting's own pixels, so every bridge, any width or device scale, draws the same bake.
 * No pixel is read back (PERFORMANCE-RULES §9); the scratch canvas is released.
 */
function bentBake(n: W4Piece, deckTop: (col: number) => number): BentBake | null {
  const had = bentBakes.get(deckTop);
  if (had && had.of === img && had.piece === n) return had;
  if (typeof document === 'undefined') return null;
  const f = W4_FRAMES[n], S = BENT_SCALE, W = f.w * S;
  let lo = Infinity, hi = -Infinity;
  const tops: number[] = [];
  for (let X = 0; X < W; X++) {
    const t = deckTop((X + 0.5) / S);
    tops.push(t);
    lo = Math.min(lo, t);
    hi = Math.max(hi, t);
  }
  const src = document.createElement('canvas');
  src.width = W;
  src.height = f.h * S;
  const sc = src.getContext('2d');
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = Math.ceil((hi - lo + f.h) * S) + 2;
  const c = cv.getContext('2d');
  if (!sc || !c) return null;
  sc.drawImage(img!, f.x, f.y, f.w, f.h, 0, 0, W, f.h * S);
  // (column X's frame row 0 sits at bake row (hi - top) * S, so its deck row `top` lands on row hi * S, the same for every column)
  for (let X = 0; X < W; X++) c.drawImage(src, X, 0, 1, f.h * S, X, (hi - tops[X]) * S, 1, f.h * S);
  src.width = src.height = 0;
  const bake: BentBake = { cv, deckRow: hi * S, of: img!, piece: n };
  bentBakes.set(deckTop, bake);
  return bake;
}

/** bake a bent piece now (a stage that will show it, as it starts: the bake takes some milliseconds, so not on the frame it first shows);
 *  false before the atlas has loaded (drawW4Bent then bakes it when first drawn) */
export function bakeW4Bent(n: W4Piece, deckTop: (col: number) => number): boolean {
  return w4ArtReady() && !!bentBake(n, deckTop);
}

/**
 * Draw a piece `w` wide from `left`, bent so a line in it (4-3's fern bridge: its deck, `deckTop(col)` in the piece's own frame px at
 * column `col`) lies flat at `deckY`: the art unchanged, its columns moved. Baked once per piece and curve (bentBake) and drawn as ONE
 * image, so no join can show between parts of it at any device scale. `flip` mirrors it about its middle. False before the atlas has
 * loaded.
 */
export function drawW4Bent(ctx: CanvasRenderingContext2D, n: W4Piece, left: number, w: number, deckY: number, deckTop: (col: number) => number, flip = false): boolean {
  if (!w4ArtReady()) return false;
  const bake = bentBake(n, deckTop);
  if (!bake) return false;
  const k = w / W4_FRAMES[n].w / BENT_SCALE;
  ctx.save();
  ctx.translate(flip ? left + w : left, deckY - bake.deckRow * k);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(bake.cv, 0, 0, bake.cv.width, bake.cv.height, 0, 0, w, bake.cv.height * k);
  ctx.restore();
  return true;
}

/**
 * Draw only the part of a piece right of `cutX` and below `cutY` (its own frame's pixels), at the piece's `w`-wide scale, the cut's
 * top-left corner at (x, top); `flip` mirrors it about x (the part then runs left). False before the atlas has loaded.
 */
export function drawW4Cut(ctx: CanvasRenderingContext2D, n: W4Piece, cutX: number, cutY: number, x: number, top: number, w: number, flip = false): boolean {
  if (!w4ArtReady()) return false;
  const f = W4_FRAMES[n], k = w / f.w;
  ctx.save();
  ctx.translate(x, top);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img!, f.x + cutX, f.y + cutY, f.w - cutX, f.h - cutY, 0, 0, (f.w - cutX) * k, (f.h - cutY) * k);
  ctx.restore();
  return true;
}

/** the painted cover for each kind of hiding bush in World 4, and how much wider than its hiding box it is drawn */
const COVER: Record<'tall' | 'wide' | 'fern' | 'grotto', { n: W4Piece; k: number }> = {
  tall: { n: 'coverStump', k: 1.3 },
  wide: { n: 'coverWide', k: 1.1 },
  fern: { n: 'coverFern', k: 1.1 },
  grotto: { n: 'coverMossRock', k: 1.15 },
};

/**
 * A hiding bush in World 4 (4-5): the painted cover piece for its kind, in front of Pokey. Only the look: the hiding box (b.x, b.w) and
 * the hiding rules stay watcher.ts's. `inside`: he is in it, so it is a little see-through, and it rustles when he moves. False until
 * the atlas has loaded.
 */
export function drawW4Bush(ctx: CanvasRenderingContext2D, b: { x: number; w: number; y: number; kind: keyof typeof COVER }, inside: boolean, rustle: number, t: number): boolean {
  if (!w4ArtReady()) return false;
  const c = COVER[b.kind];
  ctx.save();
  if (inside) ctx.globalAlpha = 0.62;
  ctx.translate(b.x + b.w / 2, b.y + 6);
  ctx.transform(1, 0, Math.sin(t * 22) * 0.05 * rustle, 1, 0, 0);
  // (some mirrored, so a row of the same kind does not repeat)
  drawW4(ctx, c.n, 0, 0, b.w * c.k, { flip: Math.round(b.x / 10) % 2 === 1 });
  ctx.restore();
  return true;
}
