/**
 * w5MoonArt — the moonflower's own sheet (ENG-W5T, 12-23): open and shut, drawn again LARGE from the one small painting of it (tools/art/
 * w5moonflower/moonflower.py), so the great one in 5-8 is crisp at 370 x 420 and its rim is whole. 1200 x 952, 61 KB; 4.6 MB decoded. It loads with
 * a stage that has a moonflower (stageManifest.ts 'moonflower') and is let go by the next one that has none (dropMoonflower).
 */
import { releaseSheets, trackAtlas } from './atlasLoader.ts';

export const MOONFLOWER_URL = new URL('../assets/w5moon/moonflower.webp', import.meta.url).href;
/** where each is on the sheet */
export const MOONFLOWER = { open: { x: 0, y: 0, w: 882, h: 952 }, bud: { x: 890, y: 0, w: 310, h: 950 } } as const;
let img: HTMLImageElement | null = null, ready = false;
const gone = new Set<() => void>();
/** what is made from it is let go with it */
export const onMoonflowerGone = (f: () => void): void => void gone.add(f);
export function moonflowerReady(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = (img = new Image());
    trackAtlas(im, MOONFLOWER_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; for (const f of gone) f(); });
  }
  return ready;
}
export const moonflowerSheet = (): HTMLImageElement | null => (ready ? img : null);
/** a stage with no moonflower starts */
export const dropMoonflower = (): void => void (img && releaseSheets([MOONFLOWER_URL]));
