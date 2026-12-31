/**
 * w810FaceArt — Worlds 8-10's bank faces set with pieces painted into each world's own soil (hf-art-ground 2026-10-30, the W8-10
 * inventory: their tall faces were one plain texture, where World 6 has roots in its soil and World 7 statues): World 8's hollows,
 * glowing fungus and roots, World 9's ember veins, obsidian and fossils, World 10's rusted porthole, old shield and ringed boulder (the masonry
 * block went, 2026-10-30: its square read as a pasted tile). Each was
 * painted on Hugging Face into a square of the world's own soil and feathered out to nothing at its edges (tools/art/hfground/
 * packface810b.py), so it sinks into the face with no pasted edge. One piece every FACE_EVERY units or so along a bank, chosen by its
 * spot (the same bank always looks the same), whole inside the bank, under the floor's top band.
 *
 * Drawn inside the ground's own pass (protoArt.ts, beside World 7's drawW7Face), which the ground's squares bake: nothing here is drawn
 * live per frame. drawW810Face does nothing until the sheet has loaded (its arrival re-bakes the squares, atlasLoader's sheet epoch).
 */
import { skinDark, skinVeins } from './sheetSkin.ts';
import { trackAtlas } from './atlasLoader.ts';
import { FACE810_FRAMES, FACE810_STONES, FACE810_URL } from './w810FaceData.ts';
import { isLean } from './lean.ts';
import type { Platform } from './types.ts';

/** about how far apart the pieces stand along a bank, how far under the floor's top the face starts, and how wide a piece is drawn */
const FACE_EVERY = 640;
const FACE_TOP = 70;
const FACE_W = 190;
/** how far in from a bank's ends a piece keeps */
const EDGE = 40;

let img: HTMLImageElement | null = null;
let ready = false;
/** start the sheet loading; true once it is in */
export function w810FaceReady(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, FACE810_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready && !!img;
}

/** World 9's bones and skull (the third of its four) are a shell and a fern's print on the levels laid new (the lead, 12-25; reference/art/w9-ember/fossil.py): a picture of its own, till it is in nothing */
const BONES = 2, FOSSIL_URL = new URL('../assets/w9/w9-fossil.webp', import.meta.url).href;
let fossil: HTMLImageElement | null = null, dug = false;
function fossilReady(): boolean {
  if (!fossil && typeof Image !== 'undefined') { const im = (fossil = new Image()); trackAtlas(im, FOSSIL_URL, () => { dug = true; }, () => { fossil = null; }, () => { fossil = null; dug = false; }); }
  return dug && !!fossil;
}

const hash01 = (x: number, salt: number): number => {
  const s = Math.sin(x * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** the pieces set into one bank's face (world `w`, 8-10) between view.x0 and view.x1; `_bottom` unused (the soil runs on down) */
export function drawW810Face(ctx: CanvasRenderingContext2D, w: number, p: Platform, _bottom: number, view?: { x0: number; x1: number }) {
  if (skinDark()) return; // (they glow: none in a level that wears its own colours, but 9-6's ash field, on World 9's own rock; sheetSkin.ts)
  const frames = FACE810_FRAMES[w];
  if (!frames?.length || p.width < FACE_W + 2 * EDGE || !w810FaceReady()) return;
  // (placed from the bank's top alone: the soil runs on down out of sight, and `bottom` is only where the square being painted ends, so
  // a piece placed by it moved, or went, from one square to the next and showed cut off at a square's edge)
  const top = p.y + FACE_TOP, lean9 = w === 9 && isLean(), shell = lean9 && fossilReady(); // (asked for at the first bank, so it is in long before he comes to it)
  // (9-6, held upright, is half a picture of one black wall (the lead, 12-29): there they stand closer, and in rows further down)
  const deep = skinVeins(), every = deep ? 430 : FACE_EVERY;
  for (let row = 0; row < (deep ? 4 : 1); row++) for (let sx = p.x + EDGE + (row % 2) * 170; sx + FACE_W <= p.x + p.width - EDGE; sx += every) {
    if (row && row * 215 + FACE_TOP + FACE_W + 60 > p.height) break;
    const at = Math.round(sx) + row * 977;
    // (one slot in three left bare, so the pieces never run like a pattern along a long bank)
    if (hash01(at, 3) < 0.33) continue;
    const x = Math.min(p.x + p.width - EDGE - FACE_W, sx + hash01(at, 5) * Math.max(0, every - FACE_W - 2 * EDGE));
    if (view && (x > view.x1 + 40 || x + FACE_W < view.x0 - 40)) continue;
    const n = Math.floor(hash01(at, 7) * frames.length) % frames.length, f = frames[n], old = lean9 && n === BONES;
    if (old && !shell) continue;
    const y = top + row * 215 + hash01(at, 11) * 60;
    ctx.save();
    ctx.translate(x + FACE_W / 2, y);
    if (hash01(at, 9) < 0.5) ctx.scale(-1, 1);
    if (old) ctx.drawImage(fossil!, -FACE_W / 2, 0, FACE_W, FACE_W);
    else ctx.drawImage(img!, f.x, f.y, f.w, f.h, -FACE_W / 2, 0, FACE_W, (FACE_W * f.h) / f.w);
    ctx.restore();
  }
}

/**
 * World 8's rounded mossy stones on a ledge's top (envKit.ts paintDecorAt, its 'w8stones' slot; painted on Hugging Face, on the same
 * sheet): `width` units wide, standing on y. False (the slot falls back to the shared decoration) until the sheet is in.
 */
export function drawW8Stones(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, flip: boolean, pick: number): boolean {
  if (!FACE810_STONES.length || !w810FaceReady()) return false;
  const f = FACE810_STONES[Math.floor(pick * FACE810_STONES.length) % FACE810_STONES.length];
  const h = (width * f.h) / f.w;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img!, f.x, f.y, f.w, f.h, -width / 2, -h, width, h);
  ctx.restore();
  return true;
}
/** one of World 9's glowing pieces for a rock that a piece paints itself (9-7's mountain, bentPaint.ts): number `n`, its top's middle at x, y */
export function drawVein(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, flip: boolean) {
  const frames = FACE810_FRAMES[9], live = frames.filter((_, i) => i !== BONES), f = live[n % live.length];
  if (!w810FaceReady()) return;
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(img!, f.x, f.y, f.w, f.h, -FACE_W / 2, 0, FACE_W, (FACE_W * f.h) / f.w); ctx.restore();
}
