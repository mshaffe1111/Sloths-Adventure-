/**
 * giantArt — loads the painted walking giant's pictures (giantArtData.ts: its body frames, its four lower legs, lying asleep, the mud
 * wall whole and broken, its ring and its print) the way every painted sheet loads (atlasLoader.ts trackAtlas: decoded before it counts
 * as ready, retried on a failed fetch, let go when play moves to another world). The stage's preload asks for them all before it
 * starts (stageSheets.ts 'giant'), so the first frame it shows is painted.
 *
 * Until a picture has loaded nothing is drawn in its place (no stand-in shapes: gaitDraw.ts draws only what is painted).
 * `paintGiantForTest` hands the drawer stand-in picture objects of the real sizes, so the tests can measure where it paints.
 */
import { trackAtlas } from './atlasLoader.ts';
import { GIANT_URLS } from './giantArtData.ts';

/** a loaded picture: anything drawImage takes that knows its size */
export type GiantPic = CanvasImageSource & { width: number; height: number };

const pics = new Map<string, GiantPic>();
const asked = new Set<string>();
let test: ((url: string) => GiantPic | null) | null = null;

function load(url: string) {
  if (asked.has(url) || typeof Image === 'undefined') return;
  asked.add(url);
  const im = new Image();
  trackAtlas(
    im,
    url,
    () => { pics.set(url, im); },
    () => { asked.delete(url); },
    () => { pics.delete(url); asked.delete(url); },
  );
}

/** start loading every picture of the set; whether they have all loaded */
export function giantArtReady(): boolean {
  if (test) return true;
  for (const u of GIANT_URLS) load(u);
  return GIANT_URLS.every((u) => pics.has(u));
}

/** one picture of the set, or null while it loads (starts the load) */
export function giantPic(url: string): GiantPic | null {
  if (test) return test(url);
  const p = pics.get(url);
  if (!p) load(url);
  return p ?? null;
}

/** (tests) draw with these pictures instead of loading any: `make` gives the stand-in object for a url, null to draw nothing */
export function paintGiantForTest(make: ((url: string) => GiantPic | null) | null): void {
  test = make;
}
