/**
 * pictureHold — NOTHING OPENS ON A GRAY BOX (the lead, 2:21 PM ET 12-24: 7-10's three small guards stood as flat gray squares on a cold start, and on a slow net the whole room did). A figure whose
 * picture is not in yet is drawn as its plain stand-in, or not at all. The title card used to wait READY_MS for the pictures and then open whatever was missing; now it stays up while any picture the
 * stage has asked for is still on its way (stageReady.ts), so no level opens half painted. It asks the engine, not the figure: every sheet that goes through atlasLoader.ts, and every plain
 * picture made (`new Image()`) from the moment the stage is built until it opens. PICTURES_MS is the end of it: a phone with no line at all must still open.
 */
import { failingSheets, forgetFails, pendingSheets } from './atlasLoader.ts';

/** the most the card waits for pictures after its ordinary wait (ms) */
export const PICTURES_MS = 60000;
/** nothing at all has come in for so long (ms): the line is dead, whatever it says, and the card lets go */
export const SILENT_MS = 20000;
/** a sheet that has failed this often is not coming (the file is gone, or there is no line): the card stops waiting for it (atlasLoader.ts asks again every 4 s) */
export const FAILS = 3;

/** pictures that have come in since the watch began */
let arrived = 0;
let made: Set<HTMLImageElement> | null = null, plain: typeof Image | null = null, waits = false;
/** the card is up for pictures only (ScreenVeil.tsx: its own limit waits with it) */
export const waitsForPictures = (): boolean => waits;

/** a stage is about to be built: note every picture made from here on, until what this gives back is called (it opens; a later stage's watch is not ended by an earlier one's) */
export function watchPictures(): () => void {
  const mine = (made = new Set<HTMLImageElement>());
  forgetFails();
  if (!plain && typeof Image !== 'undefined') {
    const Plain = (plain = Image);
    globalThis.Image = class extends Plain { constructor(w?: number, h?: number) { super(w, h); made?.add(this); } };
  }
  return () => {
    if (made !== mine) return;
    if (plain) globalThis.Image = plain;
    plain = made = null;
  };
}
/** are pictures still on their way: how many, by both counts (a sheet is a plain picture too), 0 when none is */
export function picturesLate(): number {
  let n = 0;
  if (made) for (const im of made) { if (im.complete) { made.delete(im); if (im.naturalWidth > 0) arrived++; } else if (im.src) n++; }
  return n + pendingSheets().length + failingSheets(FAILS).length;
}

/**
 * Waits until no picture is on its way, or `ms` is up, or play has begun (`live`). `frame` draws the opening frame under the card: a picture asks for the next one (a sheet that failed is asked for
 * again by the draw, and what a figure stands on is asked for once the figure is there), so a frame that asks for nothing new is the end. False: it opens with something missing.
 * `until`: the end of it, on `now`'s clock, one for the whole of a stage's waits (it waits twice: each with a minute of its own held the card for two on a dead line).
 */
export async function picturesIn(frame: () => void, live: () => boolean, until: number, now: () => number = () => performance.now(), sleep: (ms: number) => Promise<void> = (t) => new Promise((r) => { setTimeout(r, t); })): Promise<boolean> {
  if (!picturesLate()) return true;
  let again = now() + 1000, had = arrived, came = now();
  try {
    for (;;) {
      if (live()) return false;
      if (picturesLate()) {
        // (one more really in: the line is alive. One that failed and is asked for again is no sign of that)
        if (arrived !== had) { had = arrived; came = now(); }
        if (now() >= until || now() - came >= SILENT_MS) return false;
        waits = true;
        await sleep(50);
        if (now() >= again) { frame(); again = now() + 1000; }
        continue;
      }
      // (all in: a moment for each to be cut and marked, then once more from the top)
      await sleep(30);
      if (live()) return false;
      frame();
      if (!picturesLate()) return true;
    }
  } finally { waits = false; }
}
