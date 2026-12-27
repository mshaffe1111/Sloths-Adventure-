/**
 * [ENG-W6MUD] meecaUnder: what lies under Meeca in the title's clips. The cutting took the whites of the eyes, the headband's stripe, the bib
 * and the toe caps for paper, and the forest shone through them (the lead's order, 12-25). The clips are left as they are: their patches
 * are a small sheet of their own (under-meeca.webp, made by reference/art/fur-fill/title.py), drawn into the frame's own cell just before
 * the frame. Until it is in, the frame is drawn as it is.
 */
import type { ClipFrame } from './clipPlayer.ts';
import { MEECA_UNDER, type UnderPatch } from './meecaUnderData.ts';
import { MEECA_CAST, PAIR_LAUGH } from './titleCast.ts';

export const MEECA_UNDER_URL = new URL('../../assets/title/under-meeca.webp', import.meta.url).href;
/** each clip's frame, by the frame itself (the casts' own objects) */
export const UNDER_OF = new Map<ClipFrame, readonly UnderPatch[]>([
  ...MEECA_CAST.clips.idle.frames.map((f, i) => [f, MEECA_UNDER.idle[i]] as const),
  ...MEECA_CAST.clips.wave.frames.map((f, i) => [f, MEECA_UNDER.wave[i]] as const),
  ...PAIR_LAUGH.clip.frames.map((f, i) => [f, MEECA_UNDER.pair[i]] as const),
]);

let pic: HTMLImageElement | null = null, ready = false;
/** fetch the sheet (once): a plain small picture (1024 x 467), asked for with the idles */
export function wantMeecaUnder(): void {
  if (pic || typeof Image === 'undefined') return;
  const im = (pic = new Image());
  im.onload = () => { if (pic === im) ready = true; };
  im.onerror = () => { if (pic === im) pic = null; };
  im.decoding = 'async';
  im.src = MEECA_UNDER_URL;
}
/** let go with the pair's sheets as a stage starts (TitleScene.tsx letTitleGo) */
export function letMeecaUnderGo(): void {
  pic = null;
  ready = false;
}
export const meecaUnderIn = (): boolean => ready;
/** frame `f`'s patches, into its cell drawn from (0, 0) at its own size */
export function drawMeecaUnder(g: Pick<CanvasRenderingContext2D, 'drawImage'>, f: ClipFrame): void {
  if (ready && pic) for (const [x, y, w, h, dx, dy] of UNDER_OF.get(f) ?? []) g.drawImage(pic, x, y, w, h, dx, dy, w, h);
}
