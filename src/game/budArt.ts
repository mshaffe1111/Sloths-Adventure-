/**
 * budArt — 4-3's painted patience pieces (ENG-43A-art; the lead's Hugging Face cut, reference/art/hf43/cut, its sizes.json; catalog rows
 * w4-43#*), drawn by w4Play.ts drawBud for a patience spot of kind 'bud' (patience.ts):
 *   - 'budClosed'    the small bud CLOSED, one Pokey tall, sitting on its pad: its stem's foot on the pad's top at the pad's middle; dimmed
 *                    in shade (it will not open now)
 *   - 'budStalk'     the stalk under a lifted pad, from the pad down to where it grew: stretched in y, centred under the pad
 *   - 'greatClosed'  the great bud CLOSED, two Pokeys tall, standing over the shrine's way (the shrine stays shut until it opens)
 *   - 'leafClosed'   Meeca's broad leaf ROLLED on its curled stalk, one Pokey tall, before he stands at it
 *   - 'leafOpen'     the same leaf OPEN with her folded note tied on it; it cross-fades from the rolled one as it opens
 * Each is drawn from its own picture at its world size (sizes.json "world"; the files are 2x), never a shape, never a tint. A piece that
 * fails to load stays undrawn (the caller draws nothing in its place but the pad he stands on).
 *
 * NOT PAINTED YET (the lead, 12-15: spec-43e is re-painting them): the bud OPEN and the great bud OPEN. Their slots are here (`OPEN_SLOTS`,
 * no file): until their pictures land, w4Play.ts drawBud keeps its code stand-in for those two states only.
 */
import type { PatienceSpot, PatienceState } from './patience.ts';

const U = (n: string) => new URL(`../assets/w4-43/${n}`, import.meta.url).href;

export type BudPiece = 'budClosed' | 'budStalk' | 'greatClosed' | 'leafClosed' | 'leafOpen';
/** the two states whose paintings are still to come (spec-43e): their code stand-in stays until then */
export type BudPending = 'budOpen' | 'greatOpen';
/** each piece's drawn size (world px: sizes.json "world"; Pokey stands 89) */
export const BUD_ART: Record<BudPiece, { w: number; h: number; file: string }> = {
  budClosed: { w: 96, h: 89, file: 'bud-closed.webp' },
  budStalk: { w: 44, h: 120, file: 'bud-stalk.webp' },
  greatClosed: { w: 126, h: 178, file: 'great-closed.webp' },
  leafClosed: { w: 90, h: 88, file: 'leaf-closed.webp' },
  leafOpen: { w: 150, h: 99, file: 'leaf-open.webp' },
};
/** the slots waiting for their paintings (no file yet): the lead's spec-43e */
export const OPEN_SLOTS: readonly BudPending[] = ['budOpen', 'greatOpen'];

/** how far past the stand's far end Meeca's leaf stands (world px): beside him, never behind him (its note shows) */
export const LEAF_BESIDE = 40;

/**
 * What a bud spot draws in its state (pure: the tests read it): its body (a painting, or a pending slot drawn by the code stand-in), the
 * leaf's two pictures and how far the open one has faded in, and whether its stalk shows (a pad lifted off the ground it grew from)
 */
export function budLook(s: PatienceSpot, st: PatienceState): { body: BudPiece | BudPending; fade?: number; stalk: boolean } {
  const open = Math.max(0, Math.min(1, st.level));
  const look = s.look ?? 'bud';
  if (look === 'leaf') return { body: open > 0 ? 'leafOpen' : 'leafClosed', ...(open > 0 ? { fade: open } : {}), stalk: false };
  if (look === 'great') return { body: open >= 1 ? 'greatOpen' : 'greatClosed', stalk: false };
  return { body: open >= 1 ? 'budOpen' : 'budClosed', stalk: st.lift > 0 };
}

const pics: Partial<Record<BudPiece, HTMLImageElement>> = {};
let started = false;

/** start loading the pieces (once); the draw calls below draw nothing until each has loaded */
export function budArtLoad(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(BUD_ART) as BudPiece[]) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { pics[k] = im; };
    im.src = U(BUD_ART[k].file);
  }
}

/** is a piece's picture in? (asking starts the loads) */
export function budArtReady(k: BudPiece): boolean {
  budArtLoad();
  return !!pics[k];
}

/**
 * Draw a piece at its world size with its bottom middle at (x, bottom); `h` stretches it to another height (the stalk), `flip` mirrors
 * it, `alpha` dims it. False (nothing drawn) until its picture has loaded
 */
export function drawBudArt(ctx: CanvasRenderingContext2D, k: BudPiece, x: number, bottom: number, o: { h?: number; flip?: boolean; alpha?: number } = {}): boolean {
  if (!budArtReady(k)) return false;
  const a = BUD_ART[k];
  const h = o.h ?? a.h;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, bottom);
  if (o.flip) ctx.scale(-1, 1);
  ctx.drawImage(pics[k]!, -a.w / 2, -h, a.w, h);
  ctx.restore();
  return true;
}
