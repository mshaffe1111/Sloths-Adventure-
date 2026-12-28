/**
 * plainSheets — the sheets a module loads as a plain picture, not through atlasLoader.ts (Pokey's moving clips, heroClips.ts; the keepsake
 * pickups, pickupSprites.ts): loaded and decoded here by their address, which the browser shares with the module's own copy, and each
 * drawn once (a few pixels, 1:1) before a stage's first frame, as atlasLoader.ts warmSheets does for the rest. Kept for the session:
 * every stage shows them, and the modules keep their own copies anyway.
 *
 * Pokey's clips are 17 sheets, 76 MB decoded: loaded as each stage started and decoded on their first draw, in the middle of play (the
 * first kick, the first teeter at a ledge). They are held by heroClips.ts itself as ImageBitmaps (heldSheet.ts): here their addresses
 * wait for and warm that very copy (heroClipAt), never a second picture of the same sheet.
 */
import { NET_ART_URLS, warmNetArt } from './netArt.ts';
import { HERO_CLIPS } from './heroClipsData.ts';
import { heroClipAt, heroClipsEnabled, heroClipUrl, LATE_CLIPS, SOON_CLIPS } from './heroClips.ts';
import { sheetSize, type HeldSheet } from './heldSheet.ts';
import { diveArtUrls } from './diveArt.ts';
import { nookArtUrls } from './nookArt.ts';

// (no bundler under the test runner: no pickups there)
let PICKUPS: string[] = [];
try {
  PICKUPS = Object.values(import.meta.glob('../assets/pickups/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>);
} catch {
  PICKUPS = [];
}

/** the addresses of the sheets these keys load as plain pictures ('hero-clips', 'pickups': stageManifest.ts ALWAYS; 'dive-art': a stage
 *  that lays dives) */
export function plainUrls(keys: readonly string[]): string[] {
  const out: string[] = [];
  if (keys.includes('hero-clips') && heroClipsEnabled() && typeof document !== 'undefined') {
    for (const n of Object.keys(HERO_CLIPS)) if (!LATE_CLIPS.includes(n) && !SOON_CLIPS.includes(n)) out.push(heroClipUrl(n));
  }
  if (keys.includes('pickups')) out.push(...PICKUPS);
  // (the painted net set, 4-5's nets: netArt.ts loads the same addresses, the browser shares them)
  if (keys.includes('nets')) {
    warmNetArt();
    out.push(...Object.values(NET_ART_URLS));
  }
  // (4-6's dive: her four frames, her lane, the wake and its crown, the tall fall: diveArt.ts, pieces/divePiece.ts)
  if (keys.includes('dive-art') && typeof document !== 'undefined') out.push(...diveArtUrls());
  // (the rest nook under a roof over a story panel: nookArt.ts, pieces/nookPiece.ts)
  if (keys.includes('nook-art') && typeof document !== 'undefined') out.push(...nookArtUrls());
  return out;
}

interface Plain {
  /** the sheet to warm: the picture loaded here, or the copy a module holds itself (a hero clip) */
  img: () => HeldSheet | null;
  done: Promise<void>;
  ok: boolean;
  warm: boolean;
}
const plain = new Map<string, Plain>();

/** load and decode these (once each); resolves when all have, or failed */
export function loadPlain(urls: readonly string[]): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  return Promise.all(urls.map(loadOne)).then(() => {});
}
function loadOne(url: string): Promise<void> {
  const hit = plain.get(url);
  if (hit) return hit.done;
  // (a hero clip: its own held copy, heroClips.ts; done when that is in, or has failed and will be asked for again)
  const clip = heroClipAt(url);
  if (clip) {
    const held: Plain = { img: clip.sheet, done: Promise.resolve(), ok: false, warm: false };
    held.done = clip.done.then(() => {
      held.ok = !!clip.sheet();
      if (!held.ok) plain.delete(url);
    });
    plain.set(url, held);
    return held.done;
  }
  const img = new Image();
  const entry: Plain = { img: () => img, done: Promise.resolve(), ok: false, warm: false };
  entry.done = new Promise<void>((res) => {
    img.onload = () => {
      const fin = () => {
        entry.ok = true;
        res();
      };
      if (typeof img.decode === 'function') img.decode().then(fin, fin);
      else fin();
    };
    // (a failed fetch: the next stage tries again, and the module draws its stand-in meanwhile, as before)
    img.onerror = () => {
      plain.delete(url);
      res();
    };
  });
  img.src = url;
  plain.set(url, entry);
  return entry.done;
}

/** draw each of these that has loaded once, a few pixels at its own size, into a corner of `ctx` (only the first time); how many */
export function warmPlain(urls: readonly string[], ctx: CanvasRenderingContext2D): number {
  let n = 0;
  for (const u of urls) {
    const e = plain.get(u);
    const im = e?.ok && !e.warm ? e.img() : null;
    if (!e || !im) continue;
    const z = sheetSize(im);
    const w = Math.min(4, z.w || 4), h = Math.min(4, z.h || 4);
    try {
      ctx.drawImage(im, 0, 0, w, h, 0, 0, w, h);
      ctx.clearRect(0, 0, w, h);
      e.warm = true;
      n++;
    } catch {
      /* not drawable: play draws it as before */
    }
  }
  return n;
}
