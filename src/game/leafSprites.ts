/**
 * Painted falling leaves for the backdrop weather (Worlds 1 and 7). The old leaves were little coloured ellipses that spun; these are
 * painted leaves cut from the leaf sheets: small green and warm autumn ones that fall, and a few big monstera / banana / palm leaves
 * that drift slowly past. A switch like the other painted art: `?leaves=classic` brings the ellipses back, and the ellipses are
 * also what shows until the atlas has loaded (draw returns false).
 */
import { trackAtlas } from './atlasLoader.ts';
import { LEAF_FRAMES, type LeafFrame } from './leafAtlasData.ts';
import { drawSheet } from './sheetBake.ts';

export const DEFAULT_SPRITE_LEAVES = true;

type SetName = 'green' | 'warm' | 'big';
const BY_SET: Record<SetName, string[]> = { green: [], warm: [], big: [] };
for (const [k, f] of Object.entries(LEAF_FRAMES)) BY_SET[f.set].push(k);

/** how the falling leaves of a world are mixed (shares add up to 1), and how many of the 30 motes are big drifters */
const MIX: Record<number, { green: number; warm: number; big: number }> = {
  1: { green: 0.8, warm: 0.1, big: 0.1 },
  7: { green: 0.26, warm: 0.66, big: 0.08 },
};

let enabled: boolean | null = null;
function isEnabled(): boolean {
  if (enabled !== null) return enabled;
  let v = DEFAULT_SPRITE_LEAVES;
  try {
    const q = new URLSearchParams(location.search).get('leaves');
    if (q === 'sprite') v = true;
    else if (q === 'classic') v = false;
    else if (localStorage.getItem('sloth_leaves') === 'classic') v = false;
  } catch {
    /* no window or storage: keep the default */
  }
  enabled = v;
  return v;
}

let atlas: HTMLImageElement | null = null;
let ready = false;
/** the leaves' sheet (every stage's falling leaves: stagePreload.ts gets it ready before a stage starts) */
export const LEAVES_URL = new URL('../assets/flora/leaves-atlas.webp', import.meta.url).href;
function load() {
  if (atlas || typeof Image === 'undefined') return;
  const img = new Image();
  atlas = img;
  trackAtlas(img, LEAVES_URL, () => { ready = true; }, () => { atlas = null; });
}
/** start loading the leaves' sheet (when the painted leaves are on); whether they are */
export function warmLeaves(): boolean {
  if (!isEnabled()) return false;
  load();
  return true;
}

/** which leaf a mote is (stable for the mote), given its random number c */
export function leafFor(world: number, c: number): { key: string; big: boolean } {
  const mix = MIX[world] ?? MIX[1];
  const u = (c % 1000) / 1000;
  const set: SetName = u < mix.big ? 'big' : u < mix.big + mix.warm ? 'warm' : 'green';
  const list = BY_SET[set].length ? BY_SET[set] : BY_SET.green;
  return { key: list[Math.floor(c / 7) % list.length], big: set === 'big' };
}

/**
 * draws mote `m` at (x, y): a leaf that tumbles (spins slowly while flipping over as it falls).
 * `vs` is the view scale (vh / 720). Returns false when painted leaves are off or not loaded yet.
 */
export function drawPaintedLeaf(
  ctx: CanvasRenderingContext2D, world: number, m: { s: number; p: number; c: number }, x: number, y: number, time: number, vs: number, alpha: number,
): boolean {
  if (!isEnabled()) return false;
  load();
  if (!ready || !atlas) return false;
  const { key, big } = leafFor(world, m.c);
  const f: LeafFrame | undefined = LEAF_FRAMES[key];
  if (!f) return false;
  const size = (big ? 24 + m.s * 14 : 10 + m.s * 8) * vs;
  const k = size / Math.max(f.w, f.h);
  const flip = 0.4 + 0.6 * Math.abs(Math.cos(time * (big ? 0.5 : 0.9) * m.s + m.p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.7 * m.s + m.p) * 0.9 + m.p);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha * (big ? 0.88 : 0.95);
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, atlas, f.x, f.y, f.w, f.h, (-f.w * k) / 2, (-f.h * k) / 2, f.w * k, f.h * k);
  ctx.restore();
  return true;
}

/**
 * The painted leaf Pokey floats on for Leaf Glide (a broad leaf from the leaf sheet, lying flat under his feet).
 * (x, y) is where his feet are; `open` is 0 (gone) .. 1 (spread). Returns false until the sheet has loaded, so the caller can draw a plain leaf instead.
 */
export function drawGlideSprite(ctx: CanvasRenderingContext2D, x: number, y: number, open: number, time: number, lean: number, alpha: number): boolean {
  load();
  if (!ready || !atlas) return false;
  const f = LEAF_FRAMES.big_C09_0;
  if (!f) return false;
  const w = 58;
  const k = w / f.w;
  ctx.save();
  ctx.translate(x, y + 1);
  // the painted leaf runs a little downhill; tip it level so he stands on it
  ctx.rotate(-0.42 + Math.sin(time * 6) * 0.05 + lean * 0.1);
  ctx.scale(open, 0.55 + 0.45 * open);
  ctx.globalAlpha = alpha * Math.min(1, open * 1.6);
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, atlas, f.x, f.y, f.w, f.h, (-f.w * k) / 2, (-f.h * k) / 2, f.w * k, f.h * k);
  ctx.restore();
  return true;
}

/** his own glide leaf held over his head, broad and level (World 5's tea falls on it, ENG-W5G): its middle at (x, y), `w` px across, `open` 0..1 */
export function drawLeafOver(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, open: number, tilt: number): boolean {
  load();
  const f = LEAF_FRAMES.big_C09_0;
  if (!ready || !atlas || !f) return false;
  const k = w / f.w;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.42 + tilt);
  ctx.scale(open, 0.5 + 0.5 * open);
  ctx.imageSmoothingQuality = 'high';
  drawSheet(ctx, atlas, f.x, f.y, f.w, f.h, (-f.w * k) / 2, (-f.h * k) / 2, f.w * k, f.h * k);
  ctx.restore();
  return true;
}

/**
 * One small painted leaf flying loose (a double jump's burst, a knocked-out creature's leaves): from the `set`'s leaves, picked by `c`,
 * `size` px across, turned `rot` and flipped over by `flip` (1 face on, 0 edge on). False until the sheet has loaded.
 */
export function drawLeafBit(ctx: CanvasRenderingContext2D, set: 'green' | 'warm', c: number, x: number, y: number, size: number, rot: number, flip: number, alpha: number): boolean {
  load();
  if (!ready || !atlas) return false;
  const list = BY_SET[set].length ? BY_SET[set] : BY_SET.green;
  const f = LEAF_FRAMES[list[Math.floor(Math.abs(c) * 1000) % list.length]];
  if (!f) return false;
  const k = size / Math.max(f.w, f.h);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(Math.max(0.15, Math.abs(flip)), 1);
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  drawSheet(ctx, atlas, f.x, f.y, f.w, f.h, (-f.w * k) / 2, (-f.h * k) / 2, f.w * k, f.h * k);
  ctx.restore();
  return true;
}

/** (ENG-W5E) one painted leaf of the sheet by its name, its middle at (x, y), drawn w x h (h 0: the painting's own shape); false until the sheet has loaded */
export function drawLeafPiece(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number, o: { rot?: number; alpha?: number; flip?: boolean } = {}): boolean {
  load();
  const f = LEAF_FRAMES[key];
  if (!ready || !atlas || !f) return false;
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  const tall = h || (w * f.h) / f.w;
  drawSheet(ctx, atlas, f.x, f.y, f.w, f.h, -w / 2, -tall / 2, w, tall);
  ctx.restore();
  return true;
}
