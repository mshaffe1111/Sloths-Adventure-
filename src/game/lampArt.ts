/**
 * lampArt — the painted pieces of Dot's carried light (ENG-36L; the lead's Hugging Face cut, reference/art/hf36/cut, README there):
 *   - 'rim'     glowing rim moss: a pit's lip, its glowing top edge how a pit shows ahead in the dark (~30 world px tall, tiles)
 *   - 'crumble' a crumbling shelf, its glowing cracks painted in (~50 world px thick at ~290 long)
 *   - 'worm'    the glowworm on Dot's back (~18 world px long; drawn on her sprite, DotGuide.tsx, its tail light the lamp's warm glow)
 * The two drawn in the world are baked ONCE to twice their drawn height (a sharp phone, never the big cut scaled every frame).
 */
const U = (n: string) => new URL(`../assets/w3-36/${n}`, import.meta.url).href;

export type LampPiece = 'rim' | 'crumble';
/** each piece's drawn height (world px), and where its walkable top sits under the picture's top (px of that height) */
export const LAMP_ART: Record<LampPiece, { h: number; top: number }> = {
  rim: { h: 30, top: 6 },
  crumble: { h: 50, top: 6 },
};
const URLS: Record<LampPiece, string> = { rim: U('rim-moss.webp'), crumble: U('crumble-shelf.webp') };
/** the glowworm's picture, for Dot's sprite */
export const GLOWWORM_URL = U('glowworm.webp');

const baked: Partial<Record<LampPiece, HTMLCanvasElement>> = {};
let started = false;

/** load and bake every piece (once a page; a piece that fails to load stays undrawn) */
export function warmLampArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[LampPiece, string]>) {
    const img = new Image();
    img.onload = () => {
      const h = LAMP_ART[k].h * 2;
      const w = Math.max(1, Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      baked[k] = c;
    };
    img.src = url;
  }
}

/** a piece's baked picture (twice its drawn size), or null while it loads */
export const lampArt = (k: LampPiece): HTMLCanvasElement | null => baked[k] ?? null;
