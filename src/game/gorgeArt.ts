/**
 * gorgeArt — 4-1's painted gorge (ENG-41A; the lead's Hugging Face cut, reference/art/hf41/cut, sizes.json there; catalog rows w4-41#*):
 *   - 'face'            THE GORGE FACE: opaque cliff rock with crack lines, a tile drawn 512 x 1024 world px that repeats across AND down
 *                       (its ends cross-faded into each other). ONE take: the second (gorge-face-b) does not meet this one at its
 *                       edges, and a checker of the two showed a straight seam at every join (ENG-41A's still 1-ground, 487a882f3);
 *                       it is parked in the catalog
 *   - 'lip'             THE CUT LEDGE's LIP: the broken ledge seen from the side, drawn 738 x 140 world px, its break at the RIGHT and its
 *                       dark underside the creep's ceiling; mirrored for a break at the left
 *   - 'mist'            THE WHITE MIST: white with alpha from its brightness, drawn 1100 x 320 world px, repeating across; dense at its
 *                       foot, and solid white is filled under it (the long white nothing)
 * Each is drawn from its own picture at its world size (never a shape, never a tint). A piece that fails to load stays undrawn. Pure of
 * stages: what is drawn where is the stage's data (direct/lay.ts Beat.face, Beat.lips, Beat.mist; pieces/gorgePiece.ts).
 */
const U = (n: string) => new URL(`../assets/w4-41/${n}`, import.meta.url).href;

export type GorgePiece = 'face' | 'lip' | 'mist';
/** each piece's drawn size (world px: sizes.json "world") */
export const GORGE_ART: Record<GorgePiece, { w: number; h: number }> = {
  face: { w: 512, h: 1024 }, lip: { w: 738, h: 140 }, mist: { w: 1100, h: 320 },
};
const URLS: Record<GorgePiece, string> = { face: U('gorge-face.webp'), lip: U('ledge-lip.webp'), mist: U('mist-band.webp') };
const pics: Partial<Record<GorgePiece, HTMLImageElement>> = {};
let started = false;

/** load every piece (once a page) */
export function warmGorgeArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[GorgePiece, string]>) {
    const img = new Image();
    img.onload = () => { pics[k] = img; };
    img.src = url;
  }
}

/** a piece's picture once it has loaded, else null */
export function gorgePic(k: GorgePiece): HTMLImageElement | null {
  return pics[k] ?? null;
}
