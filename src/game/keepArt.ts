/**
 * keepArt — 4-8's painted pieces, "Her Cliff, Floor by Floor" (ENG-48A; the lead's Hugging Face cut, reference/art/hf789/cut/48 on
 * ccr-30301e37-pzupmq fe0c2938e, its README and sizes.json one level up; catalog rows w4-48#*). They replace the stand-ins outright:
 *   - the General's collar (collarArt.ts drawCollar: at each World 4 pose's neck anchor)
 *   - the horn (w4Play.ts drawHorn: hung from a horn lookout's collar on a World 4 pose, and the fumbled horn tumbling into the mist)
 *   - the winch-gate's panel (pieces/gatePiece.ts: drawn into the gate's own block, 50 x 200, the file's own shape)
 *   - five capuchin poses, every one wearing the collar, so no collar is drawn over them: `mkBristle` (a collared lookout staring at him in
 *     the open: its fair warning), `mkDazed` (a guard knocked over, sitting dizzy where its roll stopped), `mkHornsit` (the horn lookout
 *     sitting with its horn, watching or looking away), `mkHornblow` (blowing it: the rock is called down), `mkFumble` (dropping it over the
 *     lip as he reaches the top). w4Play.ts monkeyPose picks them; the REPORT says which moment shows which.
 * Sizes: the poses are cut at one scale, matched to the capuchin in w4-props.webp, and drawn at KEEP_SCALE of their pixels (200x170 ->
 * 96x82 world px: a capuchin a little under Pokey's 89 standing height, as the World 4 poses are drawn). A stage with a collared capuchin or a
 * winch-gate asks for them before its first frame (stageManifest.ts 'w4-48', stagePreload.ts); a piece not in yet stays undrawn.
 */
import { trackAtlas } from './atlasLoader.ts';

const U = (n: string) => new URL(`../assets/w4-48/${n}`, import.meta.url).href;

export type KeepPose = 'mkBristle' | 'mkDazed' | 'mkHornsit' | 'mkHornblow' | 'mkFumble';
export type KeepPiece = KeepPose | 'collar' | 'horn' | 'gate';

/** the poses' world px per file px (one scale for all five, so a monkey keeps its size from pose to pose) */
export const KEEP_SCALE = 0.48;

/**
 * each piece's inventory id (catalog row), its file and its file size (px). A pose is drawn KEEP_SCALE of that, bottom-anchored at its
 * middle; the collar, the horn and the gate are drawn to the size their caller gives (`band`: the painted band's share of the collar's
 * width, its visible x span on the cut, 27..93 of 120; the horn's painted length is the file's whole width)
 */
export const KEEP_ART: Record<KeepPiece, { inv: string; file: string; w: number; h: number }> = {
  mkBristle: { inv: 'w4-48#mk-bristle', file: 'mk-bristle.webp', w: 200, h: 170 },
  mkDazed: { inv: 'w4-48#mk-dazed', file: 'mk-dazed.webp', w: 200, h: 170 },
  mkHornsit: { inv: 'w4-48#mk-hornsit', file: 'mk-hornsit.webp', w: 200, h: 170 },
  mkHornblow: { inv: 'w4-48#mk-hornblow', file: 'mk-hornblow.webp', w: 200, h: 170 },
  mkFumble: { inv: 'w4-48#mk-fumble', file: 'mk-fumble.webp', w: 200, h: 170 },
  collar: { inv: 'w4-48#collar', file: 'collar.webp', w: 120, h: 48 },
  horn: { inv: 'w4-48#horn', file: 'horn.webp', w: 64, h: 40 },
  gate: { inv: 'w4-48#gate', file: 'gate.webp', w: 100, h: 400 },
};
/** the collar's painted band: its share of the file's width (the rest is clear) */
export const COLLAR_BAND = 66 / 120;

/** every file, for the preload (stagePreload.ts 'w4-48') */
export const KEEP_URLS: readonly string[] = (Object.keys(KEEP_ART) as KeepPiece[]).map((k) => U(KEEP_ART[k].file));

export function isKeepPose(p: string): p is KeepPose {
  return p === 'mkBristle' || p === 'mkDazed' || p === 'mkHornsit' || p === 'mkHornblow' || p === 'mkFumble';
}

/** a pose's drawn size (world px) */
export function keepPoseSize(p: KeepPose): { w: number; h: number } {
  return { w: KEEP_ART[p].w * KEEP_SCALE, h: KEEP_ART[p].h * KEEP_SCALE };
}

const pics: Partial<Record<KeepPiece, HTMLImageElement>> = {};
let started = false;

/** start loading the pieces (once; stagePreload.ts 'w4-48'); the draws below draw nothing until each is in (atlasLoader.ts) */
export function keepArtLoad(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  for (const k of Object.keys(KEEP_ART) as KeepPiece[]) {
    const im = new Image();
    trackAtlas(im, U(KEEP_ART[k].file), () => { pics[k] = im; }, () => { started = false; }, () => { delete pics[k]; started = false; });
  }
}

/** is a piece's picture in? (asking starts the loads) */
export function keepArtReady(k: KeepPiece): boolean {
  keepArtLoad();
  return !!pics[k];
}

/** the tests set a picture straight in (a stand-in with its size), or clear them all */
export function setKeepArtForTest(k: KeepPiece | null, im: HTMLImageElement | null): void {
  if (!k) {
    for (const n of Object.keys(pics) as KeepPiece[]) delete pics[n];
    return;
  }
  if (im) pics[k] = im;
  else delete pics[k];
}

/** draw a pose at its size, its bottom middle at (x, bottom), mirrored with `flip` (the poses face right). False until it has loaded */
export function drawKeepPose(ctx: CanvasRenderingContext2D, p: KeepPose, x: number, bottom: number, flip: boolean): boolean {
  if (!keepArtReady(p)) return false;
  const { w, h } = keepPoseSize(p);
  ctx.save();
  ctx.translate(x, bottom);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(pics[p]!, -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

/**
 * draw the collar, its band `bandW` wide, centred on (0, 0) of the current transform (the caller has moved and turned it to the neck).
 * False until it has loaded
 */
export function drawKeepCollar(ctx: CanvasRenderingContext2D, bandW: number): boolean {
  if (!keepArtReady('collar')) return false;
  const w = bandW / COLLAR_BAND, h = (w * KEEP_ART.collar.h) / KEEP_ART.collar.w;
  ctx.drawImage(pics.collar!, -w / 2, -h * 0.35, w, h);
  return true;
}

/** draw the horn `len` long, centred on (0, 0) of the current transform, its bell to the right. False until it has loaded */
export function drawKeepHorn(ctx: CanvasRenderingContext2D, len: number): boolean {
  if (!keepArtReady('horn')) return false;
  const h = (len * KEEP_ART.horn.h) / KEEP_ART.horn.w;
  ctx.drawImage(pics.horn!, -len / 2, -h / 2, len, h);
  return true;
}

/** draw the gate's panel into its block (x, y, w, h: the gate's own platform). False until it has loaded */
export function drawKeepGate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): boolean {
  if (!keepArtReady('gate')) return false;
  ctx.drawImage(pics.gate!, x, y, w, h);
  return true;
}
