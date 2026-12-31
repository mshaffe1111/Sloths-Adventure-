/**
 * paintedBackdrops — the stage backgrounds painted as strips (made in Gemini from prompts written against each world's chapter),
 * used in place of the drawn layers when a world has them:
 *   far   the sky and the far distance, opaque, scrolls slowest
 *   mid   the middle distance (crags, trees, landmarks) cut out of a flat magenta, so the far strip shows through
 *   near  the low foreground just behind the ground, cut out the same way
 * Each strip is prepared by scripts/backdrop-strip.py (side panels cropped, the key colour cut out, the ends crossfaded into each other
 * by scripts/strip-seamless.py) and is repeated side by side, unflipped. Decoded, a world's strips take about 20 MB (36 MB for the wide worlds 8 and 9).
 *
 * Loading is lazy and asynchronous. Until a world's three strips have decoded, the drawn layers stand in; when they are ready,
 * the listeners are told so the scenery can rebuild. Only the last KEEP_WORLDS worlds used stay decoded (memory audit, 2026-10-25:
 * keeping every world a session visits was over 200 MB): an older world is dropped, the listeners are told the same way so the scenery
 * lets go of its strips too, and it loads again (from the offline cache) if it comes back.
 *
 * A world can paint different stages in different light (World 5: gold, dusk and twilight, two takes each, w5Backdrop.ts): the engine
 * names the stage being played (setBackdropStage) and the world's strips are that stage's set. Each set counts as one of the
 * KEEP_WORLDS kept decoded. Away from a stage (the map, the title, a story) a world shows the set the last stage used, or its plain
 * w<N>-* set.
 *
 * A stage waits for its strips before it starts (stagePreload.ts readyToStart, up to BACKDROP_WAIT_MS), and a strip set or canopy that
 * still comes in late fades in over FADE_IN_MS from the stand-in sky instead of popping in (polish report VI-3, `at` below).
 */
// (under the test runner there is no bundler and so no glob, the call throws, and no world is painted: the drawn layers are what get
// tested. The bundler replaces the call itself, so it must stay a plain call for it to be found.)
let FILES: Record<string, string> = {};
try {
  FILES = import.meta.glob('../assets/backdrops/w*-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  FILES = {};
}

/** (TEST: the strips' files, which only the bundler knows) */
export function setStripFiles(f: Record<string, string>): void {
  FILES = f;
}

import { FAR_ONLY, openingStem } from './stageBackdrops.ts';
import { readyStrip } from './stripInk.ts';
import { hasAside, unpackAside } from './stripAside.ts';

export interface PaintedSet {
  far: HTMLImageElement;
  mid: HTMLImageElement;
  /** the near strip is optional: a world can run on its far and middle strips while its near one is being remade */
  near: HTMLImageElement | null;
  /** the painted sky above the far strip (<stem>-sky.webp, tools/art/hfbatch/skygpu.py), seen only upright, where the strips are drawn
   * at the size sideways uses and the view runs taller than the far strip (scenery.ts drawStrip) */
  sky: HTMLImageElement | null;
  /** the middle strip's trunks painted on up over it (<stem>-midup.webp, tools/art/w5/trunksup.py), seen only upright (scenery.ts carryUp) */
  midup?: HTMLImageElement | null;
  /** when it finished decoding (performance.now()): the scenery fades a set in over FADE_IN_MS from then */
  at: number;
}

/** how long a stage waits for its backdrop before it starts anyway (polish report VI-3: 2.5 s; the other sheets wait 900 ms) */
export const BACKDROP_WAIT_MS = 2500;
/** a set or canopy that arrives once its picture is already on screen fades in over this long instead of popping in */
export const FADE_IN_MS = 280;
const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

type Part = keyof PaintedSet;
const PARTS: Part[] = ['far', 'mid', 'near', 'sky', 'midup'];

/** (ENG-LIGHT) sets with a far country and a sky of their own, and the trees and near strip of these: a climb's (w5LightRow.ts RISE), 5-6's tea hour, and 8-1's night with no star yet, and 8-4's still water under a sleeping wood */
export const TREES_OF: Partial<Record<string, string>> = { w5high1: 'w5twi1', w5high2: 'w5night', w5tea: 'w5dusk2', w8first: 'w8night', w8deep: 'w6night', w8rise: 'w8night' };

/** (ENG-W6LEAF) a set with one strip of its own and the rest of another's: World 9's dawn, ash and night for the levels laid new. Their middle strip's rock and trees are whole to their tops: in w9dawn's, w9ash's and w9night's they fade out (those stay, shipped levels show them). tools/art/w9/wholetops.py */
export const REST_OF: Partial<Record<string, string>> = { w9rose: 'w9dawn', w9field: 'w9ash', w9dusk: 'w9ash', w9ash2: 'w9ash', w9night2: 'w9night' };

/** one place, later (hourRow.ts): the trees and near bank of `trees`, under the far strip and sky of `sky` */
export const lateStem = (trees: string, sky: string): string => `${trees}>${sky}`;

function urlFor(stem: string, part: Part): string | null {
  const late = stem.indexOf('>');
  if (late > 0) return part === 'midup' ? null : urlFor(part === 'far' || part === 'sky' ? stem.slice(late + 1) : stem.slice(0, late), part);
  const own = FILES[`../assets/backdrops/${stem}-${part}.webp`];
  if (!own && REST_OF[stem]) return urlFor(REST_OF[stem]!, part);
  if (!own && part !== 'far' && part !== 'sky' && TREES_OF[stem]) return FILES[`../assets/backdrops/${TREES_OF[stem]}-${part}.webp`] ?? null;
  if (own || part === 'sky' || part === 'midup') return own ?? null; // (the sky goes with its own far strip, the trunks' tops with their middle one: never borrowed)
  // a far-only set (Worlds 1-4 and 6-10 through the day, stageBackdrops.ts) uses its own middle and near strips where it has them
  // (<stem>-mid / -near: hf-backdrops 2026-10-31, painted in that set's light) and borrows its world's for any it has not
  if (part !== 'far' && FAR_ONLY.includes(stem)) return FILES[`../assets/backdrops/w${worldOf(stem)}-${part}.webp`] ?? null;
  return null;
}

/** the strip set a stage plays in: its world's own (w<N>), or the stage's own light (World 5's moods, Worlds 1-4 through the day) */
export function backdropStem(world: number, stageId: string | null): string {
  const own = stageId ? openingStem(stageId) : null;
  return own && worldOf(own) === world && urlFor(own, 'far') && urlFor(own, 'mid') ? own : `w${world}`;
}

/** a set that draws its world's own middle strip (its own set, or a far-only one), so the world's canopy strips go with it */
const ownMid = (stem: string): boolean => stem === `w${worldOf(stem)}` || FAR_ONLY.includes(stem);

let stage: string | null = null;
/** the stem each world shows now: the last stage played in it picks it */
const shown = new Map<number, string>();
const stemFor = (world: number): string => shown.get(world) ?? `w${world}`;
function worldOf(stem: string): number {
  return Number(/^w(\d+)/.exec(stem)?.[1] ?? 0);
}

/**
 * A stage is starting (the engine, as it builds the stage): its world shows that stage's strips from now on. When that changes the
 * set, the listeners are told, so the scenery lets go of the old set and the new one loads (the stage's preload has usually started it).
 */
export function setBackdropStage(stageId: string | null): void {
  stage = stageId;
  // (a secret stage has no world in its number: the world of its own sky, S-1)
  const world = Number(/^(\d+)-/.exec(stageId ?? '')?.[1] ?? 0) || worldOf((stageId && openingStem(stageId)) || '');
  if (!world) return;
  const stem = backdropStem(world, stageId);
  onlyStage(stem);
  if (stemFor(world) === stem) return;
  shown.set(world, stem);
  listeners.forEach((fn) => fn(world));
}

/** the stage last named by setBackdropStage (for the tests) */
export const backdropStage = (): string | null => stage;

/** the strip set a world shows now (for the tests and the preview) */
export const shownStem = (world: number): string => stemFor(world);

/** this world has all three painted strips */
export function hasPainted(world: number): boolean {
  return !!urlFor(`w${world}`, 'far') && !!urlFor(`w${world}`, 'mid');
}

/**
 * The worlds whose strips stay decoded at once: the one being played and one more (the map or a story showing another world). This
 * counts worlds, not sets (VI-3: World 5's dusk and twilight sets each counted as a world, so the next stage's set pushed out the one
 * on screen); a world keeps at most SETS_PER_WORLD of its sets, the stage's and the one before or after it.
 */
export const KEEP_WORLDS = 2;
export const SETS_PER_WORLD = 2;
const ready = new Map<string, PaintedSet>();
const loading = new Set<string>();
const failed = new Set<string>();
const listeners = new Set<(world: number) => void>();
/** the calls waiting for a set to finish decoding (or fail) */
const settled = new Map<string, (() => void)[]>();
function settle(stem: string) {
  const w = settled.get(stem);
  settled.delete(stem);
  w?.forEach((fn) => fn());
}

export function onPaintedReady(fn: (world: number) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** each strip's file name, by its picture (stripInkData.ts's rows go by it) */
const nameOf = new WeakMap<HTMLImageElement, string>();
let names: Map<string, string> | null = null;
const urlOf = new WeakMap<HTMLImageElement, string>();
function named(im: HTMLImageElement, url: string): HTMLImageElement {
  urlOf.set(im, url);
  names ??= new Map(Object.entries(FILES).map(([f, u]) => [u, f.slice(f.lastIndexOf('/') + 1, -5)]));
  nameOf.set(im, names.get(url) ?? '');
  return im;
}
/** a strip's file in, and its picture unpacked off the main thread (stripAside.ts); where that cannot be, decoded as a picture, as before */
async function comes(im: HTMLImageElement): Promise<void> {
  const url = urlOf.get(im);
  if (url && typeof createImageBitmap === 'function') {
    if (!im.complete) await new Promise<void>((res, rej) => { im.addEventListener('load', () => res(), { once: true }); im.addEventListener('error', rej, { once: true }); });
    await unpackAside(im, url);
    if (hasAside(im)) return;
  }
  await (im.decode ? im.decode() : new Promise<void>((res, rej) => { im.onload = () => res(); im.onerror = rej; }));
}
/** the wait between two strips made ready (ms): over one screen frame at 60 Hz, so a frame of play always comes between */
const STRIP_TURN_MS = 17;
/** strips made ready one at a time, a frame of play between each that is to be unpacked here (stripInk.ts readyStrip): never a set in one block.
 *  One unpacked aside needs only its first painted row */
async function readyInTurn(imgs: readonly HTMLImageElement[]): Promise<void> {
  let first = true;
  for (const im of imgs) {
    const aside = hasAside(im);
    if (!aside && !first) await new Promise<void>((r) => { setTimeout(r, STRIP_TURN_MS); });
    readyStrip(im, nameOf.get(im) ?? '', aside);
    if (!aside) first = false;
  }
}

/** a set's pictures asked for: their files come in, and nothing is decoded until they are drawn or waited on */
const pictures = (stem: string): HTMLImageElement[] => PARTS.filter((p) => !!urlFor(stem, p)).map((p) => {
  const im = new Image();
  im.decoding = 'async';
  im.src = urlFor(stem, p)!;
  return named(im, urlFor(stem, p)!);
});
/** (ENG-LIGHT) the files of the sets a level will pass to later, in hand before he comes near them (about half a MB a set; decoded only when their
 *  turn comes, loadSet): asked for only then, on a slow line the evening came after he had walked into it */
const fetched = new Map<string, HTMLImageElement[]>();
export function fetchSets(stems: readonly string[]): void {
  for (const k of [...fetched.keys()]) if (!stems.includes(k)) fetched.delete(k);
  if (typeof Image === 'undefined') return;
  for (const s of stems) if (!fetched.has(s) && !ready.has(s) && !loading.has(s) && !failed.has(s) && urlFor(s, 'far')) fetched.set(s, pictures(s));
}
/** the sets whose files are in hand and not decoded (for the checks) */
export const fetchedSets = (): string[] => [...fetched.keys()];
function loadSet(stem: string) {
  if (ready.has(stem) || loading.has(stem) || failed.has(stem) || typeof Image === 'undefined') return;
  const world = worldOf(stem);
  loading.add(stem);
  const parts = PARTS.filter((p) => !!urlFor(stem, p));
  const imgs = fetched.get(stem) ?? pictures(stem);
  fetched.delete(stem);
  // (the trunks' tops are waited for with the rest, so an upright play never opens without them; not coming, they leave the set its strips)
  let topless = false;
  const stand = () => {
    if (coming.get(stem)?.stand !== stand) return; // (it stands already: standNow)
    coming.delete(stem);
    const at = (p: Part) => imgs[parts.indexOf(p)] ?? null;
    ready.set(stem, { far: at('far')!, mid: at('mid')!, near: at('near'), sky: at('sky'), midup: topless ? null : at('midup'), at: now() });
    listeners.forEach((fn) => fn(world));
    trim(stem);
  };
  coming.set(stem, { imgs, stand });
  Promise.all(imgs.map((im, i) => (parts[i] === 'midup' ? comes(im).catch(() => { topless = true; }) : comes(im))))
    .then(() => readyInTurn(topless ? imgs.filter((_, i) => parts[i] !== 'midup') : imgs))
    .then(stand)
    .catch(() => {
      // a strip that will not load leaves the drawn layers in place for good
      failed.add(stem);
    })
    .finally(() => {
      loading.delete(stem);
      coming.delete(stem);
      settle(stem);
    });
}
/** the sets on their way: their pictures, and what makes them stand */
const coming = new Map<string, { imgs: readonly HTMLImageElement[]; stand: () => void }>();
/**
 * This set stands from now on if its files are all in hand, unpacked or not: what is not is unpacked by the first draw that needs it, as every strip was before
 * stripAside.ts. For the end of the start card's wait: the forest a moment dearer, never an empty sky. False: a file is still on its way.
 */
export function standNow(stem: string): boolean {
  const c = coming.get(stem);
  if (c?.imgs.every((im) => im.complete && im.naturalWidth > 0)) c.stand();
  return ready.has(stem);
}
/** the first view's set stands (or never will), waited for up to `ms` more; false: its files did not come */
export async function firstViewStands(stem: string, ms: number): Promise<boolean> {
  if (typeof Image === 'undefined') return true;
  const until = now() + ms;
  loadSet(stem);
  while (!standNow(stem) && !setFailed(stem)) {
    if (now() >= until) return false;
    await new Promise<void>((r) => { setTimeout(r, 50); });
  }
  return true;
}

/**
 * Start decoding the strips a stage will play in, without showing them yet (stagePreload.ts, behind the map or the stage-cleared
 * card), so the stage does not open on a plain sky while they decode.
 */
export function preloadBackdrop(world: number, stageId: string): void {
  void backdropReady(world, stageId);
}

/** this stage is played high in the trees (1-8's long branch, the ascents), so its world's canopy strips are part of its backdrop */
export const stageUsesCanopy = (cfg: { id: string; objectiveType?: string }): boolean => cfg.id === '1-8' || cfg.objectiveType === 'ascent';

/**
 * Start decoding the strips a stage plays in (and its canopy strips when `canopy`), resolving once they are all decoded, or have failed
 * (the drawn layers stand in), or at once for a world with no painted strips. The stage waits on this before it starts (VI-3).
 */
export function backdropReady(world: number, stageId: string, canopy = false): Promise<void> {
  if (!hasPainted(world) || typeof Image === 'undefined') return Promise.resolve();
  const stem = backdropStem(world, stageId);
  loadSet(stem);
  const set = ready.has(stem) || failed.has(stem) ? Promise.resolve() : new Promise<void>((res) => settled.set(stem, [...(settled.get(stem) ?? []), res]));
  if (!canopy || !ownMid(stem)) return set;
  return set.then(() => loadCanopy(world, stem));
}

/**
 * Which decoded sets to let go: `order` is the sets from used longest ago to most recently, `keep` is never dropped. Only the
 * KEEP_WORLDS worlds used last stay, each with at most SETS_PER_WORLD sets (its oldest go first).
 */
export function setsToDrop(order: readonly string[], keep: string, keepWorlds = KEEP_WORLDS, perWorld = SETS_PER_WORLD): string[] {
  // (the set just decoded counts as the one used last)
  const left = order.includes(keep) ? [...order.filter((k) => k !== keep), keep] : [...order];
  const drop: string[] = [];
  for (const k of [...left]) {
    if (k === keep) continue;
    const worlds: number[] = [];
    for (const q of left) {
      const i = worlds.indexOf(worldOf(q));
      if (i >= 0) worlds.splice(i, 1);
      worlds.push(worldOf(q));
    }
    const w = worldOf(k);
    const oldWorld = worlds.indexOf(w) < worlds.length - keepWorlds;
    const extraSet = left.filter((q) => worldOf(q) === w).length > perWorld;
    if (!oldWorld && !extraSet) continue;
    left.splice(left.indexOf(k), 1);
    drop.push(k);
  }
  return drop;
}

const goneListeners = new Set<(set: PaintedSet) => void>();
/** told of each set let go, so what was made from it is freed with it (scenery.ts: its fitted copies, about as big again) */
export function onSetGone(fn: (set: PaintedSet) => void): () => void {
  goneListeners.add(fn);
  return () => goneListeners.delete(fn);
}
function drop(k: string): void {
  const set = ready.get(k);
  if (!set) return;
  ready.delete(k);
  const w = worldOf(k);
  if (ownMid(k) && ![...ready.keys()].some((q) => worldOf(q) === w && ownMid(q))) canopyReady.delete(w);
  if (![...ready.keys()].some((q) => worldOf(q) === w)) canopyReady.delete(-w);
  goneListeners.forEach((fn) => fn(set));
  listeners.forEach((fn) => fn(w));
}
/** a stage starts: it draws its own set and no other. The last stage's stayed beside it, with its fits about 100 MB (the menus and the
 *  stories load theirs again when they are shown, as they do the first time) */
function onlyStage(stem: string): void {
  for (const k of [...ready.keys()]) if (k !== stem) drop(k);
}

/** drop the sets setsToDrop names (the Map keeps the order of use); `keep`, the one just decoded, is never dropped */
function trim(keep: string) {
  for (const k of setsToDrop([...ready.keys()], keep)) drop(k);
}

/**
 * The painted strips for a world if they are decoded; otherwise null, and they start loading unless `load` is false (a map thumbnail
 * is baked before any strip could arrive, so it must not pull a whole world's strips in just to throw them away).
 */
export function paintedFor(world: number, load = true): PaintedSet | null {
  if (!hasPainted(world)) return null;
  const stem = stemFor(world);
  const hit = ready.get(stem);
  if (hit) {
    // most recently used goes to the end, so the oldest is the one trim() drops
    ready.delete(stem);
    ready.set(stem, hit);
    return hit;
  }
  if (load) loadSet(stem);
  return null;
}

// ---- ENG-LIGHT: a level whose light passes from one set to another by his x (w5LightRow.ts, scenery.ts setLightBackdrop)

/** one set by name, counted as used; null while it decodes (asked for now) or when it will not come (setFailed) */
export function setNamed(stem: string): PaintedSet | null {
  const hit = ready.get(stem);
  if (!hit) {
    loadSet(stem);
    return null;
  }
  ready.delete(stem);
  ready.set(stem, hit);
  return hit;
}
export const setFailed = (stem: string): boolean => failed.has(stem) || !urlFor(stem, 'far');
/** this set is decoded */
export const setIn = (stem: string): boolean => ready.has(stem);
/** resolves once these sets are decoded, or have failed */
export function setsReady(stems: readonly string[]): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  return Promise.all(stems.map((stem) => {
    loadSet(stem);
    return ready.has(stem) || setFailed(stem) ? null : new Promise<void>((res) => settled.set(stem, [...(settled.get(stem) ?? []), res]));
  })).then(() => {});
}
/** this world shows this set from now on; the caller has the strips in hand, so nobody is told to build them again */
export function showNamed(world: number, stem: string): void {
  shown.set(world, stem);
}
/** let go of every set of this world but these; the sets let go (the caller frees what it made from them) */
export function keepOnly(world: number, stems: readonly string[]): PaintedSet[] {
  const out: PaintedSet[] = [];
  for (const [k, v] of [...ready]) if (worldOf(k) === world && !stems.includes(k)) {
    ready.delete(k);
    out.push(v);
  }
  return out;
}
// ---- end ENG-LIGHT

/** the decoded strips a world shows now, without loading them or counting as a use */
export const peekPainted = (world: number): PaintedSet | null => ready.get(stemFor(world)) ?? null;

/** the worlds whose strips are decoded right now (for the tests and the memory check) */
export const decodedWorlds = (): number[] => [...new Set([...ready.keys()].map(worldOf))];

/** the strip sets decoded right now ('w4', 'w5dusk1', ...) */
export const decodedSets = (): string[] => [...ready.keys()];

// ---- the canopy strips: the same world seen from high in the trees (Matt, 2026-10-24: 1-8's chase on the long branch, and the top of
// 1-4's climb). Only the middle and near strips change; the far strip (sky and treetops) is already the view from up high.

export interface CanopySet {
  mid: HTMLImageElement;
  near: HTMLImageElement;
  /** when it finished decoding (the scenery fades it in over FADE_IN_MS) */
  at: number;
}
const canopyReady = new Map<number, CanopySet>();
const canopyLoading = new Map<number, Promise<void>>();
const canopyFailed = new Set<number>();
/** (ENG-W5C: the CROWN strips a stage asks for by its own row (DirectLayout.crown), w<world>crown-*, are kept beside a world's canopy ones under
 *  its number made negative: a world may have both, and only a stage that asks shows them) */
const canopyUrl = (key: number, part: 'mid' | 'near') => FILES[`../assets/backdrops/w${key < 0 ? `${-key}crown` : `${key}c`}-${part}.webp`] ?? null;

/** the canopy strips for a world if it has them and they are decoded; otherwise null (and they start loading) */
export function canopyFor(world: number, asked = false): CanopySet | null {
  if (asked) world = -world;
  const hit = canopyReady.get(world);
  if (hit) return hit;
  void loadCanopy(world);
  return null;
}

/** start decoding a world's canopy strips (they go with the world's own middle strip); resolves when they are in, or will not come */
function loadCanopy(world: number, stem = stemFor(Math.abs(world))): Promise<void> {
  if (canopyReady.has(world)) return Promise.resolve();
  // the canopy strips go with the world's own middle strip: none for a world whose strips were dropped, or a set with its own middle
  if (!ready.has(stem) || !(world < 0 || ownMid(stem))) return Promise.resolve();
  const mu = canopyUrl(world, 'mid'), nu = canopyUrl(world, 'near');
  if (!mu || !nu || canopyFailed.has(world) || typeof Image === 'undefined') return Promise.resolve();
  const going = canopyLoading.get(world);
  if (going) return going;
  const mid = named(new Image(), mu);
  const near = named(new Image(), nu);
  mid.decoding = 'async';
  near.decoding = 'async';
  mid.src = mu;
  near.src = nu;
  const p = Promise.all([mid, near].map(comes))
    .then(() => readyInTurn([mid, near]))
    .then(() => {
      if ([...ready.keys()].some((q) => worldOf(q) === Math.abs(world) && (world < 0 || ownMid(q)))) canopyReady.set(world, { mid, near, at: now() });
    })
    .catch(() => { canopyFailed.add(world); /* the ground strips stay */ })
    .finally(() => canopyLoading.delete(world));
  canopyLoading.set(world, p);
  return p;
}

// ---- the reveal: another world's strips seen from the top of a climb (6-8 Stilt Climb: the first sight of the ruins, World 7, at dusk)

const reveals = new Map<string, PaintedSet>();
const revealLoading = new Set<string>();
/**
 * The strips a stage reveals at its top (`far`, `mid`, `near`: strip stems, e.g. 'w7dusk-far'), decoded on their own (not one of the
 * KEEP_WORLDS sets: they are drawn over the world's own only near the top). Null until they have decoded; the first call starts them.
 */
export function revealSet(parts: { far: string; mid: string; near: string }): PaintedSet | null {
  const key = `${parts.far}|${parts.mid}|${parts.near}`;
  const hit = reveals.get(key);
  if (hit) return hit;
  if (revealLoading.has(key) || typeof Image === 'undefined') return null;
  const urls = [parts.far, parts.mid, parts.near].map((n) => FILES[`../assets/backdrops/${n}.webp`]);
  if (urls.some((u) => !u)) return null;
  // (and the far strip's own painted sky, for the upright view, when it has one)
  const skyUrl = FILES[`../assets/backdrops/${parts.far.replace(/-far$/, '-sky')}.webp`];
  if (skyUrl) urls.push(skyUrl);
  revealLoading.add(key);
  const imgs = urls.map((u) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = u!;
    return named(im, u!);
  });
  Promise.all(imgs.map(comes))
    .then(() => readyInTurn(imgs))
    .then(() => {
      reveals.set(key, { far: imgs[0], mid: imgs[1], near: imgs[2], sky: imgs[3] ?? null, at: typeof performance !== 'undefined' ? performance.now() : 0 });
    })
    .catch(() => { /* no reveal: the world's own strips stay */ })
    .finally(() => revealLoading.delete(key));
  return null;
}
