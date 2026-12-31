/**
 * groundPaint — the painted ground under every bank (hf-art-ground, 2026-10-29; polish report VI-8: "the soil is 45% of an upright
 * frame"). Each world's sheet (src/assets/ground/w<N>.webp, groundAtlasData.ts; made on Hugging Face from the world's own kit,
 * tools/art/hfground/) has:
 *   three soil textures, 1024 square, that tile on a brick bond (each row half a tile on) and share their edges, so any one lays next
 *     to any other with no seam: the game hashes between them per tile, and the rows run half a tile on;
 *   a top-lip strip (moss and roots hanging down) that repeats left to right with no seam;
 *   a bank end (the lip rounding over the corner, the face sloping back in) that ends a bank where it drops away, mirrored for a left
 *     end; below it the soil's edge carries on down with a wobble, never a ruled line.
 * Over the soil, two code passes (small touches, STAGE-RULES §4): one large soft darkening, blobs 600-900 units across at up to about
 * 11%, so no two screens of soil are lit alike; and the soil darkening with depth, from the middle of the view to 45% darker by its
 * bottom (anchored to the view, so banks of different heights darken alike).
 * Every draw returns false (draws nothing) until the world's sheet has loaded; stagePreload.ts asks for it with the world's kit.
 */
import { trackAtlas } from './atlasLoader.ts';
import { sheetAddress, skinFirm } from './sheetSkin.ts';
import { GROUND_FRAMES, type GroundSheet } from './groundAtlasData.ts';
import { FILL_TRIM } from './groundTrimData.ts';
import { lookHash } from './artRoll.ts';
import { canvasLost } from './canvasLost.ts';
import { cropToBox } from './drawThrift.ts';
import { isLean } from './lean.ts';
import { COLUMN_SIDE } from './columnSideData.ts';
import { rockSides, type HangSide } from './openRock.ts';

type C = CanvasRenderingContext2D;

/** a soil tile's size in world units (one tile is wider than an upright phone's view: 440-540 units) */
export const SOIL_TILE = 600;
/** the lip strip's repeat, world units (700, up from 560: the moss band read thin at 22-30 units; 840 began to cover his feet in World 9's stone) */
export const LIP_W = 700;
/** a bank end's height, world units */
export const END_H = 300;
/** how much darker the soil is by the bottom of the view (VI-8: 35-55%) */
export const DEPTH_DARK = 0.45;

const imgs = new Map<number, HTMLImageElement>();
const ready = new Set<number>();

/** whether a world has a painted ground sheet */
export function hasGround(w: number): boolean {
  return !!GROUND_FRAMES[w];
}
/** the address of a world's ground sheet */
export function groundUrl(w: number): string {
  return sheetAddress(w, 'ground'); // (its world's, or the level's own: sheetSkin.ts)
}
/** start a world's ground sheet loading; true once it is in */
export function warmGround(w: number): boolean {
  if (!hasGround(w)) return false;
  if (w === 9 && rockSides()) warmSide();
  if (!imgs.has(w) && typeof Image !== 'undefined') {
    const im = new Image();
    imgs.set(w, im);
    trackAtlas(im, groundUrl(w), () => { ready.add(w); }, () => { imgs.delete(w); }, () => { imgs.delete(w); ready.delete(w); cleanFills.delete(w); for (const k of [...cleanLips.keys()]) if (k.startsWith(`${w}:`)) cleanLips.delete(k); });
  }
  return groundSheetIn(w);
}
/** the columns down the side of World 9's hanging rock (columnSideData.ts), a small sheet of their own; given up when they would not come twice (the stone alone is drawn then) */
let side: HTMLImageElement | null = null, sideIn = false, sideLost = 0;
function warmSide(): void {
  if (!side && typeof Image !== 'undefined' && sideLost < 2) { const im = new Image(); side = im; trackAtlas(im, new URL('../assets/ground/w9side.webp', import.meta.url).href, () => { sideIn = true; }, () => { side = null; sideLost++; }, () => { side = null; sideIn = false; }); }
}
/** can a world's ground be drawn now? The one answer for who draws it (warmGround) and for who keeps what was drawn (protoArt.ts, a square painted before this holds is none yet); asks for nothing.
 *  World 9's open rock, where one hangs with its sides seen, is not drawn, nor baked, before their columns are in, or given up */
export const groundSheetIn = (w: number): boolean => ready.has(w) && (w !== 9 || !rockSides() || sideIn || sideLost > 1);
function sheet(w: number): { img: HTMLImageElement; g: GroundSheet } | null {
  if (!warmGround(w)) return null;
  const img = imgs.get(w);
  return img ? { img, g: GROUND_FRAMES[w] } : null;
}
/** a world's ground sheet once it has loaded (groundStack.ts draws a painted underside strip from it), or null */
export const groundSheetImage = (w: number): HTMLImageElement | null => sheet(w)?.img ?? null;

/**
 * which soil tile (col, row) wears. With four (the clean sweep, G1): (col + 2 row) mod 4, so a tile never matches the one beside it or
 * either of the two above it on the brick bond, and the same tile comes back only four tiles on (2400 units, wider than any screen).
 * With three: hashed.
 */
export function soilVariant(col: number, row: number, n = 3): number {
  if (n >= 4) return (((col + 2 * row) % 4) + 4) % 4;
  return Math.floor(lookHash(col * 7919 + row * 104729, 61) * n) % n;
}
/** the bank end an end at x wears (each world has several: G2), the same for its face and its picture */
function endFrame(g: GroundSheet, x: number): GroundSheet['end'] {
  const es = g.ends ?? [g.end];
  return es[Math.floor(lookHash(Math.round(x), 71) * es.length) % es.length];
}
/**
 * How far inside its frame a soil fill was sampled, in sheet pixels, on every edge: the cut for a fill no table lists (FILL_TRIM lists
 * every world's sheet; groundSeams.test.ts). The sheets are lossy WebP, and a fill packed against a darker piece (the lip strip under
 * fills 2 and 3 in most worlds, a neighbour's edge in Worlds 6 and 9) takes that piece's dark into its last 1-4 rows: World 1's fill 2
 * falls from 60 to 36 over its last three rows, a dark hairline along every soil row (R-165.146, R-165.129).
 */
export const FILL_INSET = 3;
/**
 * The part of a soil fill a tile is drawn from: the fill whole, less only the edges its sheet bled a neighbouring piece into (`trim`,
 * [top, right, bottom, left] sheet px: FILL_TRIM, tools/art/hfground/filltrim.py). ENG-SOILSEAM: every edge was cut by FILL_INSET and the
 * 1018 px left stretched over the 600 units, so the next brick row's texture landed ~6 rows down and ~1.8 units sideways from where the
 * brick-periodic art carries on: every soil row seam was one straight line of jogged cracks across a bank's face (4-7's first bank,
 * y 1200). Drawn whole, 1024 px are the 600 units of the lattice and a crack runs on across the seam.
 */
export function fillSrc(f: { x: number; y: number; w: number; h: number }, trim: readonly [number, number, number, number] = [FILL_INSET, FILL_INSET, FILL_INSET, FILL_INSET]): [number, number, number, number] {
  const [t, r, b, l] = trim;
  return [f.x + l, f.y + t, f.w - l - r, f.h - t - b];
}
/** one copy into a clean fill: [sx, sy, sw, sh] from the sheet onto [dx, dy, dw, dh] of the fill's own canvas (sheet px, 1 : 1) */
export type FillCopy = [number, number, number, number, number, number, number, number];
/**
 * How world w's soil fill v is made clean (null: it needs nothing, drawn from the sheet as it is): the fill whole, then each edge its
 * sheet bled into (FILL_TRIM) copied over from a fill whose same edge is whole, at the same place (the fills share their edge strips:
 * any one's last rows match any other's, 1.6 apart against 7 mid-tile). The sides first, then the top and bottom strips the whole width,
 * corners with them. Baked once per world when its sheet is in (cleanFill), so every soil tile is one drawImage of the whole 1024 px on
 * the 600 units of the brick lattice. ENG-SOILSEAM: every fill cut FILL_INSET a side and the 1018 px stretched over the 600 units put each
 * soil row seam ~1.8 units sideways of where the art carries on, one straight line of jogged cracks (4-7's first bank, y 1200).
 */
export function fillCopies(w: number, v: number): FillCopy[] | null {
  const g = GROUND_FRAMES[w], f = g.fills[v], tr = FILL_TRIM[w]?.[v];
  if (!tr || !tr.some((e) => e > 0)) return null;
  const [t, r, b, l] = tr;
  // (a donor: a fill whose same edge is whole; [top, right, bottom, left]. None: the edge is copied from the fill's own next line in)
  const donor = (side: number) => g.fills[g.fills.findIndex((_, i) => FILL_TRIM[w]?.[i]?.[side] === 0)] ?? null;
  const out: FillCopy[] = [[f.x, f.y, f.w, f.h, 0, 0, f.w, f.h]];
  if (l) { const d = donor(3); out.push(d ? [d.x, d.y, l, d.h, 0, 0, l, f.h] : [f.x + l, f.y, 1, f.h, 0, 0, l, f.h]); }
  if (r) { const d = donor(1); out.push(d ? [d.x + d.w - r, d.y, r, d.h, f.w - r, 0, r, f.h] : [f.x + f.w - r - 1, f.y, 1, f.h, f.w - r, 0, r, f.h]); }
  if (t) { const d = donor(0); out.push(d ? [d.x, d.y, d.w, t, 0, 0, f.w, t] : [f.x, f.y + t, f.w, 1, 0, 0, f.w, t]); }
  if (b) { const d = donor(2); out.push(d ? [d.x, d.y + d.h - b, d.w, b, 0, f.h - b, f.w, b] : [f.x, f.y + f.h - b - 1, f.w, 1, 0, f.h - b, f.w, b]); }
  return out;
}
/** each world's clean fills (fillCopies), baked once its sheet is in; null where the page could not bake one */
const cleanFills = new Map<number, Array<HTMLCanvasElement | null | undefined>>();
/** every clean copy baked (a soil fill, fillTile; a lip, lipTile) and the sheet frame's corner it holds (TEST: a piece drawn from one
 *  is that frame of the sheet, not a ground square, groundSeams.test.ts) */
const cleanOrigin = new WeakMap<object, { x: number; y: number }>();
export const cleanCopyOrigin = (c: unknown): { x: number; y: number } | undefined => (typeof c === 'object' && c !== null ? cleanOrigin.get(c) : undefined);
export const isCleanCopy = (c: unknown): boolean => cleanCopyOrigin(c) !== undefined;
/** the bake's time and memory, per world (TEST, tools: soilseam.cjs reports them) */
export const cleanFillStats = new Map<number, { ms: number; bytes: number; count: number }>();
function bakeCleanFills(w: number, img: HTMLImageElement): Array<HTMLCanvasElement | null | undefined> {
  const g = GROUND_FRAMES[w], t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  let bytes = 0, count = 0;
  const out = g.fills.map((f, v) => {
    const plan = fillCopies(w, v);
    if (!plan) return undefined;
    try {
      const c = document.createElement('canvas');
      c.width = f.w;
      c.height = f.h;
      const cx = c.getContext('2d');
      if (!cx) return null;
      // (sheet px onto the copy's px, 1 : 1: no smoothing, so the copy holds the sheet's own pixels)
      cx.imageSmoothingEnabled = false;
      for (const [sx, sy, sw, sh, dx, dy, dw, dh] of plan) cx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      bytes += f.w * f.h * 4;
      count++;
      cleanOrigin.set(c, { x: f.x, y: f.y });
      return c;
    } catch {
      return null;
    }
  });
  cleanFillStats.set(w, { ms: (typeof performance !== 'undefined' ? performance.now() : 0) - t0, bytes, count });
  return out;
}
/**
 * Where world w's soil fill v is drawn from, whole: [source, sx, sy, sw, sh]. The sheet itself for a fill its sheet did not bleed into;
 * its clean copy (fillCopies) for one it did, baked the first time it is asked for after the sheet is in, and again when the phone has
 * taken the copy back (canvasLost.ts). Where a copy cannot be made, the sheet's fill less its cut edges, stretched (as before).
 */
export function fillTile(w: number, v: number, img: HTMLImageElement): [CanvasImageSource, number, number, number, number] {
  const f = GROUND_FRAMES[w].fills[v];
  if (!fillCopies(w, v)) return [img, f.x, f.y, f.w, f.h];
  let cs = cleanFills.get(w);
  if (!cs || (cs[v] && canvasLost(cs[v], 'clean soil fill'))) {
    cs = bakeCleanFills(w, img);
    cleanFills.set(w, cs);
  }
  const c = cs[v];
  if (c) return [c, 0, 0, f.w, f.h];
  return [img, ...fillSrc(f, FILL_TRIM[w]?.[v])];
}

/**
 * The soil tiles covering x0..x1 by y0..y1, laid from the world's origin in a brick bond: row r's tiles start at r * TILE / 2 (the
 * textures are made periodic on that lattice, so the rows meet with no seam).
 */
export function soilCells(x0: number, x1: number, y0: number, y1: number, tile = SOIL_TILE, n = 3): Array<{ x: number; y: number; v: number }> {
  const out: Array<{ x: number; y: number; v: number }> = [];
  for (let r = Math.floor(y0 / tile); r * tile < y1; r++) {
    const off = (((r % 2) + 2) % 2) * (tile / 2);
    for (let c = Math.floor((x0 - off) / tile); c * tile + off < x1; c++) out.push({ x: c * tile + off, y: r * tile, v: soilVariant(c, r, n) });
  }
  return out;
}

let blobs: HTMLCanvasElement | null | undefined;
/** the darkening pass's picture: a soft, tileable field of dark blobs (value noise on a 4 x 4 lattice, wrapped), its alpha 0..0.11 */
function blobField(): HTMLCanvasElement | null {
  if (blobs !== undefined) return blobs;
  blobs = null;
  try {
    const N = 128, L = 4;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d')!;
    const d = g.createImageData(N, N);
    const v = (i: number, j: number) => lookHash(((i % L) + L) % L * 31 + (((j % L) + L) % L) * 977, 83);
    const s = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * L, fy = (y / N) * L;
        const i = Math.floor(fx), j = Math.floor(fy);
        const u = s(fx - i), w = s(fy - j);
        const n = (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) + (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w;
        const k = (y * N + x) * 4;
        d.data[k] = 8; d.data[k + 1] = 5; d.data[k + 2] = 3;
        d.data[k + 3] = Math.round(255 * 0.11 * Math.max(0, Math.min(1, (n - 0.25) / 0.6)));
      }
    }
    g.putImageData(d, 0, 0);
    blobs = c;
  } catch {
    blobs = null;
  }
  return blobs;
}
/** the blob field's repeat in world units: 4 blobs across it, so each is 700-800 units */
const BLOB_PERIOD = 3000;

/**
 * Where the darkening with depth runs at x: the view's top and bottom it is laid out for there ([viewTop, viewBottom]). Given, the
 * darkening is drawn in strips DEPTH_STRIP wide, each laid out for its own x, so it follows one smooth line along the ground: laid out
 * from each bank's own top, a pit's floor (lower) was lighter than the banks either side at the same height, a column of a different
 * shade under every pit (the lead's W3 bands, 2026-10-30).
 */
export type DepthAt = (x: number) => [number, number];
/** the strips the darkening is drawn in when it follows the ground (world units; drawn once, into the ground's squares) */
export const DEPTH_STRIP = 16;

/**
 * Paint the world's soil over the box x0..x1 by top..bottom (already clipped by the caller to the bank's shape), with the darkening
 * passes (`shade`, shadeSoil). `viewBottom`: the bottom of the view, where the soil is darkest. Returns false until the sheet has loaded.
 */
let paintBox: { x0: number; y0: number; x1: number; y1: number } | null = null;
/**
 * The square being painted (world units), or null: what lands wholly outside it is not made at all. A square's painter drew every bank
 * within 380 to its sides, however far under it, each end's rock shaded whole, for a canvas none of it touches: most of 5-1's cost, a level
 * of 93 banks (ENG-STEPFOOT 12-22). Nothing drawn inside changes: each cull drops whole draws, and never moves one.
 */
export function setPaintBox(b: { x0: number; y0: number; x1: number; y1: number } | null): void { paintBox = b; }
/** whether a box lies wholly outside the square being painted (never, when none is) */
export function offSquare(x0: number, y0: number, x1: number, y1: number): boolean {
  return paintBox !== null && (x1 < paintBox.x0 || x0 > paintBox.x1 || y1 < paintBox.y0 || y0 > paintBox.y1);
}

export function drawSoil(
  ctx: C, w: number, x0: number, x1: number, top: number, bottom: number, viewBottom: number, viewTop?: number, shade = true, depthAt?: DepthAt,
): boolean {
  const s = sheet(w);
  if (!s) return false;
  if (x1 <= x0 || bottom <= top || offSquare(x0, top, x1, bottom)) return true;
  const { img, g } = s;
  for (const cell of soilCells(x0, x1, top, bottom, SOIL_TILE, g.fills.length)) {
    if (offSquare(cell.x, cell.y, cell.x + SOIL_TILE + 0.6, cell.y + SOIL_TILE + 0.6)) continue;
    const [src, sx, sy, sw, sh] = fillTile(w, cell.v % g.fills.length, img);
    // (a hair over a tile, so no gap shows between two at any zoom)
    ctx.drawImage(src, sx, sy, sw, sh, cell.x, cell.y, SOIL_TILE + 0.6, SOIL_TILE + 0.6);
  }
  if (shade) shadeSoil(ctx, w, x0, x1, top, bottom, viewBottom, viewTop, depthAt);
  return true;
}

/**
 * drawSoil's tiles with no shading, each cut at the box x0..x1, top..bottom by its own source rect (drawThrift.ts cropToBox): the same
 * pixels as drawSoil under a clip to that box, with no clip and none of a 600-unit tile's area past the box drawn (DRESS-27b: the clip
 * a river laid under its bed's soil was 1 of 2-7's 21-24 clips a frame, and the tiles' overhang counted in its drawImage screens)
 */
export function drawSoilCut(ctx: C, w: number, x0: number, x1: number, top: number, bottom: number): boolean {
  const s = sheet(w);
  if (!s) return false;
  if (x1 <= x0 || bottom <= top) return true;
  const { img, g } = s;
  const T = SOIL_TILE + 0.6;
  for (const cell of soilCells(x0, x1, top, bottom, SOIL_TILE, g.fills.length)) {
    const [src, sx, sy, sw, sh] = fillTile(w, cell.v % g.fills.length, img);
    const c = cropToBox(cell.x, cell.y, T, T, sw, sh, x0, top, x1, bottom);
    if (c) ctx.drawImage(src, sx + c[0], sy + c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
  }
  return true;
}

/**
 * The darkening passes over soil already drawn (the caller clips to it): the large soft blobs, anchored to the world, and darker with
 * depth by the view. drawProtoScene draws them once over every bank's soil together (G3: drawn per bank, two banks' soils overlapping
 * by a unit were darkened twice, a dark line where they met).
 */
export function shadeSoil(ctx: C, w: number, x0: number, x1: number, top: number, bottom: number, viewBottom: number, viewTop?: number, depthAt?: DepthAt): boolean {
  const s = sheet(w);
  if (!s) return false;
  const { g } = s;
  // the large soft darkening, anchored to the world
  const b = paintBox;
  if (b) drawBlobs(ctx, Math.max(x0, b.x0), Math.min(x1, b.x1), Math.max(top, b.y0), Math.min(bottom, b.y1));
  else drawBlobs(ctx, x0, x1, top, bottom);
  // darker with depth, by the view: nothing above where he stands (about the middle of the view), DEPTH_DARK by its bottom, so two
  // banks of different heights side by side are darkened alike and meet with no step
  if (!depthAt) {
    depthBand(ctx, g.deep, x0, x1, top, bottom, viewBottom, viewTop ?? viewBottom - 900);
    return true;
  }
  for (const r of depthRuns(x0, x1, depthAt)) if (!offSquare(r.x0, top, r.x1, bottom)) depthBand(ctx, g.deep, r.x0, r.x1, top, bottom, r.vb, r.vt);
  return true;
}

/** the columns down the side of a rock that hangs (openRock.ts hangSide; the caller clips to the rock): cut from the ground's own fills */
export function drawHangSide(ctx: C, w: number, q: HangSide): void {
  if (w !== 9 || !side || !sideIn) return; const im = side, k = COLUMN_SIDE.scale, W = COLUMN_SIDE.w;
  ctx.save(); ctx.translate(q.x, 0); ctx.scale(q.d, 1);
  for (const o of q.pics) if (!offSquare(q.x - W * k, o.y, q.x + W * k, o.y + o.sh * k)) ctx.drawImage(im, o.sx, o.sy, W, o.sh, 0, o.y, W * k, o.sh * k + 0.4);
  ctx.restore();
}
/** the large soft darkening's blobs over x0..x1 by top..bottom (world units), anchored to the world: shadeSoil, and the end pieces and
 *  lips that take the soil's darkening (shadeLip, shadeEnd) */
function drawBlobs(ctx: C, x0: number, x1: number, top: number, bottom: number) {
  const bf = blobField();
  if (!bf) return;
  for (let by = Math.floor(top / BLOB_PERIOD) * BLOB_PERIOD; by < bottom; by += BLOB_PERIOD)
    for (let bx = Math.floor(x0 / BLOB_PERIOD) * BLOB_PERIOD; bx < x1; bx += BLOB_PERIOD) ctx.drawImage(bf, bx, by, BLOB_PERIOD, BLOB_PERIOD);
}

/** the lip's rows (of 160) each strip of its band's darkening spans (shadeLip): a strip's step is then about 1 of 255 */
const LIP_SHADE_ROWS = 0.75;
/** where the lip's band takes the soil's darkening (world units, with the walking line at y): from none at LIP_MAT (the turf's rooty
 *  underside starts there; above it the moss) to the soil's whole darkening where its bottom starts to fade (featherLipBand), then down
 *  with that fade to none just past the band's bottom (LIP_BAND), where the soil shows through it: [start, whole, end] */
export function lipShadeRows(w: number, y: number): [number, number, number] | null {
  const g = GROUND_FRAMES[w];
  if (!g) return null;
  const h = (LIP_W * g.lip.h) / g.lip.w, top = y - g.lip.surf * h, r = h / g.lip.h;
  const band = LIP_BAND * g.lip.h;
  return [top + LIP_MAT * h, top + (band - BAND_FEATHER) * r, top + (band + 2) * r];
}
/** how far under the walking line a bank's soil starts, at most (world units): tucked up behind its lip's solid band */
export const SOIL_TUCK = 6;
/**
 * Where a bank's soil starts, with the walking line at y: SOIL_TUCK under it, or higher where the world's lip starts to fade before that
 * (lipShadeRows: from there down the lip is see-through and stands on the soil behind it). World 5's lip carries its moss above the line
 * and starts to fade 2 under it: with its soil at 6, every bank showed the backdrop in a thin line under the moss (ENG-STEPFOOT).
 */
export function soilTopAt(w: number, y: number): number {
  const rows = lipShadeRows(w, y);
  return rows ? y + Math.max(0, Math.min(SOIL_TUCK, Math.floor(rows[1] - y) - 1)) : y + SOIL_TUCK;
}
/**
 * The soil's darkening (shadeSoil: the blobs and the darkening with depth, the same arguments as the soil under it) laid over a lip
 * already drawn along x0..x1 with the walking line at y, on the pixels there ('source-atop'), as much as the lip covers them: from none at
 * LIP_MAT to whole where the band's bottom starts to fade (featherLipBand), then down with the fade to none past the band's bottom, where
 * only the soil (darkened already) shows (lipShadeRows), in strips LIP_SHADE_ROWS apart. ENG-SOILSEAM: the soil was darkened and the lip,
 * drawn after it, was not, so the band's straight bottom stood as a lighter stripe with a hard edge along every bank (4-7's first bank: lip
 * 91, the soil under it 79). Its moss above LIP_MAT and the roots hanging under the band are as drawn.
 */
export function shadeLip(ctx: C, w: number, x0: number, x1: number, y: number, viewBottom: number, viewTop?: number, depthAt?: DepthAt): boolean {
  if (!sheet(w)) return false;
  const rows = lipShadeRows(w, y), g = GROUND_FRAMES[w];
  if (!rows || x1 <= x0) return true;
  const [a, m, e] = rows, r = (LIP_W * g.lip.h) / g.lip.w / g.lip.h;
  // (a strip never thinner than one device pixel, from the context's own transform: thinner, its clip's edges lost part of the darkening,
  //  the band 0.07 short of the soil at a 1x zoom, ENG-SOILSEAM's toy)
  const tm = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null, py = tm ? Math.hypot(tm.c, tm.d) : 0;
  const n = Math.max(2, Math.ceil((e - a) / Math.max(LIP_SHADE_ROWS * r, py > 0 ? 1 / py : 0))), step = (e - a) / n;
  for (let i = 0; i < n; i++) {
    // (whole for the 3 rows before the fade starts: the band's last whole rows take the soil's whole darkening)
    const ya = a + i * step, mid = ya + step / 2, m0 = m - 3 * r;
    const k = mid <= m0 ? (mid - a) / (m0 - a) : mid <= m ? 1 : (e - mid) / (e - m);
    if (!(k > 0) || offSquare(x0, ya, x1, ya + step)) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, ya, x1 - x0, step);
    ctx.clip();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha *= Math.min(1, k);
    shadeSoil(ctx, w, x0, x1, ya, ya + step, viewBottom, viewTop, depthAt);
    ctx.restore();
  }
  return true;
}

/**
 * The bands the darkening with depth is drawn in over x0..x1 when it follows the ground (shadeSoil): DEPTH_STRIP strips, each laid out
 * from the line at its middle, strips where the line runs level joined into one band (over a flat bank, one gradient). The paint gate
 * reads these same bands (tools/engine/paintFall.ts depthSteps, R-165.451): what is drawn, not a copy of the rule.
 */
export function depthRuns(x0: number, x1: number, depthAt: DepthAt): Array<{ x0: number; x1: number; vt: number; vb: number }> {
  const out: Array<{ x0: number; x1: number; vt: number; vb: number }> = [];
  let run = -1, rt = 0, rb = 0;
  for (let x = Math.floor(x0 / DEPTH_STRIP) * DEPTH_STRIP; x < x1; x += DEPTH_STRIP) {
    const [vt, vb] = depthAt(x + DEPTH_STRIP / 2).map(Math.round);
    if (run >= 0 && (vt !== rt || vb !== rb)) out.push({ x0: Math.max(x0, run), x1: x, vt: rt, vb: rb });
    if (run < 0 || vt !== rt || vb !== rb) { run = x; rt = vt; rb = vb; }
  }
  if (run >= 0) out.push({ x0: Math.max(x0, run), x1, vt: rt, vb: rb });
  return out;
}

/** the darkening with depth over x0..x1: nothing above the view's middle, DEPTH_DARK by its bottom and below */
function depthBand(ctx: C, deep: GroundSheet['deep'], x0: number, x1: number, top: number, bottom: number, viewBottom: number, vt: number) {
  const y0 = vt + (viewBottom - vt) * 0.5;
  const gr = bottom > y0 && typeof ctx.createLinearGradient === 'function' ? ctx.createLinearGradient(0, y0, 0, viewBottom) : null;
  if (!gr) return;
  gr.addColorStop(0, `rgba(${deep[0]},${deep[1]},${deep[2]},0)`);
  gr.addColorStop(1, `rgba(${deep[0]},${deep[1]},${deep[2]},${DEPTH_DARK})`);
  ctx.fillStyle = gr;
  const a = Math.max(top, y0);
  ctx.fillRect(x0, a, x1 - x0, Math.min(bottom, viewBottom) - a);
  if (bottom > viewBottom) {
    ctx.fillStyle = `rgba(${deep[0]},${deep[1]},${deep[2]},${DEPTH_DARK})`;
    ctx.fillRect(x0, viewBottom, x1 - x0, bottom - viewBottom);
  }
}

/** where nothing grows: the level's hot ground (World 9, heatGround.ts; ART-W6, 12-25). The lip, with its moss and its flowers, is left out there: a piece paints that top itself. Said as a level begins, before its ground is baked */
let barren: ReadonlyArray<{ x0: number; x1: number; y: number }> = [];
export const setBarren = (rows: ReadonlyArray<{ x0: number; x1: number; y: number }>): void => { barren = rows; };
export const isBarren = (x: number, y: number, by = 14): boolean => barren.some((q) => x > q.x0 - by && x < q.x1 + by && Math.abs(q.y - y) < 6);
/** World 9's flower strips: where nothing stands over the line, in world px along each strip's LIP_W (reference/art/w9-pepper/lipgaps.py; measure again if the strips are painted anew). A strip that ends in the open, or at hot ground, ends its
 *  flowers in such a gap: cut off where the rock ends, half a flower stood there with a ruler's edge (9-1's crest; ENG-W6LEAF, ART-W6, 12-28) */
const LIP_GAPS: Readonly<Record<number, ReadonlyArray<ReadonlyArray<readonly [number, number]>>>> = { 9: [
  [[12, 21], [48, 66], [70, 110], [130, 145], [151, 158], [162, 182], [195, 200], [229, 232], [261, 273], [300, 333], [362, 371], [397, 406], [408, 417], [420, 446], [452, 462], [481, 497], [502, 509], [512, 531], [546, 549], [579, 581], [611, 623], [650, 685]],
  [[12, 22], [47, 95], [102, 110], [129, 183], [194, 205], [228, 232], [261, 274], [300, 334], [363, 373], [397, 445], [453, 460], [479, 532], [538, 555], [578, 582], [610, 623], [650, 685]],
  [[12, 22], [47, 91], [103, 112], [130, 182], [192, 200], [230, 233], [268, 272], [302, 333], [361, 372], [397, 441], [453, 462], [479, 532], [543, 550], [579, 582], [618, 622], [651, 685]],
] };
/** the next place at x or beyond it (`way` 1: to the right, -1: to the left) where a strip may end its flowers */
export function lipGap(w: number, x: number, way: 1 | -1): number {
  const all = LIP_GAPS[w]; if (!all) return x;
  for (let t = Math.floor(x / LIP_W), n = 0; n < 3; t += way, n++) { const row = all[((t % all.length) + all.length) % all.length], u = x - t * LIP_W, hit = way > 0 ? row.find((q) => q[1] >= u) : [...row].reverse().find((q) => q[0] <= u); if (hit) return t * LIP_W + (way > 0 ? (u < hit[0] ? hit[0] + 1 : u) : u > hit[1] ? hit[1] - 1 : u); }
  return x;
}
/** where each of those strips is bare ground from its top down (columns of its frame; on the firm-edged sheet of a level's own, sheetSkin.ts, clear of the notches in its foot), and the row down to which that ground is laid at an end: below the lowest flower; a foot that is straight goes with it, one that is not stays */
const LIP_BARE: Readonly<Record<number, { own: ReadonlyArray<readonly [number, number]>; firm: ReadonlyArray<readonly [number, number]> }>> = { 9: { own: [[444, 474], [444, 474], [446, 474]], firm: [[976, 1001], [978, 1001], [972, 1001]] } };
const bareLow = (w: number): number => (skinFirm(w) ? 74 : 82);
/** of each column of a strip: `ground`, the row its ground begins at, and `high`, the topmost row with anything on it (a blade of grass may lean out over a column it does not stand on) */
const lipTops = new WeakMap<object, { ground: Int16Array; high: Int16Array } | null>();
function lipTopsOf(src: CanvasImageSource, l: { w: number; h: number }): { ground: Int16Array; high: Int16Array } | null {
  const known = lipTops.get(src as object); if (known !== undefined) return known;
  let t: { ground: Int16Array; high: Int16Array } | null = null;
  try {
    const d = (src as HTMLCanvasElement).getContext?.('2d')?.getImageData(0, 0, l.w, l.h).data;
    if (d) { const on = (x: number, r: number) => d[(r * l.w + x) * 4 + 3] > 128; t = { ground: new Int16Array(l.w), high: new Int16Array(l.w) }; for (let x = 0; x < l.w; x++) { let r = 62, k = LIP_INSET; while (r > 0 && on(x, r - 1)) r--; while (k < r && !on(x, k)) k++; t.ground[x] = r; t.high[x] = k; } }
  } catch { t = null; }
  lipTops.set(src as object, t); return t;
}
/** the ground's own top round column c of a strip, `way` into it (rows): the lowest of a few columns, so that no blade of grass on it counts */
function lipTop(src: CanvasImageSource, l: { w: number; h: number }, c: number, way: 1 | -1): number | null {
  const t = lipTopsOf(src, l); if (!t) return null;
  let low = 0; for (let i = 0; i < 5; i++) low = Math.max(low, t.ground[Math.max(0, Math.min(l.w - 1, Math.round(c) + way * i))]); return low;
}
/** the next place at x or beyond it (`way`) where a strip's flowers may end: in a gap (lipGap), and not through a blade of grass there; none in that gap: the gap it is, for a whole flower is worth more than a blade */
function lipEnd(w: number, x: number, way: 1 | -1, ls: ReadonlyArray<{ x: number; y: number; w: number; h: number }>, img: HTMLImageElement): number {
  const g = lipGap(w, x, way); if (!LIP_GAPS[w]) return g;
  for (let e = g; Math.abs(e - g) < 24; e += way * 0.7) {
    if (Math.abs(lipGap(w, e, way) - e) > 0.01) break; // (out of this gap)
    const t = Math.floor(e / LIP_W), l = ls[((t % ls.length) + ls.length) % ls.length], [src] = lipTile(w, l, img), T = lipTopsOf(src, l), c = Math.min(l.w - 1, Math.floor(((e - t * LIP_W) * l.w) / LIP_W)); if (!T) return g;
    let low = 0; for (let k = Math.max(0, c - 7); k <= Math.min(l.w - 1, c + 7); k++) low = Math.max(low, T.ground[k]);
    if (T.high[c] >= low - 5) return e;
  }
  return g;
}
/** p..q of a lip at an end of its flowers, with no flower to cut: the bare ground of the strip that goes on beside it (`way` 1: to the right of q, -1: to the left of p), its top meeting that strip's, its foot where it is */
function layBare(ctx: C, w: number, p: number, q: number, way: 1 | -1, top: number, h: number, ls: ReadonlyArray<{ x: number; y: number; w: number; h: number }>, img: HTMLImageElement): void {
  const at = way > 0 ? q : p, t = Math.floor(at / LIP_W), n = ((t % ls.length) + ls.length) % ls.length, l = ls[n], stretch = LIP_BARE[w]?.[skinFirm(w) ? 'firm' : 'own'][n]; if (!stretch) return;
  const [src, bx, by] = lipTile(w, l, img), u = l.w / LIP_W, k = h / l.h, long = (stretch[1] - stretch[0]) / u;
  const foot = bareLow(w), a = lipTop(src, l, (at - t * LIP_W) * u, way), b = lipTop(src, l, stretch[0], 1), high = a === null || b === null ? 1 : (foot - a) / (foot - b);
  // (away from the strip beside it, piece by piece, every other one turned round: no seam within. Each stretch slopes down from its first column: that one lies at the strip, so the ground comes down to the hot one)
  for (let done = 0, odd = false; done < q - p - 0.01; done += long, odd = !odd) {
    const len = Math.min(long, q - p - done), x = way > 0 ? q - done - len : p + done, from = odd ? stretch[1] - len * u : stretch[0], turn = way > 0 !== odd, deep = (foot - LIP_INSET) * high;
    ctx.save(); if (turn) { ctx.translate(2 * x + len, 0); ctx.scale(-1, 1); }
    ctx.drawImage(src, bx + from, by + LIP_INSET, len * u, foot - LIP_INSET, x, top + (foot - deep) * k, len, deep * k); ctx.restore();
  }
}
/** the top lip along x0..x1 with Pokey's walking line at y (repeats laid from the world's origin, so touching banks run on as one) */
export function drawLip(ctx: C, w: number, x0: number, x1: number, y: number, view?: { x0: number; x1: number }, /** which of its ends lies in the open */ ends?: { left: boolean; right: boolean }): boolean {
  const s = sheet(w);
  if (!s) return false;
  const { img, g } = s;
  // (several lips sharing their ends, taken in turn: the same one comes back only every third repeat, 2100 units: G1)
  const ls = g.lips ?? [g.lip];
  const f = g.lip;
  const h = (LIP_W * f.h) / f.w;
  const a = Math.max(x0, view ? view.x0 - LIP_W : -Infinity), b = Math.min(x1, view ? view.x1 + LIP_W : Infinity);
  const top = y - f.surf * h;
  if (offSquare(a, top, b, top + h)) return true;
  const dry = barren.length ? barren.filter((q) => Math.abs(q.y - y) < 6 && q.x1 > a - LIP_W && q.x0 < b + LIP_W).sort((q, r) => q.x0 - r.x0) : barren;
  const cut = dry.length > 0 || !!ends?.left || !!ends?.right;
  const bare: Array<[number, number, 1 | -1]> = [];
  if (cut) {
    // (its ground from end to end, its flowers from gap to gap: lipGap. Where a flower would be cut: at hot ground the strip's own bare ground stands instead, layBare; at an end in the open
    //  the end piece's own rock covers the ground from a few px under the line down, and the line itself stood out past it)
    ctx.save(); ctx.beginPath(); const low = top + ((bareLow(w) - 1) * h) / f.h /* (a row over the bare ground's foot: no hair between the two) */, part = (p: number, q: number, way: 1 | -1, open: boolean) => { if (q <= p) return; if (open) ctx.rect(p, y + 5, q - p, low - y - 5); else bare.push([p, q, way]); };
    // (where the two meet is on a whole pixel: over half a one each their foot, fading out, shone through as a hair)
    const at = ctx.getTransform?.(), even = (x: number) => (at && at.a > 0 && !at.b && !at.c ? (Math.round(x * at.a + at.e) - at.e) / at.a : x);
    const lay = (p: number, q: number, l: boolean, r: boolean) => { if (q <= p) return; const gl = l ? lipEnd(w, p, 1, ls, img) : p, gr = r ? lipEnd(w, q, -1, ls, img) : q, m = gl > p ? Math.min(q, even(gl)) : p, n = gr < q ? Math.max(m, even(gr)) : q; ctx.rect(p, low, q - p, top + h + 4 - low); if (n > m) ctx.rect(m, top - 4, n - m, low - top + 4); part(p, m, 1, !!ends?.left && p === x0); part(n, q, -1, !!ends?.right && q === x1); };
    let from = ends?.left ? x0 : a - LIP_W, open = !!ends?.left; for (const q of dry) { lay(from, q.x0 + 6, open, true); if (q.x1 - 6 > from) { from = q.x1 - 6; open = true; } } lay(from, ends?.right ? x1 : b + LIP_W, open, !!ends?.right); ctx.clip();
  }
  for (let x = Math.floor(a / LIP_W) * LIP_W; x < b; x += LIP_W) {
    if (offSquare(x, top, x + LIP_W + 0.6, top + h)) continue;
    const l = ls[((Math.round(x / LIP_W) % ls.length) + ls.length) % ls.length];
    // (clear of the soil row packed above it, each row drawn where the whole frame put it: lipSrc)
    const [sx, sy, sw, sh] = lipSrc(l);
    const k = h / l.h;
    // (from the lip with its keying fringe recoloured: lipTile)
    const [src, bx, by] = lipTile(w, l, img);
    ctx.drawImage(src, sx - l.x + bx, sy - l.y + by, sw, sh, x, top + (sy - l.y) * k, LIP_W + 0.6, sh * k);
  }
  if (cut) ctx.restore();
  for (const [p, q, way] of bare) layBare(ctx, w, p, q, way, top, h, ls, img);
  return true;
}

/** where a lip's underside starts, as a share of its height: in every world's lips the moss band ends at row 79-81 of 160, and from about
 *  row 59 it is the turf's rooty underside (R-165.441) */
export const LIP_MAT = 0.37;
/** the underside's art at its two ends fades out over this many units (no straight end on a strip) */
const UNDER_FADE = 28;
/** the band's bottom (row 80 of 160 in every world): the roots under it are hung a little longer under a bank than along its top */
const LIP_BAND = 0.5;
/** how much longer (R-165.441: at the top's length, 20-25 units, they read as a fringe, not roots) */
const ROOTS_LONG = 1.8;
/** the underside's turf is in the overhang's shade: darkened toward the world's deep tone by this much (World 2's lip has a pale clay rim
 *  under its grass, which under a bank stood as a cream stripe across 2-6's earth wall) */
const UNDER_TURF_SHADE = 0.55;
/** baked undersides kept (one a floating bank; a stage has one or two), the oldest let go */
const UNDER_KEEP = 4;
/** how fine an underside is baked (canvas px a world unit: the ground's squares are painted at about 2-3) */
const UNDER_RES = 3;
const underBakes = new Map<string, HTMLCanvasElement | null>();

/** the part of a picture (`pw` x `ph` px, laid over `on`) that a square `box` of the ground sees: whole px of the picture and a few over, which the filter reads; null: none of it */
export function partFor(box: { x0: number; y0: number; x1: number; y1: number }, on: { x: number; y: number; w: number; h: number }, pw: number, ph: number): { sx: number; sy: number; sw: number; sh: number; x: number; y: number; w: number; h: number } | null {
  if (on.x > box.x1 || on.x + on.w < box.x0 || on.y > box.y1 || on.y + on.h < box.y0) return null;
  const kx = pw / on.w, ky = ph / on.h, OVER = 8;
  const sx = Math.max(0, Math.floor((box.x0 - on.x) * kx) - OVER), ex = Math.min(pw, Math.ceil((box.x1 - on.x) * kx) + OVER);
  const sy = Math.max(0, Math.floor((box.y0 - on.y) * ky) - OVER), ey = Math.min(ph, Math.ceil((box.y1 - on.y) * ky) + OVER);
  return { sx, sy, sw: ex - sx, sh: ey - sy, x: on.x + sx / kx, y: on.y + sy / ky, w: (ex - sx) / kx, h: (ey - sy) / ky };
}

/**
 * A bank's painted underside where open space lies under it (R-165.441, protoArt.ts drawBankArt): the lip's own turf underside (the moss
 * band's rooty lower half and the roots hanging from it) laid along the soil's bottom edge `edge(x)` over x0..x1, `hide` units of it up
 * under the soil, which the caller draws next, so the soil's edge covers where it starts. Faded out at both ends. Baked once per bank
 * (`key`: its world, place and size) and drawn as one image; false until the sheet has loaded, or where the page cannot bake it.
 */
export function drawUnderside(ctx: C, w: number, key: string, x0: number, x1: number, edge: (x: number) => number, hide: number): boolean {
  const s = sheet(w);
  if (!s || x1 - x0 < 2 * UNDER_FADE) return false;
  const { img, g } = s;
  const ls = g.lips ?? [g.lip];
  const k = g.lip.w / LIP_W;
  const sy0 = Math.round(g.lip.h * LIP_MAT), sb = Math.round(g.lip.h * LIP_BAND);
  // (in world units: the band's part, then its roots hung ROOTS_LONG long)
  const bandH = (sb - sy0) / k, rootH = ((g.lip.h - LIP_INSET - sb) / k) * ROOTS_LONG;
  let lo = Infinity, hi = -Infinity;
  for (let x = x0; x <= x1; x += 2) { const y = edge(x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const oy = lo - hide, H = hi - lo + hide + bandH + rootH + 2, W = x1 - x0;
  const id = `${w}:${key}`;
  let cv = underBakes.get(id);
  if (cv && canvasLost(cv, 'bank underside')) cv = undefined;
  if (cv === undefined) {
    cv = null;
    try {
      const c = document.createElement('canvas');
      c.width = Math.ceil(W * UNDER_RES);
      c.height = Math.ceil(H * UNDER_RES);
      const b = c.getContext('2d')!;
      b.scale(UNDER_RES, UNDER_RES);
      // (in slices 2 units wide, each hung from the edge where it is: the strip follows the soil's bottom, its own painted edge and
      // roots under it)
      for (let x = x0; x < x1; ) {
        const t = Math.floor(x / LIP_W);
        const xe = Math.min(x1, x + 2, (t + 1) * LIP_W);
        const l = ls[(((t + 1) % ls.length) + ls.length) % ls.length];
        const [src, bx, by] = lipTile(w, l, img);
        const sx = bx + (x - t * LIP_W) * k, top = edge((x + xe) / 2) - hide - oy;
        b.drawImage(src, sx, by + sy0, (xe - x) * k, sb - sy0, x - x0, top, xe - x + 0.3, bandH + 0.3);
        b.drawImage(src, sx, by + sb, (xe - x) * k, g.lip.h - LIP_INSET - sb, x - x0, top + bandH, xe - x + 0.3, rootH);
        x = xe;
      }
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.globalCompositeOperation = 'source-atop';
      b.fillStyle = `rgba(${g.deep[0]},${g.deep[1]},${g.deep[2]},${UNDER_TURF_SHADE})`;
      b.fillRect(0, 0, c.width, c.height);
      b.globalCompositeOperation = 'destination-in';
      const f = UNDER_FADE / W;
      const gr = b.createLinearGradient(0, 0, c.width, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(f, 'rgba(0,0,0,1)');
      gr.addColorStop(1 - f, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      b.fillStyle = gr;
      b.fillRect(0, 0, c.width, c.height);
      cv = c;
    } catch {
      cv = null;
    }
    underBakes.set(id, cv);
    for (const [k2, old] of underBakes) {
      if (underBakes.size <= UNDER_KEEP) break;
      if (old) old.width = old.height = 0;
      underBakes.delete(k2);
    }
  }
  if (!cv) return false;
  // (ENG-LIGHT, lean: a square of the ground takes its own part of it; the whole of a wide one was read again for every square it crosses, 15 ms of a 20 ms square)
  if (isLean() && paintBox) {
    const q = partFor(paintBox, { x: x0, y: oy, w: W, h: H }, cv.width, cv.height);
    if (q) ctx.drawImage(cv, q.sx, q.sy, q.sw, q.sh, q.x, q.y, q.w, q.h);
    return true;
  }
  ctx.drawImage(cv, x0, oy, W, H);
  return true;
}

/**
 * How far inside its frame a lip is sampled at its top and bottom, in sheet pixels. Lips 0 and 1 are packed right under the soil fills,
 * and the sheet row above them is opaque soil in every world: drawn to the frame's top edge, the filter pulled that row in, and every
 * bank's lip laid a one-row line of soil at alpha ~95 straight across the backdrop, 30-40 units above the ground (R-165.243: the lead's
 * 1-1 and 1-7 stills, every World 1 stage). A lip's top rows are clear in Worlds 1-5, 9 and 10 (its ink starts 4-30 rows down) and hold
 * only the cut tips of a few blades in 6-8; its bottom rows are clear in all ten. Four rows is the pull at a quarter size, where the
 * filter reads two half-size texels past the edge. The sides are not cut: the lips share their ends, so the piece beside one in the
 * sheet is its own continuation, and a cut would show at every repeat.
 */
export const LIP_INSET = 4;
/** how much warmer (red minus blue, of 255) than the band just above it an edge pixel must be to be the keying's fringe (despillLip) */
export const FRINGE_WARM = 6;
/** how much warmer than its band a lip's edge must be along most of it (the median column) for the lip to have a fringe at all: the clean
 *  sheets' lips reach 6.3 (World 6's first), the fringed ones 10.3 and up (World 7's third; World 10's third, 5.7, the faintest, stays) */
export const FRINGE_LIP = 9;
/**
 * THE LIP'S FRINGE (ENG-SOILSEAM, the lead 6:01 PM): the lip strips of Worlds 3, 4, 7, 8, 9 and 10 carry a warm, pinkish fringe along
 * their band's bottom edge, left by the keying they were cut out with (World 4: rows 77-81 of 160 go from the band's (66,96,103) to
 * (96,94,96)), a thin reddish line straight along every bank at the band's bottom. In each column of a lip's pixels (`px`, RGBA, w x h):
 * the band is the longest run of opaque rows (alpha 250 or more); the rows from 3 above its last row to 3 below it whose pixel is more than
 * FRINGE_WARM warmer than the band 5-7 rows above take that band's colour, their alpha kept. Only on a lip that has a fringe: its edge
 * more than FRINGE_LIP warmer than its band along most of it (the median column); a lip without (Worlds 1, 2, 5, 6) is left as painted,
 * every pixel. A column whose longest run is a root hanging on below the band is left as painted too. Returns the pixels changed.
 */
export function despillLip(px: Uint8ClampedArray, w: number, h: number): number {
  // (each column: its band's last opaque row and the band's colour 5-7 rows above it; then how much warmer its edge is than that)
  const ends: number[] = [], cols: number[][] = [], warmer: number[] = [];
  for (let x = 0; x < w; x++) {
    let end = -1, len = 0, run = -1;
    for (let y = 0; y <= h; y++) {
      const a = y < h ? px[(y * w + x) * 4 + 3] : 0;
      if (a >= 250) { if (run < 0) run = y; }
      else if (run >= 0) { if (y - run > len) { len = y - run; end = y - 1; } run = -1; }
    }
    if (end < 7 || len < 10) continue;
    let r = 0, g = 0, b = 0;
    for (let y = end - 7; y <= end - 5; y++) { const i = (y * w + x) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; }
    r /= 3; g /= 3; b /= 3;
    let most = -Infinity;
    for (let y = end - 3; y <= Math.min(h - 1, end + 3); y++) { const i = (y * w + x) * 4; if (px[i + 3]) most = Math.max(most, px[i] - px[i + 2] - (r - b)); }
    ends.push(x, end);
    cols.push([r, g, b]);
    warmer.push(most);
  }
  // (a lip whose edge is, along most of it, no warmer than its band has no fringe: it is left as painted, every pixel)
  const sorted = warmer.filter((v) => v > -Infinity).sort((u, v) => u - v);
  if (!sorted.length || sorted[sorted.length >> 1] <= FRINGE_LIP) return 0;
  let changed = 0;
  for (let c = 0; c < cols.length; c++) {
    const x = ends[2 * c], end = ends[2 * c + 1], [r, g, b] = cols[c];
    for (let y = end - 3; y <= Math.min(h - 1, end + 3); y++) {
      const i = (y * w + x) * 4;
      if (!px[i + 3] || px[i] - px[i + 2] - (r - b) <= FRINGE_WARM) continue;
      px[i] = r; px[i + 1] = g; px[i + 2] = b;
      changed++;
    }
  }
  return changed;
}
/** how many of a lip's rows (of its 160) its band's bottom is faded out over (featherLipBand): ~8 world units, 12-24 px on a phone */
export const BAND_FEATHER = 12;
/**
 * THE BAND'S STRAIGHT BOTTOM (ENG-SOILSEAM, the lead 6:38 PM): every lip strip's moss band ends on one row (80 of 160), so where the
 * band meets the soil a straight edge ran along every bank. In each column of a lip's pixels (`px`, RGBA, w x h) the band is the longest
 * run of opaque rows (alpha 250 or more), found as despillLip finds it, and each column's edge followed down from just above the lip's
 * typical band bottom (so a band split by its own outline row is faded at its real edge, not left as a dash); its alpha is faded from whole BAND_FEATHER rows above its last
 * row to nothing just past it (the partly see-through rows under it with it), so the band melts into the soil under it at each column's
 * own edge. A column whose longest run is a root hanging on below the band, and every row above the fade (the moss and its tufts), keep
 * their own alpha. Returns the pixels changed.
 */
export function featherLipBand(px: Uint8ClampedArray, w: number, h: number, rows = BAND_FEATHER): number {
  // (the band's bottom row in most columns: a column whose run ends far below it is a root, left as painted)
  const ends: number[] = new Array(w).fill(-1);
  for (let x = 0; x < w; x++) {
    let end = -1, len = 0, run = -1;
    for (let y = 0; y <= h; y++) {
      const a = y < h ? px[(y * w + x) * 4 + 3] : 0;
      if (a >= 250) { if (run < 0) run = y; }
      else if (run >= 0) { if (y - run > len) { len = y - run; end = y - 1; } run = -1; }
    }
    if (len >= 10) ends[x] = end;
  }
  const found = ends.filter((e) => e >= 0).sort((a, b) => a - b);
  if (!found.length) return 0;
  const typical = found[found.length >> 1];
  let changed = 0;
  for (let x = 0; x < w; x++) {
    // (this column's edge: followed down from just above the lip's typical band bottom, through the band's dark outline rows too (alpha
    //  128 or more); a column the band does not reach there has none; one whose run goes on far below is a root)
    const from = typical - 3;
    if (from < rows || px[(from * w + x) * 4 + 3] < 128) continue;
    let end = from;
    while (end + 1 < h && px[((end + 1) * w + x) * 4 + 3] >= 128) end++;
    if (end > typical + 6) continue;
    // (whole at end - rows, nothing at end + 2: the band's own last rows and the edge rows under it)
    for (let y = end - rows + 1; y < Math.min(h, end + 4); y++) {
      const k = Math.max(0, Math.min(1, (end + 2 - y) / (rows + 1)));
      const i = (y * w + x) * 4 + 3, a = Math.round(px[i] * k);
      if (a !== px[i]) { px[i] = a; changed++; }
    }
  }
  return changed;
}
/** each lip with its fringe recoloured (despillLip), baked once its sheet is in, by `world:x,y`; null where the page could not */
const cleanLips = new Map<string, HTMLCanvasElement | null>();
/** the despill's time, memory and pixels changed, per world (TEST, tools: soilseam.cjs reports them) */
export const cleanLipStats = new Map<number, { ms: number; bytes: number; count: number; changed: number }>();
/**
 * Where lip `l` of world w is drawn from: [source, x, y] of its frame's corner, the despilled copy (despillLip) when it could be made,
 * else the sheet (its frame where GROUND_FRAMES puts it). Baked the first time it is asked for after the sheet is in, and again when the
 * phone has taken the copy back.
 */
export function lipTile(w: number, l: { x: number; y: number; w: number; h: number }, img: HTMLImageElement): [CanvasImageSource, number, number] {
  const id = `${w}:${l.x},${l.y}`;
  let c = cleanLips.get(id);
  if (c && canvasLost(c, 'clean lip')) c = undefined;
  if (c === undefined) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    c = null;
    let changed = 0;
    try {
      const cv = document.createElement('canvas');
      cv.width = l.w;
      cv.height = l.h;
      const x = cv.getContext('2d', { willReadFrequently: true });
      if (x) {
        x.drawImage(img, l.x, l.y, l.w, l.h, 0, 0, l.w, l.h);
        const d = x.getImageData(0, 0, l.w, l.h);
        changed = despillLip(d.data, l.w, l.h);
        if (!skinFirm(w)) featherLipBand(d.data, l.w, l.h);
        x.putImageData(d, 0, 0);
        c = cv;
        cleanOrigin.set(cv, { x: l.x, y: l.y });
      }
    } catch {
      c = null;
    }
    cleanLips.set(id, c);
    const st = cleanLipStats.get(w) ?? { ms: 0, bytes: 0, count: 0, changed: 0 };
    cleanLipStats.set(w, { ms: st.ms + ((typeof performance !== 'undefined' ? performance.now() : 0) - t0), bytes: st.bytes + (c ? l.w * l.h * 4 : 0), count: st.count + (c ? 1 : 0), changed: st.changed + changed });
  }
  return c ? [c, 0, 0] : [img, l.x, l.y];
}
/** the part of a lip a repeat is drawn from (its frame, LIP_INSET in from its top and bottom, its full width) */
export function lipSrc(l: { x: number; y: number; w: number; h: number }): [number, number, number, number] {
  return [l.x, l.y + LIP_INSET, l.w, l.h - 2 * LIP_INSET];
}

/** how far under the walking line an end piece's turf goes, the part of it that runs far in; under it the rock keeps close to its face */
export const END_TURF = 47;
/** how far in from the bank's end at x its end piece runs (world units) */
export function endPieceIn(w: number, x: number): number {
  const g = GROUND_FRAMES[w];
  if (!g) return 0;
  const e = endFrame(g, x);
  return (e.cx * e.w * END_H) / e.h;
}

/** how far the wobble's centre keeps out from the bank's other side (its swing is at most 19), and the depth it eases out over */
export const FACE_CLEAR = 28, FACE_EASE = 120;
/** the worlds whose bank ends go on down from the painted rock's foot without a jump (the worlds built before keep their proven picture till they are looked at) */
const FACE_JOINS: ReadonlySet<number> = new Set([7]);
/** how far under its walking line a held pillar begins to lean: its painted rock is gone by there (protoArt.ts, 246) */
const SWAY_FROM = 236;

/**
 * The bank end's shape for a right end at x (the walkable end) with the walking line at y: where the face runs at each height, down to
 * `bottom` (below the painted piece the edge carries on down with a wobble). For a left end, mirrored about x.
 */
export function endFace(w: number, x: number, y: number, bottom: number, right: boolean, inner?: number, hold?: number): Array<[number, number]> {
  const g = GROUND_FRAMES[w];
  if (!g) return [[x, y], [x, bottom]];
  const e = endFrame(g, x);
  const k = END_H / e.h;
  const ew = e.w * k;
  const dir = right ? 1 : -1;
  // the piece's own corner (share cx of its width) sits on the end of the walkable top
  const px = (u: number) => x + dir * (u - e.cx) * ew;
  const top = y - e.surf * END_H;
  const pts: Array<[number, number]> = [];
  const seed = Math.round(x), rough = hold === undefined ? 1 : 0.4 * Math.min(1, hold / 28);
  if (hold === undefined) for (let i = 0; i < e.face.length; i++) pts.push([px(e.face[i]), top + (END_H * i) / (e.face.length - 1)]);
  // (held: a hair behind the rock's own held edge; past where the rock has gone out into the soil a little uneven, never ruled straight)
  else for (let yy = top; yy <= top + END_H; yy += HELD_STEP) {
    const low = Math.max(0, Math.min(1, (yy - y - 240) / 30));
    const back = paintedBack(w, e, yy - y);
    pts.push([x - dir * ((yy - y < HELD_TOP - 2 * HELD_STEP ? back : heldBack(back, hold)) + 1.2 + low * rough * (3 + 6 * Math.sin(yy / 13 + x))), yy]);
  }
  // (a pillar leans a little to and fro on its way down, both its edges alike, so it keeps its width: held close they stood as two ruled lines
  //  the whole height of the screen, 5-1 upright. From under its rock on, which keeps to the straight face)
  const sway = (yy: number): number => {
    if (hold === undefined || inner === undefined) return 0;
    const t = yy - y - SWAY_FROM, c = (x + inner) / 2, u = Math.max(0, Math.min(1, t / 90));
    return u * u * (3 - 2 * u) * Math.min(15, Math.abs(x - inner) * 0.2) * (0.65 * Math.sin(t / 38 + c) + 0.35 * Math.sin(t / 16 + c * 1.7));
  };
  const [lx, ly] = pts[pts.length - 1];
  if (hold !== undefined) for (const q of pts) q[0] += sway(q[1]);
  // (`inner`: the bank's other side. On a bank narrower than the piece's foot comes in (a 60-wide wall), the wobble swung back in past
  // that side, the soil's outline crossed itself, and past the floor's end nothing was painted from about 240 under the wall's foot down:
  // the lead's corner still, ENG-GROUND-e. Its centre keeps FACE_CLEAR out from that side, eased in over FACE_EASE, the wobble kept)
  const base = inner === undefined ? lx : right ? Math.max(lx, inner + FACE_CLEAR) : Math.min(lx, inner - FACE_CLEAR);
  const down = (hold === undefined ? undefined : HELD_DOWN[w]) ?? 24;
  for (let yy = ly + down; yy < bottom + 24; yy += down) {
    const t = yy - ly;
    const wob = 10 * Math.sin(t / 41 + lookHash(seed, 3) * 6) + 6 * Math.sin(t / 17 + lookHash(seed, 5) * 6) + (lookHash(seed + yy, 9) - 0.5) * 6;
    const u = Math.min(1, t / FACE_EASE), at = lx + (base - lx) * u * u * (3 - 2 * u);
    // (held: the edge keeps where the held face ends, its wobble smaller)
    // (FACE_JOINS: the wobble grows out of where the painted rock ends. All of it at once stood up to 25 back from that rock's foot, which hung there as a square block over a square bite: 7-5, DIRECT-63)
    const grown = FACE_JOINS.has(w) && hold === undefined ? Math.min(1, t / FACE_EASE) ** 1.5 : 1;
    pts.push([hold === undefined ? at + dir * wob * grown : lx + dir * wob * rough + sway(yy), yy]);
  }
  return pts;
}
/**
 * How far back from its end a held face stands (a narrow bank's, protoArt.ts pillarHold) where the painted one stands `back`: the same near
 * the top, never as much as `hold` however far the painted one goes, and never out again where that goes on in.
 */
export function heldBack(back: number, hold: number): number {
  return back <= 0 ? back : hold * (1 - Math.exp(-back / hold));
}
/**
 * Where a world's end piece really has its rock's edge, back from its end, every HELD_STEP from HELD_TOP under the walking line (its roots
 * left out; measured from its paint). GROUND_FRAMES' `face` runs up to 10 inside it, tucked behind solid rock: laid by that, a held piece's
 * rock stood past its soil where it goes out into it, a pale flare in the air. A world without a row here is laid by its `face`.
 */
const HELD_TOP = 46.35, HELD_STEP = 6.25;
const HELD_EDGE: Readonly<Record<number, readonly number[]>> = {
  5: [3.1, 8.9, 14.1, 18.8, 20.8, 20.8, 24, 27.6, 28.7, 28.7, 27.1, 25, 25, 23.4, 21.9, 21.9, 24.5, 28.7, 30.7, 37, 38, 39.1, 41.7, 42.2, 40.6, 38, 36.5, 37.5, 40.1, 38.5, 38.5, 39.9],
  // (measured as World 5's was: each row's last pixel of its body, the median of 25 rows; it gives World 5's own row back within 0.5 on average)
  6: [5.2, 11.5, 15.1, 16.2, 25.0, 25.0, 24.0, 24.5, 28.7, 33.4, 33.4, 31.3, 30.2, 29.7, 27.1, 27.6, 28.7, 29.7, 35.4, 40.6, 40.6, 40.6, 42.2, 45.3, 46.9, 45.9, 42.7, 42.2, 44.8, 45.3, 44.8, 42.2],
};
/** how far apart the points of a held face's edge stand under its rock (world units; 24 where none is named): World 6's hang in clear and gray water to the screen's
 *  end, and at 24 their corners read as cut paper */
const HELD_DOWN: Readonly<Record<number, number>> = { 6: 6 };
/** how far back from its end the painted face of piece `e` stands, `d` under the walking line */
function paintedBack(w: number, e: GroundSheet['end'], d: number): number {
  const fine = HELD_EDGE[w], line = (t: readonly number[], f: number) => { const i = Math.max(0, Math.min(t.length - 1, Math.floor(f))), n = Math.min(t.length - 1, i + 1); return t[i] + (t[n] - t[i]) * Math.max(0, Math.min(1, f - i)); };
  if (fine && d >= HELD_TOP) return line(fine, (d - HELD_TOP) / HELD_STEP);
  return (e.cx - line(e.face, ((d + e.surf * END_H) / END_H) * (e.face.length - 1))) * ((e.w * END_H) / e.h);
}
/** the room a held piece needs outside its frame, in sheet pixels: its rows are slid out toward its end, the roots on its face with them */
const HELD_ROOM = 72;
const heldPics = new Map<string, HTMLCanvasElement>();
/** an end piece with each row slid out by what holding its face takes (heldBack), so the rock keeps its shape and its ink; kept, a few */
function heldEnd(pic: CanvasImageSource, own: boolean, w: number, e: GroundSheet['end'], key: string, hold: number): HTMLCanvasElement | null {
  const got = heldPics.get(key);
  if (got && !canvasLost(got, 'held bank end')) return got;
  const cv = document.createElement('canvas'), k = END_H / e.h;
  cv.width = e.w + HELD_ROOM;
  cv.height = e.h;
  const g = cv.getContext('2d');
  if (!g) return null;
  for (let r = 0; r < e.h; r++) {
    // (its turf is not slid: from HELD_TOP down the face stands no nearer its end than the turf's foot, so nothing parts there)
    const d = (r + 0.5) * k - e.surf * END_H, back = d < HELD_TOP ? 0 : paintedBack(w, e, d);
    g.drawImage(pic, own ? 0 : e.x, (own ? 0 : e.y) + r, e.w, 1, (back - heldBack(back, hold)) / k, r, e.w, 1);
  }
  if (heldPics.size >= 8) heldPics.delete(heldPics.keys().next().value!);
  heldPics.set(key, cv);
  return cv;
}

/**
 * How the bank end's rock is made solid (ENG-24h, R-165.323 2c), in sheet pixels of the 384 x 576 piece. The sheet's piece keeps only a
 * rim along its face (tools/art/hfground/pack.py: 70 px, fading over 50 more and blurred, and its last 120 rows faded out), so the bank's
 * soil showed THROUGH the rock: the stones and the river bed's band ran on across the face line (the lead's spots, 2-2 pondFar and 2-4
 * catch). The paint under that fade is whole (the column is painted to its foot), so the rock is laid solid from its face in to
 * END_SOLID.rim, handing over to the soil in END_SOLID.feather (about the old fade's middle, so the rock reads as wide as before), and
 * solid down to its last END_SOLID.foot rows, which fade into the soil carrying the face on below it.
 */
export const END_SOLID = { rim: 95, feather: 16, foot: 36, erode: 5, smooth: 4 };

/**
 * Which pixels of a bank end piece are the open air round it, not a crack in its rock (`a`, w x h; `top`: each row's highest alpha; `edge`:
 * each row's rock face, -1 none): the clear pixels (under a sixteenth of their row's highest: looser, World 9's cracked rock joins the air through a faint seam) joined to the piece's right border, and a clear
 * patch shut in by a root or a plant most of which lies out past the face; and, beside either, a pixel under half its row's highest (the
 * paint's soft edge). Filled as cracks, the gaps between the rock and its hanging roots and between the corner's plants stood as black
 * slabs in every world, 287 to 2,561 sheet pixels of it, up to 66 wide (ENG-STEPFOOT, 12-22). Per pixel: 1 air, 2 its soft edge; 3 a crack
 * (a clear patch shut in by the rock), 4 its soft edge; 0 the paint.
 */
export function openAir(a: ArrayLike<number>, w: number, h: number, top: ArrayLike<number>, edge: ArrayLike<number>): Uint8Array {
  // (each clear patch walked once, breadth first; `list` is the walk's queue and, from `from` to `n`, the patch itself: no allocation in it)
  const N = w * h, air = new Uint8Array(N), open = new Uint8Array(N), list = new Int32Array(N);
  for (let y = 0, i = 0; y < h; y++) { const t = Math.max(1, top[y]); for (let x = 0; x < w; x++, i++) if (a[i] * 16 < t) open[i] = 1; }
  let n = 0;
  const add = (i: number) => { if (open[i]) { open[i] = 0; list[n++] = i; } };
  for (let s = 0; s < N; s++) {
    if (!open[s]) continue;
    const from = n;
    let out = false, rim = false, inside = 0;
    add(s);
    for (let k = from; k < n; k++) {
      const i = list[k], y = (i / w) | 0, x = i - y * w;
      if (x === w - 1) out = true; else add(i + 1);
      if (x > 0) add(i - 1);
      if (y > 0) add(i - w);
      if (y < h - 1) add(i + w);
      if (x === 0 || y === 0 || y === h - 1) rim = true;
      if (x <= edge[y]) inside++;
    }
    // (the clear side toward the soil, on the piece's other borders, is neither; a crack is shut in, most of it inside the face)
    const kind = out ? 1 : rim ? 0 : inside < (n - from) * 0.75 ? 1 : 3;
    for (let k = from; k < n; k++) air[list[k]] = kind;
  }
  for (let i = 0; i < w * h; i++) {
    if (air[i] || a[i] * 2 >= top[(i / w) | 0]) continue;
    const x = i % w;
    const by = (k: number) => (x > 0 && air[i - 1] === k) || (x < w - 1 && air[i + 1] === k) || (i >= w && air[i - w] === k) || (i < N - w && air[i + w] === k);
    if (by(1)) air[i] = 2;
    else if (by(3) || by(4)) air[i] = 4;
  }
  return air;
}

/**
 * The bank end piece's alpha made solid over its rock (END_SOLID), from its own alpha (`a`, w x h, row by row): per row, the rock's face
 * is the right edge of its body (alpha over half the row's highest, a run at least 2 * erode + 1 wide, so a hanging root does not set it;
 * its median over 2 * smooth + 1 rows), and every pixel within rim + feather of it, from the row's first painted pixel out, is raised, never
 * lowered (a clear one there is a crack in the rock: endSolid paints it), save the open air round the piece (openAir). Pure, so groundEnd.test.ts checks it on a made-up piece.
 */
export function solidEndAlpha(a: Uint8ClampedArray | number[], w: number, h: number, s = END_SOLID, kinds?: Uint8Array): Uint8ClampedArray {
  const out = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i];
  const raw = new Float64Array(h).fill(-1), top = new Float64Array(h), face = new Float64Array(h).fill(-1);
  for (let y = 0; y < h; y++) {
    let mx = 0;
    for (let x = 0; x < w; x++) mx = Math.max(mx, a[y * w + x]);
    top[y] = mx;
    if (mx < 8) continue;
    const t = mx / 2;
    let run = 0;
    for (let x = 0; x < w; x++) {
      run = a[y * w + x] >= t ? run + 1 : 0;
      if (run >= 2 * s.erode + 1) raw[y] = x;
    }
  }
  for (let y = 0; y < h; y++) {
    if (raw[y] < 0) continue;
    const near: number[] = [];
    for (let k = Math.max(0, y - s.smooth); k <= Math.min(h - 1, y + s.smooth); k++) if (raw[k] >= 0) near.push(raw[k]);
    near.sort((p, q) => p - q);
    face[y] = near[near.length >> 1];
  }
  const air = openAir(a, w, h, top, face);
  kinds?.set(air);
  for (let y = 0; y < h; y++) {
    if (face[y] < 0) continue;
    const edge = face[y], foot = Math.max(0, Math.min(1, (h - 1 - y) / s.foot));
    // (a clear pixel is raised only between painted ones in its row, a crack in the rock (World 9's columns): endSolid paints it)
    let first = -1;
    for (let x = 0; x <= Math.min(w - 1, edge); x++) if (a[y * w + x]) { first = x; break; }
    if (first < 0) continue;
    for (let x = first; x <= Math.min(w - 1, edge); x++) {
      const i = y * w + x;
      if (air[i] === 1 || air[i] === 2) continue;
      const keep = Math.max(0, Math.min(1, 1 - (edge - x - s.rim) / s.feather)) * foot;
      out[i] = Math.max(a[i], Math.round(255 * keep));
    }
    // (a crack is filled whole, its end past the face line too: cut at the line it stood as a ragged block)
    for (let i = y * w, end = i + w; i < end; i++) if (air[i] >= 3) out[i] = Math.max(out[i], Math.round(255 * foot));
  }
  return out;
}

const solidEnds = new Map<string, HTMLCanvasElement | null>();
/**
 * The end piece with its rock solid (solidEndAlpha), baked once per world's piece; null where the page cannot read the sheet back (then
 * the sheet's own piece is drawn). Baked again when the phone has taken the copy back (canvasLost.ts, LESSONS D6).
 */
export function endSolid(img: HTMLImageElement, e: GroundSheet['end'], w: number): HTMLCanvasElement | null {
  const key = `${w}:${e.x},${e.y}`;
  const had = solidEnds.get(key);
  if (had && !canvasLost(had, 'bank end')) return had;
  if (had === null) return null;
  let c: HTMLCanvasElement | null = null;
  try {
    c = document.createElement('canvas');
    c.width = e.w;
    c.height = e.h;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h);
    const d = g.getImageData(0, 0, e.w, e.h);
    const al = new Uint8ClampedArray(e.w * e.h);
    for (let i = 0; i < al.length; i++) al[i] = d.data[i * 4 + 3];
    const kinds = new Uint8Array(al.length), solid = solidEndAlpha(al, e.w, e.h, END_SOLID, kinds);
    const px = d.data, W = e.w;
    // (a crack made solid takes the darker of the paint either side of it in its row: of the paint itself, not of the crack's own faint
    //  pixels, whose colour is the lossy sheet's noise, red and black)
    const near = (i: number, step: number, lim: number) => { for (let j = i + step; j !== lim; j += step) if (al[j] && !kinds[j]) return j; return -1; };
    for (let i = 0; i < al.length; i++) {
      if ((!al[i] || kinds[i] >= 3) && solid[i]) {
        const r0 = i - (i % W), l = near(i, -1, r0 - 1), r = near(i, 1, r0 + W);
        const sum = (j: number) => (j < 0 ? 1e9 : px[j * 4] + px[j * 4 + 1] + px[j * 4 + 2]);
        const j = sum(l) <= sum(r) ? l : r;
        if (j >= 0) for (let c = 0; c < 3; c++) px[i * 4 + c] = px[j * 4 + c];
        else solid[i] = 0;
      }
      px[i * 4 + 3] = solid[i];
    }
    g.putImageData(d, 0, 0);
  } catch {
    c = null;
  }
  solidEnds.set(key, c);
  return c;
}

const cutEnds = new Map<string, HTMLCanvasElement | null>();
/** which solid piece each step's copy was cut from (a solid piece baked again means its steps are cut again) */
const cutFrom = new WeakMap<HTMLCanvasElement, HTMLCanvasElement | null>();
/**
 * The end piece faded out toward `cut` units below its top (a step down to a lower bank: the lower bank's lip takes over there). Baked
 * once per world and cut (to 8 units), so a step's end has no hard line where it stops. Made from the solid piece (endSolid) where there
 * is one; baked again when either copy is taken back (LESSONS D6).
 */
export function endFaded(img: HTMLImageElement, e: GroundSheet['end'], w: number, cut: number, fade = 46): HTMLCanvasElement | null {
  const key = `${w}:${e.x},${e.y}:${Math.round(cut / 8)}:${fade}`;
  const src = endSolid(img, e, w);
  const had = cutEnds.get(key);
  if (had && !canvasLost(had, 'bank end step') && (cutFrom.get(had) ?? null) === src) return had;
  if (had === null) return null;
  let c: HTMLCanvasElement | null = null;
  try {
    c = document.createElement('canvas');
    c.width = e.w;
    c.height = e.h;
    const g = c.getContext('2d')!;
    if (src) g.drawImage(src, 0, 0);
    else g.drawImage(img, e.x, e.y, e.w, e.h, 0, 0, e.w, e.h);
    cutFrom.set(c, src);
    g.globalCompositeOperation = 'destination-in';
    const k = e.h / END_H;
    // (fade 0: cut clean, for a short step whose lower bank's lip covers the cut)
    const y1 = Math.max(1, Math.min(e.h, cut * k)), y0 = Math.max(0, y1 - Math.max(0.5, fade * k));
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, e.w, e.h);
  } catch {
    c = null;
  }
  cutEnds.set(key, c);
  return c;
}

/** the scratch canvases, one for each frame width (a held piece's is wider: one between them was made again at every turn, 5-1 x 13000) */
const shades = new Map<number, HTMLCanvasElement[]>();
/** how many of each: the ends that share a square, or stand on the squares next painted */
const SHADES = 4;
/** what each scratch canvas holds: an end lies on two to six squares, painted one after another, and was shaded afresh for each */
const shadeHolds = new WeakMap<HTMLCanvasElement, { pic: CanvasImageSource; soft: HTMLCanvasElement | null; key: string }>();
/**
 * `pic` (a piece's copy, its frame's size) darkened as the soil around it is, on its own pixels only, in a scratch canvas reused for every
 * end: the large soft blobs, anchored to the world where the piece stands (`at`; ENG-SOILSEAM: the end's band and rock without them stood
 * lighter than the soil beside them, the band's bottom a hard step where the bank's end begins), ramped in over the lip's band as
 * shadeLip does so its moss is as drawn; then darkened with depth (shadeSoil's depthBand: nothing above the middle of the bank's view,
 * DEPTH_DARK in the world's deep colour by its bottom). Solid now down to its foot, the rock drawn unshaded stood as a lighter stripe down
 * the darkened soil (ENG-24h's first stills, 2-2 and 2-4 upright). The banks are painted once into the ground's squares, so this runs
 * when a square is painted, not each frame.
 */
function shadeEnd(
  pic: CanvasImageSource, fw: number, fh: number, top: number, deep: GroundSheet['deep'], depth: [number, number],
  at?: { w: number; x: number; y: number; right: boolean; left: number; ew: number }, soft?: HTMLCanvasElement | null,
): CanvasImageSource {
  try {
    const key = `${fh}|${top}|${depth[0]}|${depth[1]}|${deep.join()}|${at ? `${at.w}|${at.x}|${at.y}|${at.right}|${at.left}|${at.ew}|${!!lipShadeRows(at.w, at.y)}|${!!blobField()}` : ''}`, kept = shades.get(fw) ?? [];
    shades.set(fw, kept);
    const at0 = kept.findIndex((c) => { const has = shadeHolds.get(c); return !!has && has.pic === pic && has.soft === (soft ?? null) && has.key === key && !canvasLost(c, 'bank end shade'); });
    // (the one used longest ago is painted over)
    const shaded = at0 >= 0 ? kept.splice(at0, 1)[0] : kept.length < SHADES ? document.createElement('canvas') : kept.shift()!;
    kept.push(shaded);
    if (at0 >= 0) return shaded;
    shadeHolds.delete(shaded);
    if (shaded.width !== fw || shaded.height !== fh) { shaded.width = fw; shaded.height = fh; }
    const g = shaded.getContext('2d')!;
    g.globalCompositeOperation = 'copy';
    g.drawImage(pic, 0, 0, fw, fh);
    if (soft) {
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(soft, 0, 0, soft.width * SOFT.small, soft.height * SOFT.small);
    }
    g.globalCompositeOperation = 'source-atop';
    const rows = at && lipShadeRows(at.w, at.y);
    if (at && rows) {
      // (world units into the frame's pixels: a right end's frame starts `left` from x; a left end is the same piece mirrored about x)
      const kx = fw / at.ew, ky = fh / END_H;
      g.save();
      g.setTransform(at.right ? kx : -kx, 0, 0, ky, at.right ? -(at.x + at.left) * kx : (at.x - at.left) * kx, -top * ky);
      const X0 = at.x - at.ew * 2, X1 = at.x + at.ew * 2, n = 3, [a, b] = rows, step = (b - a) / n;
      for (let i = 0; i <= n; i++) {
        const ya = i < n ? a + i * step : b, yb = i < n ? ya + step : top + END_H;
        g.save();
        g.beginPath();
        g.rect(X0, ya, X1 - X0, yb - ya);
        g.clip();
        g.globalAlpha = i < n ? (i + 1) / n : 1;
        drawBlobs(g, X0, X1, ya, yb);
        g.restore();
      }
      g.restore();
    }
    const [vt, vb] = depth;
    const atY = (yy: number) => ((yy - top) * fh) / END_H;
    const gr = g.createLinearGradient(0, atY(vt + (vb - vt) * 0.5), 0, atY(vb));
    gr.addColorStop(0, `rgba(${deep[0]},${deep[1]},${deep[2]},0)`);
    gr.addColorStop(1, `rgba(${deep[0]},${deep[1]},${deep[2]},${DEPTH_DARK})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, fw, fh);
    g.globalCompositeOperation = 'source-over';
    if (at) shadeHolds.set(shaded, { pic, soft: soft ?? null, key });
    return shaded;
  } catch {
    return pic;
  }
}

/** a soft field of clods, 0 to 1 (two sizes of smoothed squares of dice), in world units */
function clods(x: number, y: number): number {
  const die = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const at = (u: number, v: number) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (die(i, j) * (1 - p) + die(i + 1, j) * p) * (1 - q) + (die(i, j + 1) * (1 - p) + die(i + 1, j + 1) * p) * q; };
  return 0.62 * at(x / 21, y / 25) + 0.38 * at(x / 8 + 40, y / 9 + 17);
}
/**
 * THE ROCK'S INNER SIDE (the lead, 12-22; asked for by drawEnd's `room`). The end piece is solid from its face in to one width (END_SOLID.rim),
 * so on a wide bank it stood as a flat panel with a side as straight as its face and a blunt foot, and on a low step, whose rock reaches in
 * past the bank's own back, the higher bank's earth cut it off in one upright line through whatever boulder lay there. Here it goes over
 * into the earth in clods: broad under the turf, narrower down to nothing at its foot, never as far in as `room` (the bank's own breadth).
 * The face, its ink and the roots on it are as they were. Only a small mask is made and kept (its sixth, 24 KB, a few dozen a stage), and
 * shadeEnd lays it on the copy it shades.
 */
const SOFT = { wide: 44, foot: 16, rim: 11, from: 50, shelf: 17, over: 26, end: 250, feather: 12, small: 6, tuft: 107 };
const softMasks = new Map<string, HTMLCanvasElement>();
function softMask(e: GroundSheet['end'], key: string, room: number, cut: number, face: (d: number) => number, hold?: number): HTMLCanvasElement | null {
  const got = softMasks.get(key);
  if (got && !canvasLost(got, 'soft bank end')) return got;
  const mask = document.createElement('canvas'), k = END_H / e.h;
  mask.width = Math.ceil(e.w / SOFT.small);
  mask.height = Math.ceil(e.h / SOFT.small);
  const m = mask.getContext('2d');
  if (!m) return null;
  const px = m.createImageData(mask.width, mask.height), u = SOFT.small * k, ease = (v: number) => { const a = Math.max(0, Math.min(1, v)); return a * a * (3 - 2 * a); };
  for (let r = 0; r < mask.height; r++) {
    const d = (r + 0.5) * u - e.surf * END_H, own0 = face(Math.max(0, d)), back = hold === undefined || d < HELD_TOP ? own0 : heldBack(own0, hold);
    // (how far down the rock: 0 under the turf, 1 at its foot; a bank with its back to a higher one starts under the turf's fringe: the
    //  brown shelf there is cut off by that bank too)
    const t = ease((d - SOFT.from) / (SOFT.end - SOFT.from)), shut = room < Infinity, on = ease((d - (shut ? SOFT.shelf : SOFT.from)) / (shut ? 10 : SOFT.over));
    const wide = Math.max(SOFT.rim, Math.min(SOFT.wide + (SOFT.foot - SOFT.wide) * t, room - back - SOFT.feather * 1.5));
    for (let c = 0; c < mask.width; c++) {
      // (in from the face, in units; the face itself, SOFT.rim of it, is left as painted)
      const into = e.cx * e.w * k - (c + 0.5) * u - back, q = clods(into, d) - 0.5, n = q * Math.min(1, (wide - SOFT.rim) / 14);
      const s = ease((wide - into + n * 36) / SOFT.feather + 0.5);
      // (cut clean at a low step, whose own lip covers the cut outside: inside, it goes over into the earth above the cut)
      const low = ease((cut - d - 3 + q * 14) / 14), edge = ease((into - SOFT.rim + 5) / 8);
      // (and past the inner end of the grass tuft, by the wall, the dirt it stands in too: the lip's own grass is under it)
      const by = shut ? 1 - ease((into + back - SOFT.tuft + q * 6) / 7) * ease((d + 2) / 5) : 1;
      px.data[(r * mask.width + c) * 4 + 3] = Math.round(255 * (1 - edge * (1 - (1 - on + on * s) * low * by)));
    }
  }
  m.putImageData(px, 0, 0);
  if (softMasks.size >= 96) softMasks.delete(softMasks.keys().next().value!);
  softMasks.set(key, mask);
  return mask;
}

/** beside a higher bank: how far in the earth comes back over a low bank's brown band, from how far under its line (its grass ends there) down
 *  past the band, and the pixels a unit of its picture */
const BACK = { wide: 46, from: 11, to: 65, px: 2, small: 3 };
/** the last ones made, by where they stand (each about 40 KB): one lies on two to four squares */
const backs = new Map<string, HTMLCanvasElement>();
/**
 * THE BROWN BAND UNDER A LOW BANK'S GRASS, WHERE IT MEETS A HIGHER BANK at x (`dir` 1: this bank lies to the right of the join; its line at y).
 * The band ran whole to the join, and the higher bank's earth, painted after it, cut it off there in one upright line beside his feet, through
 * boulder and root (the lead, 12-22). Here the same painted earth comes back over it as it nears the wall, uneven as the rock's inner side is
 * (softMask's clods), so the two banks' earth is one at the join. The grass over it stays. `room`: how far in it may reach.
 */
export function earthBack(ctx: C, w: number, x: number, dir: 1 | -1, y: number, room: number, viewBottom: number, viewTop: number, depthAt?: DepthAt) {
  const wide = Math.min(BACK.wide, Math.floor(room)), x0 = dir > 0 ? x : x - wide, top = y + BACK.from, tall = BACK.to - BACK.from;
  if (wide < 12 || offSquare(x0, top, x0 + wide, top + tall)) return;
  const key = `${w}|${x}|${dir}|${y}|${wide}|${viewBottom}|${viewTop}|${depthAt ? depthAt(x).join() : ''}|${!!blobField()}`;
  let cv = backs.get(key);
  if (!cv || canvasLost(cv, 'earth by a wall')) {
    cv = document.createElement('canvas');
    cv.width = Math.ceil(wide * BACK.px);
    cv.height = tall * BACK.px;
    const mask = document.createElement('canvas'), n = BACK.small;
    mask.width = Math.ceil(cv.width / n);
    mask.height = Math.ceil(cv.height / n);
    const g = cv.getContext('2d'), m = mask.getContext('2d');
    if (!g || !m) return;
    // (all of it, whatever square asked for it first)
    const box = paintBox;
    paintBox = null;
    g.setTransform(BACK.px, 0, 0, BACK.px, -x0 * BACK.px, -top * BACK.px);
    g.imageSmoothingQuality = 'high';
    drawSoil(g, w, x0, x0 + wide, top, top + tall, viewBottom, viewTop, true, depthAt);
    paintBox = box;
    const px = m.createImageData(mask.width, mask.height), ease = (v: number) => { const a = Math.max(0, Math.min(1, v)); return a * a * (3 - 2 * a); };
    for (let r = 0; r < mask.height; r++) for (let c = 0; c < mask.width; c++) {
      // (in from the join and down from the grass, in units: whole at the join, none at `wide`)
      const u = ((c + 0.5) * n) / BACK.px, into = dir > 0 ? u : wide - u, d = ((r + 0.5) * n) / BACK.px, q = clods(into + Math.abs(x % 97), d + 51) - 0.5;
      px.data[(r * mask.width + c) * 4 + 3] = Math.round(255 * Math.max(ease((wide * 0.55 - into + q * wide * 0.8) / 12 + 0.5) * ease((wide - into - 2) / 8), ease(1.4 - into / 8)) * ease((d - 1 + q * 5) / 6));
    }
    m.putImageData(px, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0, mask.width * n, mask.height * n);
    if (backs.size >= 24) backs.delete(backs.keys().next().value!);
    backs.set(key, cv);
  }
  ctx.drawImage(cv, x0, top, cv.width / BACK.px, cv.height / BACK.px);
}

/** the mask for one end (`plain`: its piece; `e`: its frame, a held one's wider), its kind to 8 units of room and 4 of cut */
function softFor(w: number, plain: GroundSheet['end'], e: GroundSheet['end'], room: number, cut: number, hold?: number): HTMLCanvasElement | null {
  const near = room > 170 ? Infinity : Math.round(room / 8) * 8, low = Math.round(cut / 4) * 4;
  return softMask(e, `${w}|${e.x},${e.y}|${near}|${hold ?? ''}|${low}`, near, low, (d) => paintedBack(w, plain, d), hold);
}
/** a held piece's frame: its room outside it too */
const heldFrame = (e: GroundSheet['end']): GroundSheet['end'] => ({ ...e, w: e.w + HELD_ROOM, cx: (e.cx * e.w) / (e.w + HELD_ROOM) });
/** an end's mask made ahead, for a stage getting ready (protoArt.ts warmEnds) */
export function warmEnd(w: number, x: number, room: number, cut: number, hold?: number) {
  const s = sheet(w);
  if (!s) return;
  const e = endFrame(s.g, x);
  softFor(w, e, hold === undefined ? e : heldFrame(e), room, cut, hold);
}

/**
 * the bank end piece at a right (or, mirrored, left) end x with the walking line at y; `cutAt`: faded out by that height (a step) over
 * `fade` px (0: cut clean, a short step); `depth`: the bank's view (the top and bottom shadeSoil darkens its soil by), and the rock is
 * darkened with depth alike (shadeEnd)
 */
export function drawEnd(ctx: C, w: number, x: number, y: number, right: boolean, cutAt?: number, fade?: number, depth?: [number, number], hold?: number, room?: number): boolean {
  const s = sheet(w);
  if (!s) return false;
  let e = endFrame(s.g, x);
  const k = END_H / e.h;
  let ew = e.w * k;
  const top = y - e.surf * END_H, plain = e;
  // (its frame, a held one's room outside it too)
  const dir = right ? 1 : -1, xi = x - dir * e.cx * ew, xo = x + dir * ((1 - e.cx) * ew + (hold === undefined ? 0 : HELD_ROOM * k));
  if (offSquare(Math.min(xi, xo), top, Math.max(xi, xo), top + END_H)) return true;
  const faded = cutAt !== undefined ? endFaded(s.img, e, w, cutAt - top, fade) : null;
  if (cutAt !== undefined && !faded) return true;
  let own = faded ?? endSolid(s.img, e, w);
  if (hold !== undefined) {
    const held = heldEnd(own ?? s.img, !!own, w, e, `${w}|${e.x},${e.y}|${hold}|${cutAt === undefined ? '' : Math.round((cutAt - top) / 8)}|${fade ?? ''}`, hold);
    if (held) {
      own = held;
      e = heldFrame(e);
      ew = e.w * k;
    }
  }
  const soft = room !== undefined && own && depth ? softFor(w, plain, e, room, fade === 0 && cutAt !== undefined ? cutAt - y : Infinity, hold) : null;
  const pic = own && depth ? shadeEnd(own, e.w, e.h, top, s.g.deep, depth, { w, x, y, right, left: -e.cx * ew, ew }, soft) : own;
  ctx.save();
  ctx.translate(x, 0);
  if (!right) ctx.scale(-1, 1);
  if (pic) ctx.drawImage(pic, -e.cx * ew, top, ew, END_H);
  else ctx.drawImage(s.img, e.x, e.y, e.w, e.h, -e.cx * ew, top, ew, END_H);
  ctx.restore();
  return true;
}
