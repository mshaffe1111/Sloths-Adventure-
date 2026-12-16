/**
 * diveArt — 4-6's paintings for THE DIVE PASS (ENG-46A; the lead's Hugging Face cut, reference/art/hf46/cut and its README and
 * sizes.json; catalog rows w4-46#wake-tile, #wake-crown, #lane-tile, #tallfall, #dive-tuck, #dive-plunge, #dive-pullup, #dive-flap).
 * Each file is 2x its world size. pieces/divePiece.ts draws them:
 *   - the WAKE: `wakeTile` repeats straight up the column (seamless top to bottom), scaled to the column's width; `wakeCrown` on its top;
 *   - her LANE (her told line, the mist parting): `laneTile` repeats along her line, turned to it, scaled to the line's width;
 *   - the TALL FALL: one back-layer picture behind the ground, not in play (a dive row's `fall`);
 *   - HER DIVE: `tuck` (faces down-LEFT), `plunge` (head down: a true stoop, turned to her line), `pullup` and `flap` (face RIGHT),
 *     flipped by her way, centred on her hit body, each at its world size (about 2x Pokey's 89 px on its long side).
 * Drawn from the pictures only, never a shape; until a picture has loaded it is not drawn. Pure of stages.
 */
const URL_OF = {
  wakeTile: new URL('../assets/w4-46/wake-tile.webp', import.meta.url).href,
  wakeCrown: new URL('../assets/w4-46/wake-crown.webp', import.meta.url).href,
  laneTile: new URL('../assets/w4-46/lane-tile.webp', import.meta.url).href,
  tallfall: new URL('../assets/w4-46/tallfall.webp', import.meta.url).href,
  tuck: new URL('../assets/w4-46/dive-tuck.webp', import.meta.url).href,
  plunge: new URL('../assets/w4-46/dive-plunge.webp', import.meta.url).href,
  pullup: new URL('../assets/w4-46/dive-pullup.webp', import.meta.url).href,
  flap: new URL('../assets/w4-46/dive-flap.webp', import.meta.url).href,
} as const;

export type DivePic = keyof typeof URL_OF;

/** each picture's world size (px): half its pixels exactly (sizes.json "world", which rounds) */
export const DIVE_ART: Record<DivePic, { w: number; h: number }> = {
  wakeTile: { w: 200, h: 400 },
  wakeCrown: { w: 200, h: 150 },
  laneTile: { w: 160, h: 400 },
  tallfall: { w: 600, h: 1076 },
  tuck: { w: 180, h: 178.5 },
  plunge: { w: 123.5, h: 180 },
  pullup: { w: 175.5, h: 180 },
  flap: { w: 162, h: 180 },
};

const pics: Partial<Record<DivePic, HTMLImageElement>> = {};
let started = false;

/** load the pictures (once a page) */
export function warmDiveArt(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(URL_OF) as DivePic[]) {
    const img = new Image();
    img.onload = () => { pics[k] = img; };
    img.src = URL_OF[k];
  }
}

/** a picture once it has loaded, else null */
export function divePic(k: DivePic): HTMLImageElement | null {
  return pics[k] ?? null;
}
