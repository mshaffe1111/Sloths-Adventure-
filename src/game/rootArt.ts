/**
 * rootArt — 3-7's painted roots (ENG-37A; the lead's Hugging Face cut, reference/art/hf37/cut, README there; catalog rows w3-37#*):
 *   - 'roll'    the let-down root ROLLED: a bundle of root tied with cord (~70 world px wide), lying on the roof ledge's lip
 *   - 'strand'  the let-down root HANGING: a climbable root, its TRUNK ~28 world px wide (the picture drawn 88 wide: its trunk is
 *               about 41 of its 130 px, the leaves stand out past it; drawn 28 wide the root read as a thin line, the lead 12-11), its tied knot at the top; the top (CAP of the picture)
 *               is drawn once at the tie and the rest of it repeats down its length (never stretched: the bark would smear)
 *   - 'knot'    the hub's ROOT KNOT: a great knot of roots on the cave floor (~700 world px wide), a landmark seen from below and from
 *               the roof (backdrop.ts kind 'rootKnot')
 * Each is baked ONCE (the roll and the strand at twice their drawn size: a sharp phone; the knot at its own pixels, which are its world
 * size), never the cut scaled every frame. A piece that fails to load stays undrawn.
 */
const U = (n: string) => new URL(`../assets/w3-37/${n}`, import.meta.url).href;

export type RootPiece = 'roll' | 'strand' | 'knot';
/** each piece's drawn width (world px); its height keeps the picture's shape */
export const ROOT_ART: Record<RootPiece, { w: number }> = { roll: { w: 70 }, strand: { w: 88 }, knot: { w: 700 } };
/** the strand's tie: the top share of its picture, drawn once; the rest repeats down the root */
export const STRAND_CAP = 0.12;
/** the knot's foot: the row of its height that stands on the floor line (its roots' spread on the ground) */
export const KNOT_FOOT = 0.94;
/** the knot's world size (its picture is 705 x 640: drawn at its own shape, ROOT_ART.knot.w wide) */
export const KNOT_SIZE = { w: 700, h: Math.round((700 * 640) / 705) } as const;

const URLS: Record<RootPiece, string> = { roll: U('root-roll.webp'), strand: U('root-strand.webp'), knot: U('root-knot.webp') };
const baked: Partial<Record<RootPiece, HTMLCanvasElement>> = {};
let started = false;

/** load and bake every piece (once a page) */
export function warmRootArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[RootPiece, string]>) {
    const img = new Image();
    img.onload = () => {
      const scale = k === 'knot' ? 1 : 2;
      const w = Math.round(ROOT_ART[k].w * scale);
      const h = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      baked[k] = c;
    };
    img.src = url;
  }
}

/** a piece's baked picture, or null while it loads (or headless) */
export const rootArt = (k: RootPiece): HTMLCanvasElement | null => baked[k] ?? null;

/** the drawn height of a piece at its drawn width (world px), once loaded */
export const rootArtH = (k: RootPiece): number => {
  const c = baked[k];
  return c ? (c.height / c.width) * ROOT_ART[k].w : 0;
};
