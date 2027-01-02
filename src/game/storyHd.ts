/**
 * The story's own paintings of Pokey, Meeca and Dot (2026-10-29, Matt: the story's figures were the soft first concept art next to the
 * game): every frame a story shows of them, repainted on their character models on Hugging Face at HD times the old frame's size
 * (tools/art/storyart). Each set is a few pages (src/assets/story/hd/<set>-<n>.webp) and a table (storyHdData_<set>.ts); a frame is its
 * old rect times HD, grown by `m` px all round, so the old anchors (feet, head) still say where it hangs. The pages load with a story and
 * are let go when it closes (they are only ever drawn in a story).
 */
import { stopLoad, trackAtlas } from './atlasLoader.ts';

export interface HdFrame { p: number; x: number; y: number; w: number; h: number; m: number }

// (under the test runner there is no bundler and so no glob: the call throws and there are no pictures, as paintedBackdrops.ts)
let files: Record<string, string> = {};
try {
  files = import.meta.glob('../assets/story/hd/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  files = {};
}
const imgs = new Map<string, HTMLImageElement | null>();
const ready = new Set<string>();

function page(key: string): HTMLImageElement | null {
  if (!imgs.has(key)) {
    const url = files[`../assets/story/hd/${key}.webp`];
    if (!url || typeof Image === 'undefined') return null;
    const img = new Image(); img.fetchPriority = 'high'; // (a picture made by hand is low, and the music, which is fetched, went before the people: ENG-W6LEAF, 1-1)
    imgs.set(key, img);
    trackAtlas(img, url, () => { ready.add(key); }, () => { imgs.delete(key); ready.delete(key); });
  }
  return ready.has(key) ? imgs.get(key) ?? null : null;
}

/** the name of the page a frame is on: `pokey-2` (ENG-W6LEAF, 1-1: a story asks page by page for what it shows, storyCast.ts) */
export const hdKey = (set: string, f: HdFrame): string => `${set}-${f.p}`;
/** the address of a page, by its name */
export const hdUrl = (key: string): string | undefined => files[`../assets/story/hd/${key}.webp`];
/** this page is in; asks for nothing */
export const hdIn = (key: string): boolean => ready.has(key);
/** these pages have all loaded; those that have not are fetched (cheap to call again) */
export function hdReady(keys: readonly string[]): boolean {
  let ok = true;
  for (const k of keys) ok = !!page(k) && ok;
  return ok;
}
/** the loaded page a frame is on, or null */
export function hdPage(set: string, f: HdFrame): HTMLImageElement | null {
  return page(hdKey(set, f));
}
/** the page a frame is on if it has already loaded, else null: never starts a load (for code also run in play, where these pages must
 *  not be fetched: paintedBoss.ts) */
export function hdLoaded(set: string, f: HdFrame): HTMLImageElement | null {
  const key = hdKey(set, f);
  return ready.has(key) ? imgs.get(key) ?? null : null;
}
/** a story has closed: let the pages go (they load again, from the offline cache, for the next one) */
export function releaseHd() {
  for (const im of imgs.values()) stopLoad(im);
  imgs.clear();
  ready.clear();
}
