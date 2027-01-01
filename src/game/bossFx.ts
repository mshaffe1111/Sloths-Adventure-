/**
 * The painted boss effects (src/assets/bosses/boss-fx.webp, bossFxData.ts; Hugging Face img2img with the style model, cut by
 * tools/art/hfbosses/bosscut.py): the one warning marker every boss uses (the cracked glowing ring on the ground, the "get out" arrow,
 * the "lands here" arrow, the Prowler's dash trail), each boss's own effects (Crocus Rex's flood water, piranha, mud wave and splash;
 * the Sky Sovereign's storm clouds, lightning, feather darts and gust; the Tarantula Queen's silk ball, web splat, cocoon, venom jet
 * and silk ripple) and the small touches every fight shares (the dust puff and the hit spark, AN-5).
 *
 * While the sheet loads nothing is drawn but the soft code glow under each cue, so a warning is never missing for long.
 *
 * TWO SHEETS (DIRECT-63, 12-25). The everyday touches (dust, spark, splash, feather, the wind's streak and arrow: touch-fx.webp, 138 KB) are every level's; the rest
 * (boss-fx.webp, 507 KB) only a level's that has a guardian or one of the few things that borrow its pieces (stageManifest.ts drawsBossPieces).
 */
import { skyHour } from './skyHours.ts'; // (ENG-W6A)
import { devicePx, frameCopy } from './frameCopy.ts';
import { trackAtlas } from './atlasLoader.ts';
import { BOSS_FX, type FxFrame } from './bossFxData.ts';
import { TOUCH_FX } from './touchFxData.ts';
import { drawSheet } from './sheetBake.ts';
import { glowCopies, glowScaleNow, pickGlow } from './glow.ts';

export const BOSS_FX_URL = new URL('../assets/bosses/boss-fx.webp', import.meta.url).href;
export const TOUCH_FX_URL = new URL('../assets/bosses/touch-fx.webp', import.meta.url).href;
interface Sheet { url: string; img: HTMLImageElement | null; ready: boolean }
const big: Sheet = { url: BOSS_FX_URL, img: null, ready: false }, touch: Sheet = { url: TOUCH_FX_URL, img: null, ready: false };
function load(s: Sheet) {
  if (s.img || typeof Image === 'undefined') return;
  const im = new Image();
  s.img = im;
  trackAtlas(im, s.url, () => { s.ready = true; }, () => { s.img = null; }, () => { s.img = null; s.ready = false; });
}
/** a piece's place, and the sheet it is on once that is in (asked for here if nobody has) */
const frameOf = (name: FxName): FxFrame | undefined => TOUCH_FX[name] ?? BOSS_FX[name];
function sheetOf(name: FxName): HTMLImageElement | null {
  const s = TOUCH_FX[name] ? touch : big;
  load(s);
  return s.ready ? s.img : null;
}
/** start loading the everyday touches (every stage, as it starts: the dust and sparks are everywhere) */
export function warmTouchFx() {
  load(touch);
}
/** start loading the bosses' effects (a stage that draws them: stageManifest.ts drawsBossPieces) */
export function warmBossFx() {
  load(big);
}

export type FxName = keyof typeof BOSS_FX | string;

export interface FxOpts {
  /** the drawn height; left out, it keeps the piece's own shape */
  h?: number;
  /** where (x, y) sits on the piece, as a fraction of its size (0.5, 0.5 = its middle; 0.5, 1 = the middle of its foot) */
  ax?: number;
  ay?: number;
  rot?: number;
  flipX?: boolean;
  alpha?: number;
  /** the piece re-coloured to this hue, keeping its own light and shade (made once per colour and kept): World 4's pale grey stone
   *  dust from the tan dust strip */
  recolor?: string;
  /** drawn from its own cut (fxCut: the piece alone in a canvas its own size, made before play by warmFxCuts), not from the whole sheet:
   *  the particles, drawn every frame (engine.ts drawFxParticle) */
  cut?: boolean;
}

/** one piece, `w` wide, with (x, y) at its anchor; false while the sheet loads or if the piece is missing */
export function drawFx(ctx: CanvasRenderingContext2D, name: FxName, x: number, y: number, w: number, o: FxOpts = {}): boolean {
  const f = frameOf(name);
  if (!f) return false;
  const img = sheetOf(name);
  if (!img) return false;
  const h = o.h ?? (w * f.h) / f.w;
  const ax = o.ax ?? 0.5;
  const ay = o.ay ?? 0.5;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.alpha));
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flipX) ctx.scale(-1, 1);
  const src = o.recolor ? tintedPiece(name, o.recolor, 'color') : o.cut ? fxCut(name) : null;
  if (src) {
    // (a puff drawn at a fifth of its piece: from a copy near its size, frameCopy.ts; hot tea put ten and more a frame up from the full one, toy 5-49)
    const c = frameCopy(src, { x: 0, y: 0, w: f.w, h: f.h }, Math.max(w / f.w, h / f.h) * devicePx(ctx));
    ctx.drawImage(c.img, c.x, c.y, c.w, c.h, -w * ax, -h * ay, w, h);
  }
  else drawSheet(ctx, img, f.x, f.y, f.w, f.h, -w * ax, -h * ay, w, h);
  ctx.restore();
  return true;
}

/**
 * THE PARTICLES' PIECES, CUT (ENG-SPIRE2 job 1). A dust puff or a spark drawn from a whole sheet (2048 x 2003 then) makes the graphics take the
 * whole sheet's texture for a piece 200 px square, every frame there is a particle: on the spire's toy 4-96 (headless, a software
 * renderer) the particles cost p95 +16% over a frame with none, and drawn each from its own cut the same frames were 8% faster. So each
 * piece the particles draw is cut once into a canvas its own size (fxCut), and drawn from there; the whole set is made and handed to the
 * graphics before a stage's first frame (warmFxCuts, from stageReady.ts), never on a frame of play. A fixed set: PARTICLE_PIECES, and
 * the water's two recolours of the dust frames (PARTICLE_TINTS). Made once for the game's life, kept from stage to stage.
 */
export const PARTICLE_PIECES: readonly string[] = [...Array.from({ length: 8 }, (_, i) => `dust${i}`), ...Array.from({ length: 6 }, (_, i) => `spark${i}`), 'splash', 'feather'];
/** the water particle's recolours of the dust frames (engine.ts drawFxParticle 'water'): a muddy splash and a clear one */
export const PARTICLE_TINTS = { mud: '#8a6238', clear: '#e0f2fe' } as const;
const cuts = new Map<string, HTMLCanvasElement>();
/** a piece alone in a canvas its own size (made once and kept); null while the sheet loads */
function fxCut(name: FxName): HTMLCanvasElement | null {
  const hit = cuts.get(name);
  if (hit) return hit;
  const f = frameOf(name);
  const img = f && typeof document !== 'undefined' ? sheetOf(name) : null;
  if (!f || !img) return null;
  const c = document.createElement('canvas');
  c.width = f.w;
  c.height = f.h;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  cuts.set(name, c);
  return c;
}

/** the hit spark's warm glow, painted once in halving sizes (glow.ts) */
const sparkGlows = () => glowCopies('#fff0be', 'orb', 128) as HTMLCanvasElement[];
/**
 * A hit spark's brief warm glow, `u` of the way through the spark's life (gone by 0.45), stamped. It made a round gradient every frame for
 * every spark alive: many hits at once in 10-10's third round went over the draw check's limit (12-31, ENG-W6LEAF).
 */
export function sparkGlow(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, u: number): void {
  if (u >= 0.45) return;
  const r = size * (0.5 + u);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= 0.55 * (1 - u / 0.45);
  ctx.drawImage(pickGlow(sparkGlows(), r * 2 * glowScaleNow(ctx)), x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/**
 * Every particle piece cut (PARTICLE_PIECES) and every water recolour (the dust frames in each PARTICLE_TINTS colour) made now, and each
 * drawn once into a corner of `ctx` (the game's canvas under the title card) and the corner cleared: made and handed to the graphics before
 * play. Skipped while the sheet loads (then play makes each on first use, as before). How many canvases, and their bytes (w x h x 4: every
 * cut and every recolour this module holds, the bosses' own included).
 */
export function warmFxCuts(ctx: CanvasRenderingContext2D | null): { n: number; bytes: number } {
  load(touch);
  if (!touch.ready || !touch.img) return { n: 0, bytes: fxCutBytes() };
  const made: HTMLCanvasElement[] = [];
  for (const name of PARTICLE_PIECES) {
    const c = fxCut(name);
    if (c) made.push(c);
  }
  for (const tint of Object.values(PARTICLE_TINTS)) for (let i = 0; i < 8; i++) {
    const c = tintedPiece(`dust${i}`, tint, 'color');
    if (c) made.push(c);
  }
  // (and the splash of a water that stands in an hour of its own, skyHours.ts)
  made.push(...sparkGlows());
  const hour = skyHour(), wet = hour && tintedPiece('splash', hour.clear[1], 'color');
  if (wet) made.push(wet);
  if (ctx) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const c of made) ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, 2, 2);
    ctx.clearRect(0, 0, 2, 2);
    ctx.restore();
  }
  return { n: made.length, bytes: fxCutBytes() };
}

/** the bytes of every piece cut and recoloured from the sheet so far (w x h x 4 each) */
export function fxCutBytes(): number {
  let b = 0;
  for (const c of cuts.values()) b += c.width * c.height * 4;
  for (const c of tinted.values()) b += c.width * c.height * 4;
  return b;
}

/**
 * A piece laid along a run from x0 to x1 (a strip: the flood, the dash trail, the storm bank): the piece is drawn `h` tall and repeated,
 * every other copy mirrored so the joins match, the last copy cut to length. (x0, y) is the run's left end at the piece's `ay`.
 */
export function drawFxRun(ctx: CanvasRenderingContext2D, name: FxName, x0: number, x1: number, y: number, h: number, o: { ay?: number; alpha?: number; offset?: number; recolor?: string } = {}): boolean {
  const f = frameOf(name);
  if (!f) return false;
  const img = sheetOf(name);
  if (!img) return false;
  const len = x1 - x0;
  if (len <= 0.5) return true;
  const tw = (f.w * h) / f.h;
  const top = y - h * (o.ay ?? 0.5);
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.alpha));
  ctx.beginPath();
  ctx.rect(x0, top - 2, len, h + 4);
  ctx.clip();
  const off = (((o.offset ?? 0) % (tw * 2)) + tw * 2) % (tw * 2);
  const src = o.recolor ? tintedPiece(name, o.recolor, 'color') : null;
  for (let k = 0, x = x0 - off; x < x1; k++, x += tw) {
    const flip = k % 2 === 1;
    ctx.save();
    ctx.translate(x + (flip ? tw : 0), top);
    if (flip) ctx.scale(-1, 1);
    if (src) ctx.drawImage(src, 0, 0, f.w, f.h, 0, 0, tw + 0.5, h);
    else ctx.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, tw + 0.5, h);
    ctx.restore();
  }
  ctx.restore();
  return true;
}

/** a frame of one of the painted strips (dust0..dust7, spark0..spark5) at progress u (0..1) */
export function fxFrame(base: 'dust' | 'spark', u: number): string {
  const n = base === 'dust' ? 8 : 6;
  return `${base}${Math.max(0, Math.min(n - 1, Math.floor(u * n)))}`;
}

/** a piece re-coloured once per tint (multiplied by `tint`, its own alpha kept): the pale pennant cloths take their colours this way;
 *  with `mode` 'color', `tint` sets its hue and colour while its own lightness stays (the dust re-coloured to stone) */
const tinted = new Map<string, HTMLCanvasElement>();
function tintedPiece(name: FxName, tint: string, mode: 'multiply' | 'color' = 'multiply'): HTMLCanvasElement | null {
  const key = `${name}|${tint}|${mode}`;
  const hit = tinted.get(key);
  if (hit) return hit;
  const f = frameOf(name);
  const img = f && typeof document !== 'undefined' ? sheetOf(name) : null;
  if (!f || !img) return null;
  const c = document.createElement('canvas');
  c.width = f.w;
  c.height = f.h;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  g.globalCompositeOperation = mode;
  g.fillStyle = tint;
  g.fillRect(0, 0, f.w, f.h);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  tinted.set(key, c);
  return c;
}

/**
 * A piece drawn `w` x `h` from its left middle at (x, y), cut into upright slices that each ride `wave(u)` (u = 0 at the left edge,
 * 1 at the right): a cloth streaming in the wind. `tint` multiplies its colour. False while the sheet loads.
 */
export function drawFxWave(ctx: CanvasRenderingContext2D, name: FxName, x: number, y: number, w: number, h: number, wave: (u: number) => number, tint?: string): boolean {
  const f = frameOf(name);
  if (!f) return false;
  const img = sheetOf(name);
  if (!img) return false;
  const src = tint ? tintedPiece(name, tint) : null;
  const N = 32;
  for (let i = 0; i < N; i++) {
    const u0 = i / N;
    const sw = f.w / N;
    const sx = src ? u0 * f.w : f.x + u0 * f.w;
    const sy = src ? 0 : f.y;
    const dy = wave(u0 + 0.5 / N);
    ctx.drawImage(src ?? img, sx, sy, sw + (i < N - 1 ? 1 : 0), f.h, x + u0 * w, y - h / 2 + dy, w / N + 0.6, h);
  }
  return true;
}

/**
 * A long piece laid along a path (the Sky Sovereign's screech wave along its arc): each point is [x, y, u], u being where along the
 * piece (0..1) that point takes its paint from, so a path broken into runs (where a rock shelters) still shows one wave. Each step is a
 * slice turned to the path, `thick` across. False while the sheet loads.
 */
export function drawFxAlong(ctx: CanvasRenderingContext2D, name: FxName, pts: Array<[number, number, number]>, thick: number): boolean {
  const f = frameOf(name);
  if (!f) return false;
  const img = sheetOf(name);
  if (!img) return false;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0, u0] = pts[i];
    const [x1, y1, u1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 0.5) continue;
    const a = Math.min(u0, u1);
    const sw = Math.max(1, Math.abs(u1 - u0) * f.w);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
    ctx.drawImage(img, f.x + a * f.w, f.y, sw, f.h, -0.5, -thick / 2, len + 1, thick);
    ctx.restore();
  }
  return true;
}
