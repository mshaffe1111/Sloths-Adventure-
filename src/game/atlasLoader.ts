import { didNotCome } from './notThere.ts'; // (ENG-W6LEAF)
import { perfNote } from './perfLog.ts';
import { recorder } from './playRecorder.ts';

/** the last picture sheet to finish loading, and when (performance.now()): the control test names it on a stall that follows */
export const lastSheet = { name: '', at: 0 };
/** counts every sheet that has finished loading: a picture baked from sheets (protoArt.ts groundChunks) is redone when it moves on */
export const sheetEpoch = { n: 0 };

/**
 * Loads a painted sprite atlas. The picture is decoded before the sprite counts as ready, so the first draw
 * never stalls on a big decode, and a failed fetch is retried a few seconds later instead of leaving the
 * creature as vector art for the whole session.
 */
export function trackAtlas(img: HTMLImageElement, url: string, onReady: () => void, onFail: () => void, forget?: () => void): void {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const entry: Held | null = forget ? { img, forget, gone: false, url } : null;
  if (entry) held.add(entry);
  const sheet: Sheet = { img, ready: false, warm: false, waiters: [], again: () => { if (entry) held.delete(entry); onFail(); } };
  sheets.set(url, sheet);
  const name = url.split('/').pop()?.split('?')[0] ?? '';
  // (sheets load the first time something draws with them: asked for in the middle of a stage, that thing is a stand-in, or nothing,
  // until the sheet arrives; the control test notes it, once per sheet per stage, as a likely flicker)
  if (recorder.on) recorder.blank(name, 'wait');
  const ready = () => {
    if (entry?.gone) return;
    if (sheet.left) { sheet.ready = true; settle(sheet); return; } // (unpacked only after its story had closed: its module has let it go and must not be told it is there)
    perfNote(`sheet ready: ${url.split('/').pop()} (${Math.round(performance.now() - t0)} ms to load and decode)`);
    // (the control test notes each sheet as it arrives, so a stall can be matched to the picture that caused it)
    lastSheet.name = name;
    lastSheet.at = performance.now();
    if (recorder.on) recorder.event('sheet', `${lastSheet.name} ${Math.round(performance.now() - t0)}ms`);
    sheet.ready = true;
    sheet.again = null; // (it would keep the sheet in memory after its frames are cut: 45 MB)
    fails.delete(url);
    sheetEpoch.n++;
    settle(sheet);
    onReady();
  };
  img.onload = () => {
    if (typeof img.decode === 'function') img.decode().then(ready, ready);
    else ready();
  };
  img.onerror = () => {
    if (entry) held.delete(entry);
    dropSheet(url, sheet);
    if (entry?.gone) return;
    fails.set(url, (fails.get(url) ?? 0) + 1);
    void didNotCome(url); // (is it not there at all, or is the line poor? notThere.ts, ENG-W6LEAF)
    if (recorder.on) recorder.blank(name, 'fail');
    setTimeout(onFail, 4000);
  };
  img.src = url;
}

/**
 * Sheets that belong to one world (its kit, props, lair, creatures, boss). Decoded, a sheet is width x height x 4 bytes (a 2048 px
 * sheet is 10 to 20 MB, the Prowler's is 46 MB), and a module that keeps its sheet forever keeps every world a session has visited:
 * over a gigabyte by the end of the game, which gets the page reloaded on a phone. A module that passes `forget` to trackAtlas has its
 * sheet let go when play moves to another world: `forget` must drop every reference the module keeps to the picture (and anything
 * built from it) and reset it to "not loaded", so the next draw that asks for it loads it again (from the offline cache), drawing the
 * stand-in meanwhile as it does while loading.
 */
interface Held {
  img: HTMLImageElement;
  forget: () => void;
  /** let go: a load still under way must not mark the module ready again */
  gone: boolean;
  url: string;
}
const held = new Set<Held>();
let heldWorld = 0;

function letGo(h: Held) {
  h.gone = true;
  h.img.onload = null;
  h.img.onerror = null;
  const sh = sheets.get(h.url);
  if (sh?.img === h.img) dropSheet(h.url, sh);
  if (h.img.complete === false) h.img.src = ''; // (still on its way: it stops there. `=== false`: a sheet cut small is a canvas by now, keepSmall)
  try {
    h.forget();
  } catch {
    /* a module that fails to reset just keeps its sheet */
  }
}

/** let go of every world sheet (the pictures are freed once nothing else holds them) */
export function releaseWorldArt(): number {
  let n = 0;
  for (const h of held) {
    letGo(h);
    n++;
  }
  held.clear();
  if (n) perfNote(`let go of ${n} sheets from the last world`);
  return n;
}

/**
 * let go of just these sheets (by address), the way a change of world does: the control test's next mix does not draw the last one's
 * creatures, and a phone kept every creature's sheets any mix had drawn (stagePreload.ts). Only while no stage draws them.
 */
export function releaseSheets(urls: Iterable<string>): number {
  const set = new Set(urls);
  let n = 0;
  for (const h of [...held]) {
    if (!set.has(h.url)) continue;
    letGo(h);
    held.delete(h);
    n++;
  }
  if (n) perfNote(`let go of ${n} sheets the next stage does not draw`);
  return n;
}

/**
 * A module has cut the few frames it needs out of its sheet into `small` (creatureAnim.ts only()): that stands here in the sheet's place, drawn
 * once as a sheet is and let go with its world, and nothing here holds the sheet itself any more.
 */
export function keepSmall(url: string, img: HTMLImageElement, small: HTMLCanvasElement): void {
  img.onload = null;
  img.onerror = null;
  const s = sheets.get(url), as = small as unknown as HTMLImageElement;
  if (s?.img === img) s.img = as;
  for (const h of held) if (h.img === img) h.img = as;
}

/** a stage is starting in `world`: when that is a different world from the last one, the old world's sheets are let go */
export function enterWorld(world: number) {
  if (heldWorld && world !== heldWorld) releaseWorldArt();
  heldWorld = world;
}

/** how many world sheets are held (for the tests) */
export const heldSheets = (): number => held.size;

/**
 * Every sheet asked for (by its address), so a stage about to start can wait for the ones it needs and have them decoded and drawn
 * once before play begins (stagePreload.ts), or, for one that arrives during play, the frame it arrives (sheetWarm.ts). A browser
 * may put off the real decode, and handing the picture to the graphics, until the first time it is drawn: on a phone that first draw
 * of a 10 to 20 MB sheet was a 376 to 472 ms freeze right as a stage began (QA's control-test logs, 2026-10-26: 'stall ... after
 * w3-props', 'after w4-props').
 */
interface Sheet {
  img: HTMLImageElement;
  ready: boolean;
  /** drawn once already (warmSheets) */
  warm: boolean;
  waiters: (() => void)[];
  /** as if it had failed: its module asks again at its next draw */
  again: (() => void) | null;
  /** its story has closed (stopLoad): the file stays for the next one, and no level draws it to warm it */
  left?: boolean;
}
const sheets = new Map<string, Sheet>();
function settle(s: Sheet) {
  const w = s.waiters;
  s.waiters = [];
  for (const f of w) f();
}
function dropSheet(url: string, s: Sheet) {
  if (sheets.get(url) === s) sheets.delete(url);
  settle(s);
}

/** whether the sheet at this address has been drawn once already (warmSheets) */
export const sheetWarm = (url: string): boolean => !!sheets.get(url)?.warm;

/** whether the sheet at this address has loaded and decoded */
export const sheetReady = (url: string): boolean => !!sheets.get(url)?.ready;

/**
 * Resolves once each of these sheets has loaded and decoded, failed, or was never asked for (its module did not start it), or after
 * `ms`, whichever is first. Resolves with how many were ready.
 */
export function whenSheetsReady(urls: readonly string[], ms: number): Promise<number> {
  return new Promise((resolve) => {
    let left = 0;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(urls.filter(sheetReady).length);
    };
    const timer = setTimeout(finish, ms);
    for (const u of urls) {
      const s = sheets.get(u);
      if (!s || s.ready) continue;
      left++;
      s.waiters.push(() => {
        if (--left <= 0) finish();
      });
    }
    if (left === 0) finish();
  });
}

/**
 * Draw each of these sheets that is ready once, at its own size, into a corner of `ctx` (then clear that corner): the browser decodes it
 * in full and hands it to the graphics now, behind a menu, instead of on the first frame of play. Only the first time for each sheet.
 * Returns how many were drawn (at most `max`).
 */
export function warmSheets(urls: readonly string[], ctx: CanvasRenderingContext2D | null, max = Infinity): number {
  if (!ctx) return 0;
  let n = 0;
  for (const u of urls) {
    if (n >= max) break;
    const s = sheets.get(u);
    if (!s || !s.ready || s.warm) continue;
    const w = Math.min(4, s.img.naturalWidth || 4), h = Math.min(4, s.img.naturalHeight || 4);
    try {
      // (1:1, a few pixels: a scaled-down draw could be served from a smaller decode, and the full-size one would still wait for play)
      ctx.drawImage(s.img, 0, 0, w, h, 0, 0, w, h);
      ctx.clearRect(0, 0, w, h);
      s.warm = true;
      n++;
    } catch {
      /* not drawable yet: play draws it as before */
    }
  }
  return n;
}

/**
 * a picture nobody wants any more: if it is still on its way it stops there (a story closed at its first picture went on fetching 6 MB of its cast, and the title card of the level behind it waited for them: DIRECT-63, 12-24).
 * One that has come keeps its file here, a few hundred KB, so that the next story has it at once on a poor line too, but no level warms it up any more: each level's start drew the whole cast of the last story once,
 * and 250 MB lay unpacked through a guardian's fight (ENG-W6LEAF, 12-30)
 */
export function stopLoad(im: HTMLImageElement | null | undefined): void {
  if (!im) return;
  if (im.complete) { for (const s of sheets.values()) if (s.img === im) s.left = s.warm = true; return; }
  im.onload = im.onerror = null;
  for (const [u, s] of sheets) if (s.img === im) dropSheet(u, s);
  im.src = '';
}

/** the sheets still on their way that `later` names step back: each stops, and its module asks for it again the next time it draws with it (a level opens on a slow line, and the map's petals and sparks stood before its floor: nextFiles.ts) */
export function putOff(later: (url: string) => boolean): number {
  let n = 0;
  for (const [url, s] of [...sheets]) {
    if (s.ready || s.img.complete !== false || !later(url)) continue;
    s.img.onload = s.img.onerror = null;
    dropSheet(url, s);
    s.img.src = '';
    s.again?.();
    n++;
  }
  return n;
}

/** every sheet asked for that has not loaded yet: what a stage about to start still waits for, whoever asked (stageReady.ts) */
export function pendingSheets(): string[] {
  const out: string[] = [];
  for (const [u, s] of sheets) if (!s.ready) out.push(u);
  return out;
}

/** the sheets that have failed and are asked for again, fewer than `most` times so far (pictureHold.ts: the title card waits for these too) */
const fails = new Map<string, number>();
export const failingSheets = (most: number): string[] => [...fails].filter(([, n]) => n < most).map(([u]) => u);
/** a stage starts: what failed in the last one is not waited for */
export const forgetFails = (): void => { fails.clear(); };

/** every sheet that has loaded and not been drawn once yet (stageReady.ts draws them all before a stage's first frame) */
export function unwarmedSheets(): string[] {
  const out: string[] = [];
  for (const [u, s] of sheets) if (s.ready && !s.warm) out.push(u);
  return out;
}
