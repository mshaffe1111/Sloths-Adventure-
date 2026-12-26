/**
 * mossArt — 4-7's painted moss slide (ENG-47B; the lead's Hugging Face cut, reference/art/hf789/cut/47, sizes.json there; catalog rows
 * w4-47#*). Every file is at 2x world (Pokey 89 world tall standing):
 *   - 'crust'     THE WET-MOSS CRUST: a band 512 x 48 world that tiles left-right; its top edge is the surface he slides on (the moss's
 *                 ragged top lies MOSS_ART_FIT.crustTop under the picture's top on average), rock with moss drips at its foot. Drawn
 *                 SHEARED along the run (verticals stay vertical): pieces/mossPiece.ts
 *   - 'top'       THE MOSS TOP: a mossy slab 160 x 96 world whose right end tips over; at a run's ground end where a floor tips into it
 *   - 'dip'       THE MOSS DIP: a mossy slab 256 x 80 world with standing water in it; at a valley's foot and on a rest pool
 *   - 'lip'       THE MOSS LIP: an up-ramp 192 x 112 world ending in a cut rock face with water dripping off; at a lip, its corner on the
 *                 run's end (mirrored for a left end)
 *   - 'slide'     POKEY SLIDING: 4 cells of 100 x 100 world (slide, slide-b the wobble, lean, flung), his contact point at (50, 95) in each
 *   - 'surprised' the slide cell with a surprised face, same cell and contact point (his first slide)
 * Each is drawn from its own picture at its world size, never a shape. A piece that fails to load stays undrawn (the moss piece then
 * draws nothing for it: the stage stays playable, the surface is in the data).
 */
const U = (n: string) => new URL(`../assets/w4-47/${n}`, import.meta.url).href;

export type MossPic = 'crust' | 'top' | 'dip' | 'lip' | 'slide' | 'surprised';
/** each picture's drawn size (world px: its file at 2x) */
export const MOSS_ART: Record<MossPic, { w: number; h: number }> = {
  crust: { w: 512, h: 48 }, top: { w: 160, h: 96 }, dip: { w: 256, h: 80 }, lip: { w: 192, h: 112 }, slide: { w: 400, h: 100 },
  surprised: { w: 100, h: 100 },
};
/**
 * Where each picture meets the surface (world px, read from the pictures' own alpha, ENG-47B):
 *   crustTop  the crust's moss top lies this far under the picture's top, on average along a repeat (its ragged top runs 0-12)
 *   topY      the moss top's walking line under its picture's top (18-22 along its flat; its right end tips down from x 140)
 *   dipY      the dip's mossy top under its picture's top at its middle (31; its ends fall away to 57 at the left)
 *   lipY      the lip's flat top under its picture's top (25, x 108-168), its corner (the top's right end over the face) at x 172
 *   cell      Pokey's cell and his contact point in it (feet on the surface)
 */
export const MOSS_ART_FIT = {
  crustTop: 6,
  topY: 19, topEdge: 140,
  dipY: 31,
  lipY: 25, lipCorner: 172, lipFlat0: 108,
  cell: { w: 100, h: 100, cx: 50, cy: 95 },
} as const;
/** the slide sheet's cells, left to right */
export const SLIDE_CELLS = ['slide', 'slide-b', 'lean', 'flung'] as const;
export type SlideCell = (typeof SLIDE_CELLS)[number] | 'surprised';

const FILES: Record<MossPic, string> = {
  crust: 'crust.webp', top: 'moss-top.webp', dip: 'moss-dip.webp', lip: 'moss-lip.webp', slide: 'pk-slide.webp', surprised: 'pk-surprised.webp',
};
/**
 * Each ground piece's SOFT EDGES, as shares of its picture (0..1): `foot` the alpha falls from 1 at this height to 0 at its bottom, and
 * `left` / `right` it rises from 0 at that side to 1 this far in. They lie over the rock body (the gorge rock drawn first), so the piece's
 * own rock melts into it: cut straight, each ended in a hard ruler line over the rock and read as a box pasted on (ENG-47B's first stills,
 * 4-95 rest and rise). Baked once as the picture loads (never per frame)
 */
/**
 * The crust baked this much darker (a share of black laid over its own pixels, its alpha kept): the painting's lime outshone World 4's
 * greens; the lead picked 15% darker over the painting as cut (stills/sendbacks/crust-pick-*.jpg, 12-19 1:47 PM), the hue kept so the
 * slide still reads from far
 */
export const CRUST_DARKEN = 0.15;
export const MOSS_SOFT: Partial<Record<MossPic, { foot: number; left?: number; right?: number }>> = {
  crust: { foot: 0.55 },
  top: { foot: 0.4, left: 0.3 },
  dip: { foot: 0.45, left: 0.12, right: 0.12 },
  lip: { foot: 0.75, left: 0.68 },
};
/** a loaded picture, softened where MOSS_SOFT says: what is drawn, and its size in px */
export interface MossSrc { img: CanvasImageSource; w: number; h: number }
const pics: Partial<Record<MossPic, MossSrc>> = {};
let started = false;

/**
 * The picture baked into a canvas its own size (decoded once: drawn turned and scaled every frame straight from the WebP, his slide
 * sheet cost ~2.4 ms a frame in the canvas's restore on the real page, ENG-47B's profile of 4-95), with its soft edges (MOSS_SOFT) baked
 * in where it has them; the picture as it is where no canvas can be made
 */
function soften(img: HTMLImageElement, k: MossPic): MossSrc {
  const w = img.naturalWidth, h = img.naturalHeight, soft = MOSS_SOFT[k];
  if (typeof document === 'undefined') return { img, w, h };
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return { img, w, h };
  g.drawImage(img, 0, 0);
  if (k === 'crust') {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(0,0,0,${CRUST_DARKEN})`;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  if (!soft) return { img: c, w, h };
  g.globalCompositeOperation = 'destination-in';
  const fade = (x0: number, y0: number, x1: number, y1: number, a0: number, a1: number) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, `rgba(0,0,0,${a0})`);
    gr.addColorStop(1, `rgba(0,0,0,${a1})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  };
  fade(0, soft.foot * h, 0, h, 1, 0);
  if (soft.left) fade(0, 0, soft.left * w, 0, 0, 1);
  if (soft.right) fade(w - soft.right * w, 0, w, 0, 1, 0);
  return { img: c, w, h };
}

/** start loading the moss pictures (once) */
export function warmMossArt(): void {
  if (typeof Image !== 'undefined' && !rockBStarted) {
    rockBStarted = true;
    const img = new Image();
    img.onload = () => { rockB = img; };
    img.src = ROCK_B_URL;
  }
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const [k, f] of Object.entries(FILES) as Array<[MossPic, string]>) {
    const img = new Image();
    img.onload = () => { pics[k] = soften(img, k); };
    img.src = U(f);
  }
}

/**
 * The moss rock's SECOND take (the lead's re-cut, reference/art/hf41/cut/gorge-face-b2.webp at 3cf890c2a; sizes.json "gorge-face-b2"):
 * the same size as 4-1's gorge face (512 x 1024 world), its own left and right edges the face's, so it sits between two face tiles on
 * both sides (never beside itself across) and wraps top to bottom with itself. Loaded as the face is (a plain picture, no copy), only
 * where a moss run is (warmMossArt), so 4-1 never loads it
 */
const ROCK_B_URL = new URL('../assets/w4-41/gorge-face-b2.webp', import.meta.url).href;
let rockB: HTMLImageElement | null = null;
let rockBStarted = false;
/** the second rock take once it has loaded, else null (the first take stands in) */
export function mossRockB(): HTMLImageElement | null {
  return rockB;
}

/** a picture once it has loaded (softened), else null */
export function mossPic(k: MossPic): MossSrc | null {
  return pics[k] ?? null;
}

/**
 * Pokey on the moss, from the slide sheet: the cell `cell` with his contact point at (x, y), turned by `a` (radians, the slope under him,
 * y down) and facing `facing`. False when the sheet has not loaded (the caller draws the standard hero instead).
 */
export function drawSlidePokey(ctx: CanvasRenderingContext2D, cell: SlideCell, x: number, y: number, a: number, facing: number): boolean {
  const pic = mossPic(cell === 'surprised' ? 'surprised' : 'slide');
  if (!pic) return false;
  const C = MOSS_ART_FIT.cell;
  const i = cell === 'surprised' ? 0 : SLIDE_CELLS.indexOf(cell);
  const fw = pic.w / (cell === 'surprised' ? 1 : SLIDE_CELLS.length);
  ctx.save();
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(pic.img, i * fw, 0, fw, pic.h, -C.cx, -C.cy, C.w, C.h);
  ctx.restore();
  return true;
}
