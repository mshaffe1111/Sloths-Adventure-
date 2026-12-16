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

/** each picture's row in the art inventory (src/game/art/inventory.ts; CATALOG-MASTER.csv): diveArt.test reads each row and holds its
 *  file, its size and its status to the picture loaded here. (A picture's address is the bundler's, from a name in code: the game never
 *  loads the 1.8 MB cast inventory in play to find it) */
export const DIVE_INV: Record<DivePic, string> = {
  wakeTile: 'w4-46#wake-tile', wakeCrown: 'w4-46#wake-crown', laneTile: 'w4-46#lane-tile', tallfall: 'w4-46#tallfall',
  tuck: 'w4-46#dive-tuck', plunge: 'w4-46#dive-plunge', pullup: 'w4-46#dive-pullup', flap: 'w4-46#dive-flap',
};

/** every picture's address in the build: a stage that lays dives loads and decodes them before its first frame (stageManifest.ts
 *  'dive-art', plainSheets.ts), so none loads mid-play */
export const diveArtUrls = (): string[] => Object.values(URL_OF);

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

/**
 * how much of each picture's edges fades to nothing (shares of its width at each side, of its height at its top and its foot), baked once
 * when it loads (a small code touch on the painting, STAGE-RULES §4): the lane's long edges (its ends must still tile along her line),
 * and the tall fall's four sides (an opaque picture: pasted as is, it showed a hard rectangle over the stage's backdrop)
 */
export const DIVE_FADE: Partial<Record<DivePic, { x: number; top: number; foot: number }>> = {
  laneTile: { x: 0.22, top: 0, foot: 0 },
  tallfall: { x: 0.14, top: 0.12, foot: 0.16 },
};

const baked: Partial<Record<DivePic, HTMLCanvasElement>> = {};

/** the picture with its edges faded (DIVE_FADE), made once; the picture itself where no canvas can be made */
function fadedOf(k: DivePic, img: HTMLImageElement): HTMLImageElement | HTMLCanvasElement {
  const f = DIVE_FADE[k];
  if (!f || typeof document === 'undefined') return img;
  if (baked[k]) return baked[k]!;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  if (!g) return img;
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  const across = g.createLinearGradient(0, 0, c.width, 0);
  across.addColorStop(0, 'rgba(0,0,0,0)');
  across.addColorStop(f.x, 'rgba(0,0,0,1)');
  across.addColorStop(1 - f.x, 'rgba(0,0,0,1)');
  across.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = across;
  g.fillRect(0, 0, c.width, c.height);
  if (f.top || f.foot) {
    const down = g.createLinearGradient(0, 0, 0, c.height);
    down.addColorStop(0, f.top ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    down.addColorStop(Math.max(f.top, 0.0001), 'rgba(0,0,0,1)');
    down.addColorStop(Math.min(1 - f.foot, 0.9999), 'rgba(0,0,0,1)');
    down.addColorStop(1, f.foot ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    g.fillStyle = down;
    g.fillRect(0, 0, c.width, c.height);
  }
  return (baked[k] = c);
}

/** a picture once it has loaded (its edges faded where DIVE_FADE says), else null */
export function divePic(k: DivePic): HTMLImageElement | HTMLCanvasElement | null {
  const img = pics[k];
  return img ? fadedOf(k, img) : null;
}
