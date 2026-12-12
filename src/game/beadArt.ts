/**
 * beadArt — the glow-bead's painted picture (ENG-38A; the lead's Hugging Face cut, reference/art/hf37/cut/glow-bead.webp, README there):
 * a loose knot of glowworm thread, ~0.3 Pokey across (BEAD_ART.w world px). The picture carries no glow of its own: dim in his hands and
 * lit when it lies or flies is the engine's light (puzzleKit.ts ITEM.bead light / carried, puzzlePlay.ts lights()), not a second picture.
 * Baked ONCE to twice its drawn size (a sharp phone, never the big cut scaled every frame: PERFORMANCE-RULES §8). Catalog row
 * w3-38#glow-bead (reference/art/CATALOG-MASTER.csv).
 */
const URL_BEAD = new URL('../assets/w3-38/glow-bead.webp', import.meta.url).href;

/** the bead's drawn width (world px) and how far its picture's foot sits under the thing's bottom (it rests on its floor) */
export const BEAD_ART = { w: 26 } as const;

let baked: HTMLCanvasElement | null = null;
let started = false;

/** load and bake the picture (once a page; if it fails to load the bead is not drawn as a picture) */
export function warmBeadArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  const img = new Image();
  img.onload = () => {
    const w = BEAD_ART.w * 2;
    const h = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d')?.drawImage(img, 0, 0, w, h);
    baked = c;
  };
  img.src = URL_BEAD;
}

export const beadArtReady = (): boolean => !!baked;

/**
 * Draw the bead with its middle at (x, y), `scale` of its drawn size, turned `rot` (a rolling or flying bead spins), `alpha` (a little
 * dimmer in his hands). False when the picture is not ready (the caller draws nothing then, or its fallback).
 */
export function drawBead(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, rot = 0, alpha = 1): boolean {
  if (!baked) return false;
  const w = BEAD_ART.w * scale, h = (baked.height / baked.width) * w;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(baked, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
