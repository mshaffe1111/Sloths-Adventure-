/**
 * pictureHold — NOTHING OPENS ON A GRAY BOX (the lead, 12-24: 7-10's three small guards stood as flat gray squares on a cold start, and on a slow net the whole room did). A figure whose
 * picture is not in yet is drawn as its plain stand-in, or not at all. The title card used to wait READY_MS for the pictures and then open whatever was missing; now it stays up while any picture the
 * stage has asked for is still on its way (stageReady.ts), so no level opens half painted. It asks the engine, not the figure: every sheet that goes through atlasLoader.ts, and every plain
 * picture made (`new Image()`) from the moment the stage is built until it opens. PICTURES_MS is the end of it: a phone with no line at all must still open.
 */
import { failingSheets, forgetFails, pendingSheets } from './atlasLoader.ts';
import { cardDown, isGone } from './notThere.ts'; // (ENG-W6LEAF)

/** the most the card waits for pictures after its ordinary wait, in ALL of one stage's start, however often it is asked (ms; the lead, 12-24) */
export const PICTURES_MS = 30000;
/** not one picture has come in for so long (ms): the line is dead, whatever it says, and the card lets go. One that failed and is asked for again is no sign of life (DIRECT-65) */
export const SILENT_MS = 20000;
/** a sheet that has failed this often is not coming (the file is gone, or there is no line): the card stops waiting for it (atlasLoader.ts asks again every 4 s) */
export const FAILS = 3;

/** pictures that have come in since the watch began */
let arrived = 0;
let made: Set<HTMLImageElement> | null = null, plain: typeof Image | null = null, waits = false;
/** what of PICTURES_MS this stage's start has left */
let left = PICTURES_MS;
/** told once, when what the stage opens with is in (or given up): the line is free for its music (App.tsx, audio/line.ts) */
let told: (() => void) | null = null;
const tell = () => { const f = told; told = null; f?.(); };
/** the card is up for pictures only (ScreenVeil.tsx: its own limit waits with it): from the first wait of a start till the stage opens, for between its waits it bakes what came, and a card that opened
 *  there showed a picture that did not answer his thumb (REL-52) */
export const waitsForPictures = (): boolean => waits;

/** a stage is about to be built: note every picture made from here on, until what this gives back is called (it opens; a later stage's watch is not ended by an earlier one's) */
export function watchPictures(): () => void {
  tell();
  const mine = (made = new Set<HTMLImageElement>());
  forgetFails(); left = PICTURES_MS; waits = false; arrived = 0;
  if (!plain && typeof Image !== 'undefined') {
    const Plain = (plain = Image);
    globalThis.Image = class extends Plain { constructor(w?: number, h?: number) { super(w, h); made?.add(this); } };
  }
  return () => {
    if (made !== mine) return;
    cardDown(); // (notThere.ts, ENG-W6LEAF)
    tell();
    if (plain) globalThis.Image = plain;
    plain = made = null; waits = false;
  };
}
/** what comes between that wait and the last one: the first view's forest (stageReady.ts FOREST_MS), and 3 s of building the level: the whole stays the card's 32 s */
const FIRST_VIEW = 7000;
/** the files it opens with are being fetched in their order (nextFiles.ts openFirst): the card waits for them too, and what that took is off the limit */
export function cardWaits(): (ms: number) => void { waits = true; return (ms) => { left = Math.max(1500, left - ms - FIRST_VIEW); if (ms < 500) waits = false; }; }
/** call this once, when what the start now watched opens with is in, given up, or no longer watched */
export function whenPicturesIn(f: () => void): void { tell(); told = f; }
/** how much of what this start has asked for is in, 0 to 1 (the title card's ring, ScreenVeil.tsx) */
export const openingShare = (): number | null => { const late = picturesLate(); return made && arrived + late > 0 ? arrived / (arrived + late) : null; };
/** are pictures still on their way: how many, by both counts (a sheet is a plain picture too), 0 when none is */
export function picturesLate(): number {
  let n = 0;
  if (made) for (const im of made) { if (im.complete) { made.delete(im); if (im.naturalWidth > 0) arrived++; } else if (im.src) n++; }
  return n + pendingSheets().length + failingSheets(FAILS).filter((u) => !isGone(u)).length; // (one the server says is not there is not on its way: notThere.ts)
}

/**
 * Waits until no picture is on its way, or `ms` is up, or play has begun (`live`). `frame` draws the opening frame under the card: a picture asks for the next one (a sheet that failed is asked for
 * again by the draw, and what a figure stands on is asked for once the figure is there), so a frame that asks for nothing new is the end. False: it opens with something missing. What it waited is
 * taken off what a second call may wait: one wait for one start; and there is no second on a line that has just been given up.
 */
export async function picturesIn(frame: () => void, live: () => boolean, ms = left, now: () => number = () => performance.now(), sleep: (ms: number) => Promise<void> = (t) => new Promise((r) => { setTimeout(r, t); })): Promise<boolean> {
  if (!picturesLate()) { tell(); return true; }
  const from = now(), until = from + ms;
  let again = now() + 1000, had = arrived, came = from;
  try {
    for (;;) {
      if (live()) return false;
      if (picturesLate()) {
        if (arrived !== had) { had = arrived; came = now(); }
        if (now() - came >= SILENT_MS) { left = 0; return false; }
        if (now() >= until) return false;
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
  } finally { left = Math.max(0, left - (now() - from)); tell(); }
}
