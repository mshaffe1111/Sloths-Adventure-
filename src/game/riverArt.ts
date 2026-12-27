/**
 * riverArt — Matt's World 2 sheets (2026-10-24): the painted river (a repeating strip of water, the drifting logs, lily pads and reeds),
 * the riverbank village (round doors, windows, a sign, a mailbox, a chimney, a jetty, a washing line), the little ones and the reed cages.
 *
 * Every draw returns false until the atlas has loaded, and the caller then draws the old shapes.
 */
import { trackAtlas } from './atlasLoader.ts';
import { W2_FRAMES } from './w2PropsData.ts';
import type { Platform } from './types.ts';
import { drawW2Mend } from './w2Mend.ts';
import { endFace } from './groundPaint.ts';
import { CELS, drawCel, warmCels } from './storyCels.ts';
import { FONT_DISPLAY } from './fonts.ts';
import { drawSoilCut } from './groundPaint.ts';
import { cropToBox, vGradient } from './drawThrift.ts';
import { drawKitArt } from './puzzleArt.ts';
import { drawW2New, type W2NewPiece } from './w2NewArt.ts';
import { BARGE_DECK, drawW2Next, W2_NEXT_FRAMES } from './w2NextArt.ts';

export type W2Piece = keyof typeof W2_FRAMES;

/** the sheet's address (stagePreload.ts decodes it before a World 2 stage starts) */
export const W2_PROPS_URL = new URL('../assets/props/w2-props.webp', import.meta.url).href;
let img: HTMLImageElement | null = null;
let ready = false;
function load() {
  if (img || typeof Image === 'undefined') return;
  const im = new Image();
  img = im;
  trackAtlas(
    im,
    W2_PROPS_URL,
    () => {
      ready = true;
    },
    () => {
      img = null;
    },
    () => {
      img = null;
      ready = false;
    },
  );
}
/** whether the World 2 pieces have loaded (starts the load) */
export function riverArtReady(): boolean {
  load();
  return ready && !!img;
}

/** the World 2 pieces' sheet once it has loaded (null before): the edge marker cuts its faces from it (edgeMarker.ts) */
export function w2Sheet(): HTMLImageElement | null {
  return riverArtReady() ? img : null;
}

/** piece `n` filling the box (x, y, w, h); `flip` mirrors it */
/**
 * Pieces whose cut kept the generator's ground shadow as opaque PALE paint (a light grey oval painted on the sheet's white; BUILD-29-p:
 * the court's dais showed a near-white band under the throne that read as a hole at phone size; the throne's foot has the same strip).
 * From this share of the way down the picture, each pale, colourless pixel is re-tinted a dark shadow (shadowRetint), once, into its
 * own canvas; the painted piece above is untouched. Not a keying fringe: the band is opaque (alpha about 250), so no key removes it.
 */
/**
 * Where the throne's re-tint starts (BUILD-29-s): from just under its leaf canopy, not only at its foot. The cut left the sheet's white
 * in the holes the key could not reach (shut in by reeds): a white diamond in the crown, a white strip left of the back and a row of
 * white "teeth" under the right arm's pad, all read on the court's still at phone size, sideways. A hole's pure white goes see-through
 * (shadowRetint's alpha falls to 0 as the pixel nears white) and its grey fringe a dark gap. Measured on w2-props.webp's throne (226 x
 * 420): the canopy's last pale painted pixel is row 134, the first crown hole row 156; 0.36 starts at row 151, between them.
 */
export const THRONE_RETINT_FROM = 0.36;
export const W2_SHADOW_RETINT: Partial<Record<W2Piece, number>> = { dais: 0.58, throne: THRONE_RETINT_FROM };
/** the re-tint's pixel rule: a pale (mean over 185), colourless (spread under 35) pixel -> a dark brown shadow, as see-through as it
 *  was pale; anything else is kept (null) */
export function shadowRetint(r: number, g: number, b: number, a: number): [number, number, number, number] | null {
  const lum = (r + g + b) / 3;
  if (a < 20 || lum <= 185 || Math.max(r, g, b) - Math.min(r, g, b) >= 35) return null;
  return [34, 27, 20, Math.round(a * Math.min(0.5, ((255 - lum) / 255) * 2.4))];
}
/** the band's anti-aliased rim (BUILD-29-q: at 2x, the phone's density, a hairline light rim stayed where the pale band met the pads'
 *  dark outline: edge pixels a little darker than the band, mean 110-185, e.g. 192,188,173 under the left pad, measured): a colourless
 *  pixel of mean over 110 that TOUCHES a re-tinted one gets the same shadow; a grey pixel that touches none (painted stone) is kept */
export function shadowEdge(r: number, g: number, b: number, a: number): [number, number, number, number] | null {
  const lum = (r + g + b) / 3;
  if (a < 20 || lum <= 110 || lum > 185 || Math.max(r, g, b) - Math.min(r, g, b) >= 35) return null;
  return [34, 27, 20, Math.round(a * Math.min(0.5, ((255 - lum) / 255) * 2.4))];
}
/** the band of an RGBA picture `w` x `h` re-tinted from row `fromRow` down: every pale pixel (shadowRetint), then `rims` passes over the
 *  rim (shadowEdge, a pixel touching one already re-tinted, 8 ways); returns how many pixels changed. In place. */
export function retintBand(px: Uint8ClampedArray | Uint8Array, w: number, h: number, fromRow: number, rims = 2): number {
  const done = new Uint8Array(w * h);
  let n = 0;
  for (let k = Math.max(0, fromRow) * w; k < w * h; k++) {
    const i = k * 4;
    const t = shadowRetint(px[i], px[i + 1], px[i + 2], px[i + 3]);
    if (!t) continue;
    [px[i], px[i + 1], px[i + 2], px[i + 3]] = t;
    done[k] = 1;
    n++;
  }
  for (let pass = 0; pass < rims; pass++) {
    const add: number[] = [];
    for (let y = Math.max(0, fromRow); y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (done[k]) continue;
      let touches = false;
      for (let dy = -1; dy <= 1 && !touches; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < w && yy >= fromRow && yy < h && done[yy * w + xx] === 1) { touches = true; break; }
      }
      if (touches && shadowEdge(px[k * 4], px[k * 4 + 1], px[k * 4 + 2], px[k * 4 + 3])) add.push(k);
    }
    for (const k of add) {
      const i = k * 4;
      const t = shadowEdge(px[i], px[i + 1], px[i + 2], px[i + 3])!;
      [px[i], px[i + 1], px[i + 2], px[i + 3]] = t;
      done[k] = 1;
      n++;
    }
  }
  return n;
}
const retinted = new Map<W2Piece, HTMLCanvasElement>();
let retintedFor: HTMLImageElement | null = null;
function retintedPiece(n: W2Piece): HTMLCanvasElement | null {
  const from = W2_SHADOW_RETINT[n];
  if (from === undefined || !img || typeof document === 'undefined') return null;
  if (retintedFor !== img) {
    retinted.clear();
    retintedFor = img;
  }
  const had = retinted.get(n);
  if (had) return had;
  const f = W2_FRAMES[n];
  const cv = document.createElement('canvas');
  cv.width = f.w;
  cv.height = f.h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  if (!g) return null;
  g.drawImage(img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  try {
    const d = g.getImageData(0, 0, f.w, f.h);
    const px = d.data;
    retintBand(px, f.w, f.h, Math.floor(f.h * from));
    g.putImageData(d, 0, 0);
  } catch {
    return null;
  }
  retinted.set(n, cv);
  return cv;
}

function blit(ctx: CanvasRenderingContext2D, n: W2Piece, x: number, y: number, w: number, h: number, flip = false) {
  const f = W2_FRAMES[n];
  const rt = retintedPiece(n);
  if (!flip) {
    if (drawW2Mend(ctx, n, x, y, w, h, f.w, f.h)) return; // [ENG-W6MUD]
    if (rt) ctx.drawImage(rt, x, y, w, h);
    else ctx.drawImage(img!, f.x, f.y, f.w, f.h, x, y, w, h);
    return;
  }
  ctx.save();
  ctx.translate(x + w, y);
  ctx.scale(-1, 1);
  if (drawW2Mend(ctx, n, 0, 0, w, h, f.w, f.h)) { ctx.restore(); return; } // [ENG-W6MUD]
  if (rt) ctx.drawImage(rt, 0, 0, w, h);
  else ctx.drawImage(img!, f.x, f.y, f.w, f.h, 0, 0, w, h);
  ctx.restore();
}

/** a piece standing on the ground: `w` wide, its bottom at `bottom`, centred on `cx`. Returns its drawn height (0 before loading). */
export function drawW2Piece(ctx: CanvasRenderingContext2D, n: W2Piece, cx: number, bottom: number, w: number, flip = false, hh?: number): number {
  if (!riverArtReady()) return 0;
  const f = W2_FRAMES[n];
  const h = hh ?? (w * f.h) / f.w;
  blit(ctx, n, cx - w / 2, bottom - h, w, h, flip);
  return h;
}

/** a piece's height at width w (for placing things on it) */
export function w2Height(n: W2Piece, w: number): number {
  const f = W2_FRAMES[n];
  return (w * f.h) / f.w;
}

/** the painted water's colours: the top of the strip, and the deep water below it */
export const RIVER_DEEP = '#264247';
/**
 * how far behind a bank a river's water, bed and soil are drawn on (engine.ts drawRivers, riverUnderBanks): World 2's painted bank cliff
 * tapers in below its top by about 70 px at the foot of an upright screen, and the river stopping at the bank's edge left the backdrop
 * showing in that wedge (BUILD-24c). Twice that, for the cliffs of other banks; the bank is drawn in front and hides the rest.
 */
export const RIVER_UNDER_BANK = 140;

/**
 * The river LOOKS by kind (the lead's ruling 1, 11-15: a river that costs nothing never looks like one that costs a life). `safe`, the
 * splash-back river (RiverZone.safe: the teaching river, and every river on Easy, BUILD-21): ART-W2's shallow backwater strip (w2-1115/
 * w2-shallow, catalog row w2-1115/w2-shallow: lighter, the riverbed's stones showing), a 476 u repeat 134 u high, its depth capped at the
 * strip with the bank's earth under the bed (ART-W2's slot rule: the flat bed colour never shows). Deep water keeps the river sheet's tile.
 */
export const RIVER_LOOK = {
  safe: { url: new URL('../assets/w2-1115/w2-shallow.webp', import.meta.url).href, w: 476, h: 134, crest: 0.045 },
} as const;
/** the earth under a shallow river's bed, top to bottom (the World 2 banks' wall in shadow) */
const SAFE_EARTH = ['#5e5638', '#3a3324'] as const;
/** over the painted earth under a shallow bed: the bank wall's shadow, light at the bed and deeper below (the banks' DEPTH_DARK tone) */
const SAFE_SHADE = ['rgba(31, 22, 15, 0.25)', 'rgba(31, 22, 15, 0.55)'] as const;
/** the two as gradient stops (drawRiverWater, vGradient) */
const SHADE_STOPS = [[0, SAFE_SHADE[0]], [1, SAFE_SHADE[1]]] as const;
const EARTH_STOPS = [[0, SAFE_EARTH[0]], [1, SAFE_EARTH[1]]] as const;
let shallow: HTMLImageElement | null = null;
let shallowReady = false;
function loadShallow() {
  if (shallow || typeof Image === 'undefined') return;
  const im = new Image();
  shallow = im;
  trackAtlas(im, RIVER_LOOK.safe.url, () => { shallowReady = true; }, () => { shallow = null; }, () => { shallow = null; shallowReady = false; });
}
/** the safe river's painted strip has loaded */
export function safeRiverArtReady(): boolean {
  loadShallow();
  return shallowReady && !!shallow;
}
/**
 * A safe river's water drawn again OVER what floats in it (the engine's over pass, after the platforms): on each log (or raft) only, its
 * own WATERLINE low on its body, the shallow strip's crest row laid `line` px under the river's surface with the strip's water under it
 * at part strength down to `below` under the line, bobbing with the log (logBob). So a log reads as a solid floor of wood riding high in
 * the light water, the water line crossing it low (ENG-24e 2b, the lead 3:55 PM ET 11-19 from BUILD-24d's stills: a band of the strip
 * laid across the WHOLE river at its surface, 4 over to 16 under at 60%, covered a log from 10 px under its top, so only its top sliver
 * showed and the pale water washed the body out: a faint glass tube on every safe river, 2-1, 2-2 and 2-4). Over the open water nothing
 * is drawn (the strip there is the river's own, drawRiverWater), never the deep river's dark sheet either (FIX-21). The band slides with
 * the strip under it (drawRiverWater's shift). False when the strip has not loaded (the caller draws nothing).
 */
export const SAFE_OVER = { line: 0.7, alpha: 0.6, inset: 5 } as const;
/** a raft's painting (drawRiverLog): drawn this tall for its width, its foot this share of that under the deck (the deck about a quarter
 *  down the painting, level with the raft's top, as the sluice rooms set it) */
const RAFT = { h: 0.44, foot: 0.72 } as const;
/** the King's Barge drawn over a log `width` px wide (world px): its whole size, the deck's height under the frame's top, and how far the
 *  stern (`left`) and the prow (`right`) stand past the log's ends, the painting's prow pointing right (w2NextArt.ts BARGE_DECK) */
export function bargeBox(width: number): { w: number; h: number; deck: number; left: number; right: number } {
  const f = W2_NEXT_FRAMES.barge, k = width / (BARGE_DECK.x1 - BARGE_DECK.x0);
  return { w: f.w * k, h: f.h * k, deck: BARGE_DECK.y * k, left: BARGE_DECK.x0 * k, right: (f.w - BARGE_DECK.x1) * k };
}
/** a log's painting (drawRiverLog): its piece, drawn size, and its bark's top and foot under the log's top (px), unbobbed; a raft's deck
 *  and foot (RiverRow.look 'raft') */
export function logPaint(p: Pick<Platform, 'width'> & { drift?: { look?: 'raft' | 'barge' } }): { n: W2Piece; w: number; h: number; barkTop: number; barkFoot: number } {
  if (p.drift?.look === 'raft') { const rh = p.width * RAFT.h; return { n: 'logLong', w: p.width * 1.1, h: rh, barkTop: 0, barkFoot: rh * RAFT.foot }; }
  if (p.drift?.look === 'barge') { const b = bargeBox(p.width); return { n: 'logLong', w: b.w, h: b.h, barkTop: 0, barkFoot: b.h - b.deck }; }
  const n: W2Piece = p.width >= 140 ? 'logLong' : 'logShort';
  const f = W2_FRAMES[n];
  const w = p.width * 1.08;
  const h = (w * f.h) / f.w;
  // (the bark's top is about a fifth of the way down the painting: the moss and the twig stand up above it)
  return { n, w, h, barkTop: 2, barkFoot: 2 + h * 0.8 };
}
/** where a safe river's waterline crosses a floating log, under the log's top (px): `SAFE_OVER.line` of the way down its bark */
export const logLineAt = (p: Pick<Platform, 'width'> & { drift?: { look?: 'raft' | 'barge' } }): number => { const b = logPaint(p); return b.barkTop + (b.barkFoot - b.barkTop) * SAFE_OVER.line; };
export function drawSafeRiverOver(ctx: CanvasRenderingContext2D, logs: readonly Platform[], surfaceY: number, t: number, dir: 1 | -1, speed: number): boolean {
  if (!safeRiverArtReady()) return false;
  if (!logs.length) return true;
  const L = RIVER_LOOK.safe;
  const shift = (((t * speed * 0.35 * dir) % L.w) + L.w) % L.w;
  ctx.save();
  ctx.globalAlpha *= SAFE_OVER.alpha;
  for (const lg of logs) {
    // (a raft's painting is drawn whole on the water, no waterline over it: its own waterline is NOT proven yet, ENG-24e's still showed
    //  the band under its painting)
    if (lg.drift?.look === 'raft' || lg.drift?.look === 'barge') continue;
    const line = lg.y + logLineAt(lg) + logBob(lg, t);
    const foot = lg.y + logPaint(lg).barkFoot + logBob(lg, t) + 2;
    const x0 = lg.x + SAFE_OVER.inset, x1 = lg.x + lg.width - SAFE_OVER.inset;
    // (each repeat cut at the log's own box by its source rect, the same pixels the clip to that box let through, with no clip: one clip a
    //  log was 2-7's clips over 19 a frame, DRESS-27b, drawThrift.ts cropToBox)
    const top = line - L.h * L.crest;
    const iw = shallow!.naturalWidth || shallow!.width, ih = shallow!.naturalHeight || shallow!.height;
    for (let x = Math.floor((x0 - shift) / L.w) * L.w + shift; x < x1; x += L.w - 1) {
      const c = cropToBox(x, top, L.w, L.h, iw, ih, x0, top, x1, foot);
      if (c) ctx.drawImage(shallow!, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
    }
  }
  ctx.restore();
  return true;
}
/** where a safe river's waterline crosses a floating log (drawSafeRiverOver), for the foam along it: y, bobbing with the log */
export const safeLogLine = (lg: Platform, t: number): number => lg.y + logLineAt(lg) + logBob(lg, t);
/**
 * The outline a river's water is drawn inside (engine.ts drawRivers' under pass, ENG-24e 2c, R-165.323): from the top down the near bank's
 * painted face (groundPaint endFace: the very line that bank's soil is clipped to, protoArt drawProtoScene), across under the river, and up
 * the far bank's face; a side with no painted bank (`nearY`/`farY` null) runs straight down its edge. Under a bank the water, its bed and
 * the earth below run on only as far as the bank's face slopes back in (the wedge under its lip, where the backdrop showed before
 * BUILD-24c's run), never behind the face: the 140 px run (RIVER_UNDER_BANK, 622fa1b4) laid the bed's stones and the shallow earth behind
 * the see-through lower part of the bank's end piece, so the rock read as glass with pond stones in it, and where the run stopped a
 * faint vertical seam ran down the soil (INT-13b's merged-head stills, the lead 8:13 PM ET 11-19).
 */
export function riverWaterOutline(w: number, x0: number, x1: number, nearY: number | null, farY: number | null, top: number, bottom: number): Array<[number, number]> {
  const face = (x: number, y: number | null, right: boolean): Array<[number, number]> => {
    const f = y === null ? [[x, top], [x, bottom]] as Array<[number, number]> : endFace(w, x, y, bottom, right);
    return [[f[0][0], top], ...f, [f[f.length - 1][0], bottom + 40]];
  };
  return [...face(x0, nearY, true), ...face(x1, farY, false).reverse()];
}

/** how wide one repeat of the water strip is drawn, in world units */
const WATER_TILE = 300;
/** the water strip's frayed bottom rows (its cut-out's edge), left out where it meets the deep fill (drawRiverWater) */
const WATER_FRAY = 6;

/**
 * The river's water between x0 and x1, from the surface down to `bottom`: the painted strip repeated along the river, sliding slowly
 * the way the current runs, and the deep water under it.
 */
export function drawRiverWater(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  surfaceY: number,
  bottom: number,
  t: number,
  dir: 1 | -1,
  speed: number,
  safe = false,
  soilWorld?: number,
  /** a leg runs under this river (engine.ts drawRivers' riverLid): a deep river then has a bed, the banks' earth under its strip */
  lidded = false,
): boolean {
  if (safe && safeRiverArtReady()) {
    const L = RIVER_LOOK.safe;
    const top = surfaceY - L.h * L.crest;
    const bed = top + L.h - 2;
    if (bottom > bed) {
      // (under the bed: the banks' own painted earth (groundPaint.ts drawSoil, the world's sheet, no shading passes), darkened toward the
      // bank wall in shadow; a flat olive fill showed under every safe river, the lead 11-15 2:56 PM ET, ART-W2's rule. The flat fill is
      // only the fallback until the world's ground sheet loads)
      // (cut at the bed and below: whole tiles, uncut, showed in the river's own clip from 30 px over the surface, a pale strip behind the
      // logs)
      // (each soil tile cut at the bed by its own source rect, no clip; the shade's gradient made once: DRESS-27b, drawThrift.ts)
      const soil = soilWorld !== undefined && drawSoilCut(ctx, soilWorld, x0, x1, bed, bottom);
      ctx.fillStyle = vGradient(ctx, bed, bed + 160, soil ? SHADE_STOPS : EARTH_STOPS);
      ctx.fillRect(x0, bed, x1 - x0, bottom - bed);
    }
    const shift = (((t * speed * 0.35 * dir) % L.w) + L.w) % L.w;
    const start = Math.floor((x0 - shift) / L.w) * L.w + shift;
    for (let x = start; x < x1; x += L.w - 1) ctx.drawImage(shallow!, x, top, L.w, L.h);
    return true;
  }
  if (!riverArtReady()) return false;
  const f = W2_FRAMES.water;
  const th = (WATER_TILE * f.h) / f.w;
  // the strip's wave crests sit a few rows down its picture: line them up with the surface
  const top = surfaceY - th * 0.045;
  // (the strip's last WATER_FRAY rows are its cut-out's frayed edge, darker and half see-through (29,50,55 at alpha 204-247 over the
  //  fill): over the deep fill they drew a hard dark line across every deep river (the lead, 11-19, 2-4 beat 6 upright). The strip is
  //  drawn without them, its last whole row (38,67,71) meeting the deep fill RIVER_DEEP (38,66,71) under it, ENG-24f)
  const sh = f.h - WATER_FRAY, dh = (th * sh) / f.h;
  const foot = top + dh - 1;
  // (over a leg laid under this one, the deep fill would hang down to the ceiling as a flat dark-teal panel over that leg (READY-27, 2-7's
  //  race leg upright): there the river has a bed, the banks' own painted earth under its strip (as under a still pool), the strip's last
  //  row fading into it, and the ceiling's clip and underside end it as they end the banks' earth. Elsewhere the deep fill runs on down)
  const fillTo = deepFillFoot(foot, bottom, lidded);
  ctx.fillStyle = RIVER_DEEP;
  ctx.fillRect(x0, foot, x1 - x0, Math.max(0, fillTo - foot));
  if (fillTo < bottom) {
    // (the soil cut at the fill's foot by its own source rect, no clip; the gradients made once: DRESS-27b, drawThrift.ts)
    const soil = soilWorld !== undefined && drawSoilCut(ctx, soilWorld, x0, x1, fillTo, bottom);
    if (!soil) {
      // (the flat earth only until the world's ground sheet loads, as under a still pool)
      ctx.fillStyle = vGradient(ctx, fillTo, fillTo + 160, EARTH_STOPS);
      ctx.fillRect(x0, fillTo, x1 - x0, bottom - fillTo);
    }
    ctx.fillStyle = vGradient(ctx, fillTo, fillTo + DEEP_BED_FADE, DEEP_FADE_STOPS);
    ctx.fillRect(x0, fillTo, x1 - x0, Math.min(DEEP_BED_FADE, bottom - fillTo));
  }
  // the water slides with the current, a good deal slower than the logs (it reads as flow, not as a conveyor belt)
  const shift = (((t * speed * 0.35 * dir) % WATER_TILE) + WATER_TILE) % WATER_TILE;
  const start = Math.floor((x0 - shift) / WATER_TILE) * WATER_TILE + shift;
  for (let x = start; x < x1; x += WATER_TILE - 1) ctx.drawImage(img!, f.x, f.y, f.w, sh, x, top, WATER_TILE, dh);
  return true;
}

/** how far the deep water's colour fades into the bed under a lidded deep river (px) */
export const DEEP_BED_FADE = 70;
/** RIVER_DEEP at no alpha: the bed's fade ends in it */
const RIVER_DEEP_CLEAR = 'rgba(38, 66, 71, 0)';
const DEEP_FADE_STOPS = [[0, RIVER_DEEP], [1, RIVER_DEEP_CLEAR]] as const;
/** a river's water over its logs (engine.ts drawRivers' over pass), painted and plain, as gradient stops (drawThrift.ts vGradient) */
export const OVER_WATER_PAINTED = [[0, 'rgba(96, 160, 152, 0.3)'], [1, 'rgba(38, 66, 71, 0.75)']] as const;
export const OVER_WATER_PLAIN = [[0, 'rgba(56, 148, 168, 0.55)'], [1, 'rgba(24, 90, 120, 0.8)']] as const;
/**
 * Where a deep river's flat fill ends (y), from its painted strip's foot: at the view's foot (`bottom`) for an open river, which runs down
 * out of sight; at the strip's foot when a leg runs under the river (`lidded`), the banks' earth under it from there (drawRiverWater)
 */
export function deepFillFoot(stripFoot: number, bottom: number, lidded: boolean): number {
  return lidded ? Math.min(stripFoot, bottom) : bottom;
}

/**
 * How far down a river's own paint reaches under its surface before the soil under it (drawRiverWater): a still pool's shallow strip down
 * to its bed's foot, a deep river's painted strip (the flat deep fill below it is water too, but has no picture to slice). A ceiling over an
 * upper leg's river never runs higher than this, so the water stands whole and only the soil under it ends there (groundStack.ts
 * UpperWater, ENG-GROUND-d). Pure: from the river's kind, not from whether its sheet has loaded, so the ceiling is the same every frame.
 */
export function riverPaintFoot(surfaceY: number, safe: boolean): number {
  if (safe) {
    const L = RIVER_LOOK.safe;
    return surfaceY - L.h * L.crest + L.h - 2;
  }
  const f = W2_FRAMES.water;
  const th = (WATER_TILE * f.h) / f.w;
  return surfaceY - th * 0.045 + (th * (f.h - WATER_FRAY)) / f.h - 1;
}

/** a drifting log: the long painting for a long log, the short one for a short one, bobbing a touch on the current */
/** a floating log's bob on the current (px): its painting and its waterline (drawSafeRiverOver) move together */
export const logBob = (p: Pick<Platform, 'id'>, t: number): number => Math.sin(t * 2.3 + p.id * 1.7) * 1.5;
export function drawRiverLog(ctx: CanvasRenderingContext2D, p: Platform, t: number): boolean {
  if (!riverArtReady()) return false;
  const bob = logBob(p, t);
  // a raft (RiverRow.look 'raft', R-165.288): World 2's painted raft (puzzle-kit#raft, w2.json), set as the sluice rooms set it
  // (puzzlePlay.ts: the painting's deck, about a quarter down it, level with the raft's top, where he stands); the log stands in only
  // until the kit's sheet has loaded (a stage that lays a raft asks for it before play: stageSheets.ts, gen2Rafts)
  if (p.drift?.look === 'raft') {
    const r = logPaint(p);
    if (drawKitArt(ctx, 'raft', p.x + p.width / 2, p.y + r.barkFoot + bob, { w: r.w, h: r.h })) return true;
  }
  // the King's Barge (RiverRow.look 'barge', ENG-29-e G3): w2-next#barge, its deck the log's whole top, the stern and prow past its ends,
  // the prow ahead the way the river runs (the painting's prow points right); the log stands in only until World 2's next sheet is in
  // (a stage that lays one asks for it: stageManifest.ts)
  if (p.drift?.look === 'barge') {
    const b = bargeBox(p.width), ahead = (p.drift.dir ?? 1) >= 0;
    if (drawW2Next(ctx, 'w2-next#barge', p.x - (ahead ? b.left : b.right), p.y - b.deck + bob, b.w, b.h, !ahead)) return true;
  }
  const { n, w, h, barkTop } = logPaint(p);
  // the bark's top is about a fifth of the way down the painting (the moss and the twig stand up above it)
  blit(ctx, n, p.x + p.width / 2 - w / 2, p.y + barkTop - h * 0.2 + bob, w, h, p.id % 2 === 1);
  return true;
}

/** a cluster of lily pads floating on the water at (cx, surfaceY), gently bobbing */
export function drawLily(ctx: CanvasRenderingContext2D, cx: number, surfaceY: number, w: number, t: number, flip = false): boolean {
  if (!riverArtReady()) return false;
  const h = w2Height('lily', w);
  const bob = Math.sin(t * 1.8 + cx * 0.01) * 1.2;
  blit(ctx, 'lily', cx - w / 2, surfaceY - h * 0.55 + bob, w, h, flip);
  return true;
}

// ───────────── the pond's own pieces (ART-W2, src/assets/w2-1115 + Matt's Victoria pads; BUILD-22 wires them) ─────────────
/** each painted pond piece: its file and size (px); catalog rows w2-1115/w2-pad-*, w2-crown-*, M-02-a, M-03-a. `top`: the painted top's span
 *  across the picture (its widest opaque row, as shares of the width; FIX-284, measured by reference/qa-reports/FIX-284/padtop.py): the
 *  span laid exactly on the floor that holds him (art = floor), so no painted rim overhangs where he can stand (Matt 11-18, "Why is that one
 *  lily pad so huge?"). Pieces that are not stood on (the ripple, the flowers) have none */
const POND_ART = {
  small: { url: new URL('../assets/w2-1115/w2-pad-small.webp', import.meta.url).href, w: 300, h: 146, top: [0, 1] },
  smallSunk: { url: new URL('../assets/w2-1115/w2-pad-small-sunk.webp', import.meta.url).href, w: 300, h: 142, top: [0.007, 0.997] },
  big: { url: new URL('../assets/w1-1109/M-03-a.png', import.meta.url).href, w: 816, h: 397, top: [0.002, 0.996] },
  bigSunk: { url: new URL('../assets/w2-1115/w2-pad-big-sunk.webp', import.meta.url).href, w: 540, h: 272, top: [0, 1] },
  ripple: { url: new URL('../assets/w2-1115/w2-pad-ripple.webp', import.meta.url).href, w: 400, h: 114 },
  giant: { url: new URL('../assets/w1-1109/M-02-a.png', import.meta.url).href, w: 815, h: 543, top: [0.002, 0.998] },
  bud: { url: new URL('../assets/w2-1115/w2-crown-bud.webp', import.meta.url).href, w: 160, h: 310 },
  open: { url: new URL('../assets/w2-1115/w2-crown-open.webp', import.meta.url).href, w: 360, h: 353 },
} as const satisfies Record<string, { url: string; w: number; h: number; top?: readonly [number, number] }>;
export type PondPiece = keyof typeof POND_ART;
const pondImg: Partial<Record<PondPiece, HTMLImageElement | null>> = {};
const pondReady: Partial<Record<PondPiece, boolean>> = {};
function pondArt(n: PondPiece): HTMLImageElement | null {
  if (pondImg[n] === undefined && typeof Image !== 'undefined') {
    const im = new Image();
    pondImg[n] = im;
    trackAtlas(im, POND_ART[n].url, () => { pondReady[n] = true; }, () => { pondImg[n] = null; }, () => { pondImg[n] = undefined; pondReady[n] = false; });
  }
  return pondReady[n] ? pondImg[n] ?? null : null;
}
/**
 * Where a pond piece is drawn for a floor `floorW` wide centred on cx (FIX-284, art = floor): a piece that is stood on is scaled so its
 * painted top (POND_ART `top`) spans the floor exactly, edge to edge; one that is not (the ripple) is `floorW` wide. Set on the water as
 * drawLily sets the sheet's lily: its top at surfaceY - 0.55 of its height. Pure (no image needed): the tests read it.
 */
export function pondBox(n: PondPiece, cx: number, surfaceY: number, floorW: number): { x: number; y: number; w: number; h: number } {
  const a = POND_ART[n];
  const top = 'top' in a ? a.top : ([0, 1] as const);
  const w = floorW / (top[1] - top[0]);
  const h = (w * a.h) / a.w;
  return { x: cx - floorW / 2 - top[0] * w, y: surfaceY - h * 0.55, w, h };
}
/** the painted top's span (x0, x1) of a piece drawn by pondBox: the floor's own span when the art = floor */
export function pondTopSpan(n: PondPiece, cx: number, surfaceY: number, floorW: number): [number, number] {
  const a = POND_ART[n];
  const top = 'top' in a ? a.top : ([0, 1] as const);
  const b = pondBox(n, cx, surfaceY, floorW);
  return [b.x + top[0] * b.w, b.x + top[1] * b.w];
}
/** a pond piece for a floor `floorW` wide, centred on cx (pondBox) */
function blitPond(ctx: CanvasRenderingContext2D, n: PondPiece, cx: number, surfaceY: number, floorW: number, flip: boolean): boolean {
  const im = pondArt(n);
  if (!im) return false;
  const b = pondBox(n, cx, surfaceY, floorW);
  if (!flip) ctx.drawImage(im, b.x, b.y, b.w, b.h);
  else {
    // mirrored about the floor's centre: the painted top keeps its span (a piece whose top is off-centre in its picture mirrors to the floor)
    ctx.save();
    ctx.translate(2 * cx - b.x, b.y);
    ctx.scale(-1, 1);
    ctx.drawImage(im, 0, 0, b.w, b.h);
    ctx.restore();
  }
  return true;
}

/** World 2's pad ripple (w2-pad-ripple) `w` wide on the water at `surfaceY`, centred on cx: where a pad (or a lit cap) went under. False
 *  until loaded */
export function drawPadRipple(ctx: CanvasRenderingContext2D, cx: number, surfaceY: number, w: number, flip = false): boolean {
  return blitPond(ctx, 'ripple', cx, surfaceY + 2, w, flip);
}

/**
 * A sinking pad (pieces/padPiece.ts) where its clock has it, in ART-W2's states (its REPORT's slot map): UP, the pad (a small one's own
 * painting, a big one Matt's Victoria pad M-03-a); SHIVER, the same pad jiggled by its tell, half-sunk (its -sunk painting) through the
 * second half of the warning, dipping as it goes; UNDER, the ripple decal where it went. `look` is the pad's size (rideLay PAD_SIZES; a
 * beat row's pads carry theirs too) and `floorW` the floor that holds him: the painting's top is laid on it exactly (pondBox, FIX-284).
 * Until a piece has loaded, the sheet's lily moved by its tell, as before.
 */
export function drawPad(ctx: CanvasRenderingContext2D, look: string | undefined, cx: number, surfaceY: number, floorW: number, t: number, now: { solid: boolean; tell: number }, flip = false): boolean {
  if (!riverArtReady()) return false;
  const big = look === 'big';
  const shake = now.solid ? Math.sin(t * 38 + cx) * 2.2 * now.tell : 0;
  const dip = now.solid ? 5 * now.tell : 12;
  if (!now.solid) {
    if (blitPond(ctx, 'ripple', cx, surfaceY + 2, floorW * 0.9, flip)) return true;
  } else {
    const bob = Math.sin(t * 1.8 + cx * 0.01) * 1.2 * (1 - now.tell);
    const piece: PondPiece = now.tell >= 0.5 ? (big ? 'bigSunk' : 'smallSunk') : big ? 'big' : 'small';
    if (blitPond(ctx, piece, cx + shake, surfaceY + dip + bob, floorW, flip)) return true;
  }
  if (now.solid && now.tell <= 0) return drawLily(ctx, cx, surfaceY, floorW, t, flip);
  ctx.save();
  if (!now.solid) ctx.globalAlpha = 0.28;
  const ok = drawLily(ctx, cx + shake, surfaceY + dip, floorW, t, flip);
  ctx.restore();
  return ok;
}

/**
 * The crown lily (2-2.md beat 11; ART-W2's slot map): Matt's giant Victoria pad M-02-a on its floor `floorW` wide (its painted top laid on
 * the floor, pondBox), and its flower standing on its centre, closed (w2-crown-bud) until he has stood on it, then open (w2-crown-open),
 * its foot on the pad's centre. Returns false until loaded.
 */
export function drawCrownLily(ctx: CanvasRenderingContext2D, cx: number, surfaceY: number, floorW: number, t: number, open: boolean): boolean {
  const bob = Math.sin(t * 1.1 + cx * 0.01) * 0.8;
  if (!blitPond(ctx, 'giant', cx, surfaceY + bob, floorW, false)) return false;
  // (the flower's foot on the pad's middle: the pad's painted centre sits about 0.05 of its height over the surface line)
  const pad = pondBox('giant', cx, surfaceY + bob, floorW);
  const foot = surfaceY + bob - pad.h * 0.05;
  const k = pad.w / 300;
  const f: PondPiece = open ? 'open' : 'bud';
  const fw = (open ? 110 : 46) * k, fh = (fw * POND_ART[f].h) / POND_ART[f].w;
  const im = pondArt(f);
  if (im) ctx.drawImage(im, cx - fw / 2, foot - fh, fw, fh);
  return true;
}

/** a clump of reeds at the water's edge or on a bank, swaying in the breeze about its roots */
export function drawReeds(
  ctx: CanvasRenderingContext2D,
  kind: 'reedTall' | 'reedShort' | 'reedLean',
  cx: number,
  bottom: number,
  w: number,
  t: number,
  flip = false,
): boolean {
  if (!riverArtReady()) return false;
  const h = w2Height(kind, w);
  ctx.save();
  ctx.translate(cx, bottom);
  ctx.transform(1, 0, Math.sin(t * 1.3 + cx * 0.02) * 0.05, 1, 0, 0);
  blit(ctx, kind, -w / 2, -h, w, h, flip);
  ctx.restore();
  return true;
}

/**
 * Where a river's logs go under short of the far bank (its TAIL, river.ts DriftInfo.tail; ENG-24f, R-165.301): World 2's painted reeds
 * standing in the water across the logs' window end `x1`, in front of the logs, the river's foam about their feet. The logs are drawn
 * only up to TAIL_END.hide past x1 (engine.ts), behind the reeds, so a log is never drawn out over the tail where it holds no one
 * (engine.ts onFloor: a rider's middle past x1 is in the water). Reeds, never a stone or a bank: nothing that reads as a landing.
 */
export const TAIL_END = {
  /** the clump's span about x1 (px): from `from` before it to `to` past it */
  from: 46,
  to: 92,
  /** how far past x1 a log is still drawn (px): its cut end well inside the clump */
  hide: 30,
  /** how far under the surface the reeds stand (px): their feet in the water */
  sink: 22,
  /** on a deep river, how far under the surface the reeds are cut (px), under the foam */
  cut: 4,
} as const;
/** the clump's reeds: [kind, width px, flipped, where across the clump (0..1)]; a back row, then a front row thickest over the logs' cut */
const TAIL_REEDS = [
  ['reedTall', 60, false, 0.12], ['reedLean', 78, true, 0.42], ['reedTall', 58, true, 0.7], ['reedShort', 90, false, 0.92],
  ['reedLean', 74, false, 0.05], ['reedShort', 96, true, 0.36], ['reedTall', 64, false, 0.55], ['reedShort', 88, false, 0.62], ['reedLean', 70, true, 0.84],
] as const;
export function drawRiverTailEnd(ctx: CanvasRenderingContext2D, x1: number, surfaceY: number, t: number, deep = false): boolean {
  if (!riverArtReady()) return false;
  const x0 = x1 - TAIL_END.from, w = TAIL_END.from + TAIL_END.to;
  // (a DEEP river: only the reeds rise out of it, cut at the surface under the foam; their base under a deep sheet read as a little grass
  //  island to stand on, the lead 11-19 on 2-4 beat 6)
  ctx.save();
  if (deep) {
    ctx.beginPath();
    ctx.rect(x0 - 200, surfaceY - 600, w + 400, 600 + TAIL_END.cut);
    ctx.clip();
  }
  TAIL_REEDS.forEach(([kind, rw, flip, at], i) => {
    // (staggered depths, the front row lower: the clump stands in the water, not on a line)
    drawReeds(ctx, kind, x0 + at * w, surfaceY + TAIL_END.sink + (i >= 4 ? 10 : 0) + (i % 2) * 5, rw, t, flip);
  });
  ctx.restore();
  for (let i = 0; i < 3; i++) drawRiverFoam(ctx, 7 + i, x0 + 10 + (i * w) / 3, surfaceY + 5, 60, 0.85, i % 2 === 1);
  return true;
}

/** the painted reeds a clump is made of, each at its width (px): about 73-116 px tall, over a little one (45) and most of him (89) */
const CLUMP_REEDS = [['reedTall', 64], ['reedShort', 90], ['reedLean', 72], ['reedTall', 58], ['reedShort', 84]] as const;

/**
 * World 2's reed clump to hide in (a hide whose Bush.kind is 'reeds': 2-3's little ones hide in them from the heron): its width filled
 * with the world's painted reeds, the pattern fixed by where it stands, swaying harder while someone moves in it. False until the sheet
 * has loaded.
 */
export function drawReedClump(ctx: CanvasRenderingContext2D, b: { x: number; w: number; y: number }, inside: boolean, rustle: number, t: number): boolean {
  if (!riverArtReady()) return false;
  const n = Math.max(2, Math.round(b.w / 52));
  const o = Math.abs(Math.round(b.x / 97));
  ctx.save();
  if (inside) ctx.globalAlpha *= 0.85;
  for (let i = 0; i < n; i++) {
    const [kind, w] = CLUMP_REEDS[(i + o) % CLUMP_REEDS.length];
    const cx = b.x + ((i + 0.5) * b.w) / n + Math.sin(t * 14 + i) * 3 * rustle;
    drawReeds(ctx, kind, cx, b.y + 6, w, t, (i + o) % 2 === 1);
  }
  ctx.restore();
  return true;
}

// ───────────── the stage's dressing (w2Stages.ts places it) ─────────────

/**
 * One piece of a World 2 stage's dressing. `n`: a piece of the sheet, standing with its bottom middle at (x, b), `w` wide. A reed
 * clump sways; `front` draws it in front of Pokey (a reed at the water's edge he runs behind). `cel`: one of the village folk from the
 * story sheets instead (the mailman, Gruntlewick), `k` world units per atlas pixel, walking slowly between `walk[0]` and `walk[1]`.
 * `text`: words painted on a sign board.
 */
export interface W2Decor {
  n?: W2Piece;
  /** a piece from World 2's new sheet (w2NewArt.ts: the mooring post, the reed isles), drawn `w` wide in its own shape on `b` */
  nw?: W2NewPiece;
  cel?: string;
  /** the folk's pose while walking (cel is the pose while standing) */
  celWalk?: string;
  x: number;
  b: number;
  w?: number;
  k?: number;
  flip?: boolean;
  front?: boolean;
  /** a stage's own set piece (a finish's court): the dressing sets keep clear of it (protoStage.ts dressClear) */
  clear?: boolean;
  text?: string[];
  walk?: [number, number, number];
  /** a swing frame (2-7): the height of its beam (the posts run from there down to `b`) */
  top?: number;
  /** drawn this tall instead of in the painting's own shape (the carved steps, stretched to the stairs they cover) */
  h?: number;
}

/** where a walking figure is at time t (px), and which way it faces: back and forth between its two ends, very slowly */
export function walkerAt(d: W2Decor, t: number): { x: number; face: 1 | -1; moving: boolean } {
  if (!d.walk) return { x: d.x, face: d.flip ? -1 : 1, moving: false };
  const [a, b, speed] = d.walk;
  const len = Math.max(1, b - a);
  // a pause of 3 s at each end
  const leg = len / speed;
  const T = 2 * (leg + 3);
  const u = ((t % T) + T) % T;
  if (u < leg) return { x: a + u * speed, face: 1, moving: true };
  if (u < leg + 3) return { x: b, face: 1, moving: false };
  if (u < 2 * leg + 3) return { x: b - (u - leg - 3) * speed, face: -1, moving: true };
  return { x: a, face: -1, moving: false };
}

/** the dressing on one layer (behind Pokey, or `front` in front of him) between x0 and x1 */
export function drawW2Decor(ctx: CanvasRenderingContext2D, items: W2Decor[], x0: number, x1: number, t: number, front: boolean) {
  if (!riverArtReady()) return;
  for (const d of items) {
    if (!!d.front !== front) continue;
    if (d.cel) {
      const wk = walkerAt(d, t);
      if (wk.x < x0 - 200 || wk.x > x1 + 200) continue;
      const pose = wk.moving && d.celWalk ? d.celWalk : d.cel;
      if (CELS[pose]) warmCels([CELS[pose].a]);
      const bob = wk.moving ? Math.abs(Math.sin(t * 3)) * 1.5 : 0;
      drawCel(ctx, pose, wk.x, d.b - bob, d.k ?? 0.42, wk.face);
      continue;
    }
    if (d.nw) {
      const ww = d.w ?? 100;
      if (d.x + ww >= x0 - 40 && d.x - ww <= x1 + 40) drawW2New(ctx, d.nw, d.x, d.b, ww, d.flip);
      continue;
    }
    if (!d.n) continue;
    const w = d.w ?? 100;
    if (d.x + w < x0 - 40 || d.x - w > x1 + 40) continue;
    if (d.n === 'swingFrame' && d.top !== undefined) {
      drawSwingFrame(ctx, d.x, d.top, d.b, w);
      continue;
    }
    if (d.n === 'reedTall' || d.n === 'reedShort' || d.n === 'reedLean') {
      drawReeds(ctx, d.n, d.x, d.b, w, t, d.flip);
      continue;
    }
    const h = drawW2Piece(ctx, d.n, d.x, d.b, w, d.flip, d.h);
    if (d.text && h) {
      // the sign's words, painted on its board (the board fills the top 55% of the picture)
      ctx.save();
      ctx.fillStyle = '#3b2412';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = d.text;
      const size = Math.min(18, ((w * 0.78) / Math.max(...lines.map((l) => l.length))) * 1.75);
      ctx.font = `${Math.round(size)}px ${FONT_DISPLAY}`;
      const top = d.b - h;
      const mid = top + h * 0.28;
      lines.forEach((l, i) => ctx.fillText(l, d.x, mid + (i - (lines.length - 1) / 2) * size * 1.15));
      ctx.restore();
    }
  }
}

/** part of a piece: the box (sx, sy, sw, sh) of its picture, in the picture's own pixels, drawn into (x, y, w, h) */
function blitPart(ctx: CanvasRenderingContext2D, n: W2Piece, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number, flip = false) {
  const f = W2_FRAMES[n];
  ctx.save();
  if (flip) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img!, f.x + sx, f.y + sy, sw, sh, 0, 0, w, h);
  } else ctx.drawImage(img!, f.x + sx, f.y + sy, sw, sh, x, y, w, h);
  ctx.restore();
}

/**
 * a rope-swing frame over the water (2-7): Matt's frame, its two posts standing in the river and its beam across the top, built to the
 * size the swing needs (the beam at `top`, the posts down to `bottom`, `w` between the posts' outer edges). The vine hangs from the middle
 * of the beam; the painting's own two thin ropes are left out (the vine is the rope).
 */
export function drawSwingFrame(ctx: CanvasRenderingContext2D, cx: number, top: number, bottom: number, w: number) {
  if (!riverArtReady()) return;
  const k = w / 340;
  const postW = 62 * k;
  const beamH = 70 * k;
  // the posts (left and right), from just under the beam's top to the water
  blitPart(ctx, 'swingFrame', 18, 60, 62, 280, cx - w / 2, top + beamH * 0.4, postW, bottom - top - beamH * 0.4);
  blitPart(ctx, 'swingFrame', 287, 60, 62, 280, cx + w / 2 - postW, top + beamH * 0.4, postW, bottom - top - beamH * 0.4);
  // the beam with its lashed ends, the full width (the rope knots in the middle stay: the vine hangs there)
  blitPart(ctx, 'swingFrame', 0, 10, 380, 70, cx - (w * 380) / 340 / 2, top - beamH * 0.35, (w * 380) / 340, beamH);
}

/**
 * The rope-and-basket lift (2-7), drawn from Matt's lift painting: the crane (post, arm and pulley) stands fixed on the upper ground
 * beside the shaft, the rope runs from the pulley down to the basket wherever it is, and the sack of stones on the other rope rises as
 * the basket sinks. `p` is the basket's platform (its floor is p.y), `postRight`: the crane stands on the right of the shaft.
 */
export function drawW2Lift(ctx: CanvasRenderingContext2D, p: Platform, postRight: boolean): boolean {
  if (!riverArtReady() || !p.lift) return false;
  // the basket in the painting is 66 px across (x 112..178) with its rim at y 300; the rope comes down at x 145
  const k = p.width / 66;
  const cx = p.x + p.width / 2;
  const top = p.lift.top;
  const s = postRight ? -1 : 1;
  // the crane: the painting's top 150 px, its post's foot on the upper ground (the basket's top stop), its rope over the shaft
  const craneX = cx - s * 145 * k;
  const craneTop = top - 145 * k;
  const pulleyX = cx - s * (145 - 127) * k;
  const pulleyY = craneTop + 77 * k;
  // the counterweight's rope (the pulley's other side) and the sack: high when the basket is low
  const sackX = pulleyX - s * 21 * k;
  const travel = p.lift.bottom - top;
  const sackY = pulleyY + 40 * k + travel - (p.y - top);
  ctx.save();
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, 3.2 * k);
  ctx.beginPath();
  ctx.moveTo(pulleyX + s * 20 * k, pulleyY);
  ctx.lineTo(cx, p.y - 57 * k);
  ctx.moveTo(sackX, pulleyY);
  ctx.lineTo(sackX, sackY);
  ctx.stroke();
  ctx.restore();
  // the sack of stones (x 40..100, y 270..378 in the painting)
  blitPart(ctx, 'lift', 40, 270, 60, 108, sackX - 30 * k, sackY - 10 * k, 60 * k, 108 * k, postRight);
  // the crane in front of the ropes' tops
  blitPart(ctx, 'lift', 0, 0, 181, 150, postRight ? craneX - 181 * k : craneX, craneTop, 181 * k, 150 * k, postRight);
  // the basket with its hook and handle (x 108..181, y 255..345): its rim on the platform's floor
  // (the rim a little above his feet, so he stands in the basket, not on its edge)
  blitPart(ctx, 'lift', 108, 255, 73, 90, cx - (145 - 108) * k, p.y - 57 * k, 73 * k, 90 * k);
  return true;
}

/**
 * The painted river's own foam: the white flecks and streaks along the water strip's wave crests, lifted out once (only its bright
 * pixels, feathered to nothing at the edges, so no box of water shows round them), four pieces from along the strip. Null before the
 * sheet has loaded or where a canvas cannot be read.
 */
let foam: HTMLCanvasElement[] | null = null;
function foamBits(): HTMLCanvasElement[] | null {
  if (foam) return foam;
  if (!riverArtReady() || typeof document === 'undefined') return null;
  const f = W2_FRAMES.water;
  const out: HTMLCanvasElement[] = [];
  const W = 120, H = 44, Y = Math.round(f.h * 0.03);
  for (const fx of [0.03, 0.27, 0.52, 0.75]) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return null;
    g.drawImage(img!, f.x + Math.round(f.w * fx), f.y + Y, W, H, 0, 0, W, H);
    try {
      const d = g.getImageData(0, 0, W, H);
      for (let i = 0; i < d.data.length; i += 4) {
        const lum = 0.3 * d.data[i] + 0.55 * d.data[i + 1] + 0.15 * d.data[i + 2];
        const px = (i / 4) % W, py = Math.floor(i / 4 / W);
        const edge = Math.min(1, px / 16, (W - 1 - px) / 16, py / 6, (H - 1 - py) / 6);
        const k = Math.max(0, Math.min(1, (lum - 175) / 50)) * edge;
        d.data[i + 3] = Math.round(d.data[i + 3] * k);
      }
      g.putImageData(d, 0, 0);
    } catch {
      return null;
    }
    out.push(c);
  }
  foam = out;
  return foam;
}

/** one piece of the river's foam, `w` wide, centred on (x, y); `k` picks which. False before the sheet has loaded. */
export function drawRiverFoam(ctx: CanvasRenderingContext2D, k: number, x: number, y: number, w: number, alpha: number, flip = false): boolean {
  const bits = foamBits();
  if (!bits) return false;
  const c = bits[((k % bits.length) + bits.length) % bits.length];
  const h = (w * c.height) / c.width;
  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  if (flip) {
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(c, -w / 2, -h / 2, w, h);
  } else ctx.drawImage(c, x - w / 2, y - h / 2, w, h);
  ctx.restore();
  return true;
}

/**
 * a stir of foam where the next log will slide out from under the bank (the logs used to appear with no warning: a tester could not see
 * them coming, 2026-10-24): the river's own painted foam welling up and spreading out both ways, over the last second before the log
 * shows. False before the sheet has loaded.
 */
export function drawLogComing(ctx: CanvasRenderingContext2D, x: number, surfaceY: number, k: number, t: number): boolean {
  const a = 0.35 + 0.65 * k;
  const spread = 6 + 22 * k + ((t * 20) % 6);
  return drawRiverFoam(ctx, 1, x, surfaceY + 6, 46 + 20 * k, a)
    && drawRiverFoam(ctx, 2, x - spread, surfaceY + 9, 40, a * 0.8, true)
    && drawRiverFoam(ctx, 3, x + spread, surfaceY + 9, 40, a * 0.8);
}

/** the little ones' pictures: sad in the cage, happy when freed */
const CRITTER: Record<'capy' | 'duck' | 'otter', { sad: W2Piece; happy: W2Piece }> = {
  capy: { sad: 'capySad', happy: 'capyHappy' },
  duck: { sad: 'duckSad', happy: 'duckHappy' },
  otter: { sad: 'otterSad', happy: 'otterHappy' },
};

/** how long a freed little one takes to hop away home (s) */
export const FREED_HOP = 2.4;

/**
 * A reed cage with a little one inside: whole, cracked after the first blow, burst open when freed. Once free the little one hops away
 * along the bank, three happy hops, and is gone. The cage's middle is (c.x, c.y), its floor 26 below (the blow's box, engine.ts).
 */
export function drawW2Cage(
  ctx: CanvasRenderingContext2D,
  c: {
    x: number;
    y: number;
    cageHp?: number;
    collected: boolean;
    critter?: 'capy' | 'duck' | 'otter';
    freedAt?: number;
  },
  t: number,
  /** a cage hanging from a pulley (2-3, 2-8: the puzzle kit draws its cage, puzzlePlay.ts): only the little one in it, and its hop home */
  bare = false,
  /** its little one follows him once it is free (proto.follow, followArt.ts draws it): no hop home from the cage */
  followed = false,
): boolean {
  if (!riverArtReady() || !c.critter) return false;
  const floor = c.y + 26;
  const pics = CRITTER[c.critter];
  const since = c.freedAt !== undefined ? t - c.freedAt : -1;
  if (c.collected && since > FREED_HOP + 1.5) return true;
  // the little one sits inside, the bars in front of it
  if (!c.collected) {
    const shiver = Math.sin(t * 9) * 0.6;
    drawW2Piece(ctx, pics.sad, c.x + shiver, floor - 4, 44);
    if (bare) return true;
    // (until Matt's redrawn set arrives the dome cage stands in for the whole one too: the first sheet's whole cage was a solid bundle
    // that hid the little one. Cracked, it shakes.)
    const hurt = (c.cageHp ?? 2) < 2;
    drawW2Piece(ctx, 'cageB', c.x + (hurt ? Math.sin(t * 30) * 1.2 : 0), floor + 2, 84);
    return true;
  }
  // the burst cage stays where it was, fading away
  if (!bare) {
    ctx.save();
    ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, since - FREED_HOP) / 1.5);
    drawW2Piece(ctx, 'cageC', c.x, floor + 2, 92);
    ctx.restore();
  }
  if (since <= FREED_HOP && !followed) {
    // three hops away from the cage, getting smaller as it runs home into the reeds
    const u = since / FREED_HOP;
    const hop = Math.abs(Math.sin(u * Math.PI * 3)) * 26;
    const fade = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha *= fade;
    drawW2Piece(ctx, pics.happy, c.x + u * 150, floor - 4 - hop, 50);
    ctx.restore();
  }
  return true;
}

/**
 * A village ladder up the bank (2-6): Matt's lashed-pole ladder repeated from the porch below up past the porch above, standing where
 * the climb is (the engine climbs it like a trunk). False until the sheet has loaded.
 */
export function drawLadder(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number): boolean {
  if (!riverArtReady()) return false;
  const f = W2_FRAMES.ladder;
  const w = 50;
  const h = (w * f.h) / f.w;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - w, top - 26, w * 2, bottom - top + 34);
  ctx.clip();
  for (let y = bottom + 8 - h; y > top - 26 - h; y -= h - 6) blit(ctx, 'ladder', x - w / 2, y, w, h);
  ctx.restore();
  return true;
}
