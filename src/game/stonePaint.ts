/**
 * stonePaint — World 7's stone faces out of the wall's own painted stone (ART-W6's stone-faces.webp, 34 parts in one picture; how it was made: reference/art/w7-paint on t-art-w6). A
 * piece asks for it as its stage is built: the title card waits for it with every other sheet (atlasLoader.ts, stageReady.ts), and the parts are baked under the card.
 */
import { trackAtlas } from './atlasLoader.ts';
import { awaitParts, dropParts, paintParts } from './greatStoneBirdArt.ts';
import AT from '../assets/w7/stone-faces.json' with { type: 'json' };

export const STONE_FACES_URL = new URL('../assets/w7/stone-faces.webp', import.meta.url).href;
export const STONE_FACES = AT as unknown as Record<string, number[]>;
let im: HTMLImageElement | null = null;
/** asked by every draw too: whatever let it go, it comes back */
export function loadStonePaint(): void {
  if (im || typeof Image === 'undefined') return;
  const img = (im = new Image());
  awaitParts(STONE_FACES);
  // (it does not come: the drawn ones stand in at once, and it is asked for again; let go of with its world)
  img.addEventListener('error', () => awaitParts(STONE_FACES, false));
  trackAtlas(img, STONE_FACES_URL, () => paintParts(img, STONE_FACES), () => { im = null; }, () => { im = null; dropParts(STONE_FACES); });
}
