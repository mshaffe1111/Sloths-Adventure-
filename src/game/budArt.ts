/**
 * budArt — 4-3's painted patience pieces (ENG-43A-art; the lead's Hugging Face cut, reference/art/hf43/cut, its sizes.json; catalog rows
 * w4-43#*), drawn by w4Play.ts drawBud for a patience spot of kind 'bud' (patience.ts). All eight are painted (spec-43e's open buds 12-15):
 *   - 'budClosed' / 'budOpen'      the small bud, one Pokey tall, sitting on its pad near its far end (`BUD_IN`: beside him as he waits on
 *                                  the pad, never a halo behind his head, as its foot at the pad's middle drew it, 12-15 stills), CLOSED,
 *                                  then OPEN as he waits: the two cross-fade as it opens; dimmed in shade (it will not open now)
 *   - 'pad'                        the pad he stands on and rides up (spec-43p): stretched in x to the spot's width + 20, its y kept; his
 *                                  walk line PAD_WALK under its top; no bob or tilt, it only lifts; over the stalk, under the bud
 *   - 'budStalk'                   the stalk under a lifted pad, from the pad down to where it grew: stretched in y, its top tucked under
 *                                  the pad's centre
 *   - 'greatClosed' / 'greatOpen'  the great bud, two Pokeys tall, standing over the shrine's way, cross-fading open; the shrine opens with
 *                                  it, and the bloom gives way to the shrine's light (W4Play.drawOverShrine)
 *   - 'leafClosed' / 'leafOpen'    Meeca's broad leaf beside him, ROLLED on its curled stalk, then OPEN with her folded note tied on it: the
 *                                  two shapes differ, so it swaps across the middle of its opening ('swap'), never two leaves at once
 * Each is drawn from its own picture at its world size (sizes.json "world"; the files are 2x), never a shape, never a tint, looked up by
 * its inventory id (`BUD_ART[k].inv`, the catalog row), its stem's foot (`foot`, measured on the cut) on the spot it grows from, so a closed
 * and an open picture line up as they cross-fade. A stage that holds a bud asks for them before its first frame (stageManifest.ts 'w4-43',
 * stagePreload.ts); a piece not in yet, or that fails to load, stays undrawn (nothing in its place but the pad he stands on).
 */
import type { PatienceSpot, PatienceState } from './patience.ts';
import { trackAtlas } from './atlasLoader.ts';

const U = (n: string) => new URL(`../assets/w4-43/${n}`, import.meta.url).href;

export type BudPiece = 'budClosed' | 'budOpen' | 'pad' | 'budStalk' | 'greatClosed' | 'greatOpen' | 'leafClosed' | 'leafOpen';
/**
 * each piece's inventory id (catalog row), its file, its drawn size (world px: half the file's, sizes.json "world"; Pokey stands 89) and
 * its stem's foot (file px from the left: the middle of its lowest row of stem, measured on the cut; the open leaf's stalk is at its far
 * left)
 */
export const BUD_ART: Record<BudPiece, { inv: string; w: number; h: number; file: string; foot: number }> = {
  budClosed: { inv: 'w4-43#bud-closed', w: 96, h: 89, file: 'bud-closed.webp', foot: 101.5 },
  budOpen: { inv: 'w4-43#bud-open', w: 96, h: 83.5, file: 'bud-open.webp', foot: 101.5 },
  pad: { inv: 'w4-43#pad', w: 150, h: 32.5, file: 'pad.webp', foot: 150 },
  budStalk: { inv: 'w4-43#bud-stalk', w: 44, h: 120, file: 'bud-stalk.webp', foot: 45.5 },
  greatClosed: { inv: 'w4-43#great-closed', w: 126, h: 178, file: 'great-closed.webp', foot: 126 },
  greatOpen: { inv: 'w4-43#great-open', w: 179, h: 177, file: 'great-open.webp', foot: 182 },
  leafClosed: { inv: 'w4-43#leaf-closed', w: 90, h: 88, file: 'leaf-closed.webp', foot: 89.5 },
  leafOpen: { inv: 'w4-43#leaf-open', w: 150, h: 99, file: 'leaf-open.webp', foot: 5 },
};
/** every file, for the preload (stagePreload.ts 'w4-43') */
export const BUD_URLS: readonly string[] = (Object.keys(BUD_ART) as BudPiece[]).map((k) => U(BUD_ART[k].file));

/** how far past the stand's far end Meeca's leaf stands (world px): beside him, never behind him (its note shows) */
export const LEAF_BESIDE = 40;
/** how far in from its pad's far end (x1, the face it lifts him up) the small bud's foot stands (world px): beside him, not behind him */
export const BUD_IN = 10;
/** his walk line on the pad, under the pad's top edge (world px: the painted top's middle; its catalog row's walk_y is 2x this) */
export const PAD_WALK = 12;
/** the pad runs this far past each end of its spot (world px): it is drawn the spot's width + 2 PAD_OVER wide */
export const PAD_OVER = 10;

/**
 * a spot's look: its closed and open pictures, where it stands, how far it sways (radians, about its foot), and how the two pictures
 * blend as it opens (budFade): 'over' for a closed and an open picture of one shape on one foot, 'swap' for two shapes (the leaf)
 */
const LOOKS = {
  bud: { closed: 'budClosed', open: 'budOpen', at: 'pad', sway: 0.035, blend: 'over' },
  great: { closed: 'greatClosed', open: 'greatOpen', at: 'far', sway: 0.015, blend: 'over' },
  leaf: { closed: 'leafClosed', open: 'leafOpen', at: 'beside', sway: 0.025, blend: 'swap' },
} as const;
export type BudBlend = 'over' | 'swap';

/**
 * What a bud spot draws in its state (pure: the tests read it): its closed and open pictures and how far it has opened (`fade`, 0 closed
 * .. 1 open), where it stands (on its pad's middle, at the stand's far end over the shrine's way, or beside the stand), its sway, and
 * whether its stalk shows (a pad lifted off the ground it grew from)
 */
export function budLook(s: PatienceSpot, st: PatienceState): { closed: BudPiece; open: BudPiece; fade: number; at: 'pad' | 'far' | 'beside'; sway: number; blend: BudBlend; stalk: boolean } {
  const l = LOOKS[s.look ?? 'bud'];
  return { closed: l.closed, open: l.open, fade: Math.max(0, Math.min(1, st.level)), at: l.at, sway: l.sway, blend: l.blend, stalk: (s.look ?? 'bud') === 'bud' && st.lift > 0 };
}

/**
 * The cross-fade, closed to open as it opens (each alpha 0..1; 0 is not drawn). 'over': the open picture comes in over the closed one in
 * the first half, the closed one goes out under it in the second, so a bud is never see-through on the way. 'swap' (two shapes): the
 * closed one goes out as the open one comes in, across the middle 30% only, so there are never two whole leaves at once
 */
export const budFade = (fade: number, blend: BudBlend = 'over'): { closed: number; open: number } => {
  if (blend === 'swap') {
    const k = Math.max(0, Math.min(1, (fade - 0.35) / 0.3));
    return { closed: 1 - k, open: k };
  }
  return { closed: Math.min(1, 2 * (1 - fade)), open: Math.min(1, 2 * fade) };
};

const pics: Partial<Record<BudPiece, HTMLImageElement>> = {};
let started = false;

/** start loading the pieces (once; stagePreload.ts 'w4-43', and W4Play for a stage with a bud); the draw calls below draw nothing until
 *  each is in (loaded and decoded: atlasLoader.ts). A World 4 piece: let go when play moves to another world, loaded again on return */
export function budArtLoad(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(BUD_ART) as BudPiece[]) {
    const im = new Image();
    trackAtlas(im, U(BUD_ART[k].file), () => { pics[k] = im; }, () => { started = false; }, () => { delete pics[k]; started = false; });
  }
}

/** is a piece's picture in? (asking starts the loads) */
export function budArtReady(k: BudPiece): boolean {
  budArtLoad();
  return !!pics[k];
}

/**
 * Draw a piece at its world size with its stem's foot at (x, bottom); `h` stretches it to another height (the stalk), `rot` leans it about
 * its foot, `alpha` dims it. False (nothing drawn) until its picture has loaded
 */
export function drawBudArt(ctx: CanvasRenderingContext2D, k: BudPiece, x: number, bottom: number, o: { h?: number; rot?: number; alpha?: number } = {}): boolean {
  if (!budArtReady(k)) return false;
  const a = BUD_ART[k];
  const h = o.h ?? a.h;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, bottom);
  if (o.rot) ctx.rotate(o.rot);
  ctx.drawImage(pics[k]!, -a.foot / 2, -h, a.w, h);
  ctx.restore();
  return true;
}

/**
 * Draw the pad he stands on, its middle at x and his walk line on `walkY`: stretched in x to `width` (the spot's width + 2 PAD_OVER), its
 * height kept; `alpha` dims it with its bud in shade (one plant in one light: the lead 12-15). False (nothing drawn) until its picture
 * has loaded
 */
export function drawBudPad(ctx: CanvasRenderingContext2D, x: number, walkY: number, width: number, alpha = 1): boolean {
  if (!budArtReady('pad')) return false;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(pics.pad!, x - width / 2, walkY - PAD_WALK, width, BUD_ART.pad.h);
  ctx.restore();
  return true;
}
