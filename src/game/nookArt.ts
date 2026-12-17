/**
 * nookArt — the painted REST NOOK (ENG-46C; the lead's Hugging Face cut, reference/art/hf46c/cut; catalog row w4-46#rest-nook): a shallow
 * rock overhang with a dark, sheltered hollow behind it, drawn under a ROOF over a story panel (pieces/nookPiece.ts), so the rest reads
 * as shelter, not a slab over a wall. The file is 2x its world size. Drawn from the picture only; until it has loaded it is not drawn.
 * Pure of stages.
 */
const URL_OF = new URL('../assets/w4-46/rest-nook.webp', import.meta.url).href;

/** its row in the art inventory (src/game/art/inventory.ts; CATALOG-MASTER.csv) */
export const NOOK_INV = 'w4-46#rest-nook';

/** its world size (px): half its pixels (1400x718); where in its height (0 top, 1 foot) its sandy floor is (he stands there) and the
 *  underside of its overhang (the roof's underside sits there) */
export const NOOK_ART = { w: 700, h: 359, floor: 0.83, under: 0.42 } as const;

let pic: HTMLImageElement | null = null;
let started = false;

/** load the picture (once a page) */
export function warmNookArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  const img = new Image();
  img.onload = () => { pic = img; };
  img.src = URL_OF;
}

/** the picture, once loaded */
export const nookPic = (): HTMLImageElement | null => pic;

/** its address in the build: a stage with a nook loads and decodes it before its first frame (stageManifest.ts 'nook-art', plainSheets.ts) */
export const nookArtUrls = (): string[] => [URL_OF];
