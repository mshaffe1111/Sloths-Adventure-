/**
 * lipShelf — a thin shelf cut from its world's own painted ground (ENG-SHELF, the lead 12-15: World 4's shelves were the kit's flat
 * blue-grey plank, a placeholder beside its painted banks). For a world in LIP_SHELF_WORLDS, every thin shelf the painted kit draws
 * (protoArt.ts drawBranchArt) is drawn from that world's ground sheet (groundAtlasData.ts), the same rock as its banks:
 *   - a body of the banks' own soil under it, cut to the bank end's face at each end, OPAQUE to its foot (BODY_EDGE: only its last few
 *     px soften, against aliasing) and darkening toward it (FOOT_SHADE: its underside in shadow). Faded out over its lower half, as it
 *     first was, it read see-through over the mist: a floor must read solid (the lead, 12-19, ENG-47B's still of 4-40's flower shelf);
 *   - the lip strips along its length, laid as drawLip lays a bank's (repeats from the world's origin, picked in turn by x, so no two
 *     shelves repeat in step), the lip's `surf` line on the collision top (where his feet are drawn);
 *   - each end the bank end's top corner (the lip turning down), its corner `cx` on the piece's end, mirrored for the left end, kept to
 *     CORNER_CUT under the walk line and faded under. The two corners meet at the piece's middle, so a piece narrower than two corners
 *     (World 4's 75-118 px pieces) is the two corners, nothing squeezed.
 * Baked once a piece (platformSprites.ts bakeSprite, the thin sprites' own cache) and drawn with one drawImage a frame. Collision is not
 * touched: only the picture of the same flat top. Returns false (the caller draws the kit's own picture) until the sheet is in.
 */
import type { Platform } from './types.ts';
import { GROUND_FRAMES, type GroundSheet } from './groundAtlasData.ts';
import { END_H, LIP_W, fillTile, groundSheetImage, lipSrc, lipTile, soilCells, SOIL_TILE, LIP_INSET } from './groundPaint.ts';
import { lookHash } from './artRoll.ts';
import { bakeSprite, blit } from './platformSprites.ts';
import { canvasLost } from './canvasLost.ts';

/** the worlds whose thin shelves are cut from their ground sheet (world data: World 4's kit plank read as a placeholder, ENG-SHELF) */
export const LIP_SHELF_WORLDS: ReadonlySet<number> = new Set([4]);

/** how far under the walk line each end's corner is kept, and the depth it fades out over (world units) */
export const CORNER_CUT = 70, CORNER_FADE = 34;
/** the soil body under the lip: its depth under the walk line (the lip itself runs about as far); the last px of it that soften (an
 *  edge, never a see-through fade); and its underside's shade: black laid over it from `from` px under the walk line to `max` at its foot */
export const BODY_DEPTH = 62, BODY_EDGE = 4;
export const FOOT_SHADE = { from: 30, max: 0.45 } as const;
/** the body's alpha at `y` px under the walk line: whole down to BODY_EDGE above its foot, then to 0 at the foot */
export function bodyAlpha(y: number): number {
  return y <= BODY_DEPTH - BODY_EDGE ? 1 : Math.max(0, (BODY_DEPTH - y) / BODY_EDGE);
}
/** how far in from each end the lip strip stops (inside the corners' solid moss band, so its cut end never shows) */
const LIP_IN = 24;

type End = GroundSheet['end'];

const corners = new Map<string, HTMLCanvasElement | null>();
/** the bank end's top corner, cut CORNER_CUT under its walk line and faded out under (baked once a world and end) */
function cornerOf(img: HTMLImageElement, e: End, w: number): HTMLCanvasElement | null {
  const key = `${w}:${e.x},${e.y}`;
  const had = corners.get(key);
  if (had && !canvasLost(had, 'shelf corner')) return had;
  if (had === null) return null;
  let c: HTMLCanvasElement | null = null;
  try {
    const k = e.h / END_H;
    const rows = Math.min(e.h, Math.ceil((e.surf * END_H + CORNER_CUT) * k));
    c = document.createElement('canvas');
    c.width = e.w;
    c.height = rows;
    const g = c.getContext('2d')!;
    // (the piece as painted, its own alpha: groundPaint.ts endSolid raises the alpha in from the face on every row, and over the moss's
    //  top rows, where only blade tips are painted, that laid the sheet's dark clear pixels as a black bar over the shelf's end; the soil
    //  body under the corner stands for the rock endSolid would have filled in)
    g.drawImage(img, e.x, e.y, e.w, rows, 0, 0, e.w, rows);
    g.globalCompositeOperation = 'destination-in';
    const gr = g.createLinearGradient(0, rows - CORNER_FADE * k, 0, rows);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, e.w, rows);
    g.globalCompositeOperation = 'source-over';
  } catch {
    c = null;
  }
  corners.set(key, c);
  return c;
}

/** the room the shelf's picture needs round its box (world units): the corner's overhang past each end, the tufts above, the roots under */
export function shelfPad(g: GroundSheet, height: number): { x: number; top: number; bot: number } {
  const lipH = (LIP_W * g.lip.h) / g.lip.w;
  const e = g.end;
  const ew = (e.w * END_H) / e.h;
  return {
    x: Math.ceil((1 - e.cx) * ew) + 6,
    top: Math.ceil(Math.max(g.lip.surf * lipH, e.surf * END_H)) + 4,
    bot: Math.max(4, Math.ceil(Math.max(lipH * (1 - g.lip.surf), CORNER_CUT, BODY_DEPTH)) - height + 4),
  };
}

/** paint the shelf into box space (its collision box's top-left at 0,0; `X0`, `Y0`: where that sits in the world, for the lip's phase) */
function paintShelf(c: CanvasRenderingContext2D, img: HTMLImageElement, g: GroundSheet, w: number, width: number, X0: number, Y0: number, lipOnly = false) {
  const es = g.ends ?? [g.end];
  const endAt = (x: number) => es[Math.floor(lookHash(Math.round(x), 71) * es.length) % es.length];
  const mid = width / 2;
  // 1. the body: the banks' soil, its sides on each end's face, faded out at its foot
  const eR = endAt(X0 + width), eL = endAt(X0);
  const face = (e: End, right: boolean) => {
    const ew = (e.w * END_H) / e.h, top = -e.surf * END_H, n = e.face.length;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) {
      const y = top + (END_H * i) / (n - 1);
      const x = (e.face[i] - e.cx) * ew;
      pts.push([right ? width + x : -x, y]);
      if (y > BODY_DEPTH) break;
    }
    return pts;
  };
  const R = face(eR, true), L = face(eL, false);
  // (a piece paints the rock under this shelf itself (Platform.lipOnly: the rest nook under its roof): no body, the lip and corners only)
  if (!lipOnly) {
    c.save();
    c.beginPath();
    c.moveTo(Math.min(mid, L[0][0]), 0);
    c.lineTo(Math.max(mid, R[0][0]), 0);
    for (const [x, y] of R) if (y > 0) c.lineTo(Math.max(mid, x), y);
    for (let i = L.length - 1; i >= 0; i--) if (L[i][1] > 0) c.lineTo(Math.min(mid, L[i][0]), L[i][1]);
    c.closePath();
    c.clip();
    for (const cell of soilCells(X0 - 40, X0 + width + 40, Y0, Y0 + BODY_DEPTH, SOIL_TILE, g.fills.length)) {
      const [src, sx, sy, sw, sh] = fillTile(w, cell.v, img);
      c.drawImage(src, sx, sy, sw, sh, cell.x - X0, cell.y - Y0, SOIL_TILE, SOIL_TILE);
    }
    c.restore();
    // (its underside darkened toward its foot, then only its last BODY_EDGE px softened: only the body is in the sprite yet, so neither
    //  touches anything else; baked once a piece)
    c.save();
    c.globalCompositeOperation = 'source-atop';
    const sh = c.createLinearGradient(0, FOOT_SHADE.from, 0, BODY_DEPTH);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(1, `rgba(0,0,0,${FOOT_SHADE.max})`);
    c.fillStyle = sh;
    c.fillRect(-200, FOOT_SHADE.from, width + 400, BODY_DEPTH - FOOT_SHADE.from + 200);
    c.globalCompositeOperation = 'destination-in';
    const gr = c.createLinearGradient(0, BODY_DEPTH - BODY_EDGE, 0, BODY_DEPTH);
    gr.addColorStop(0, `rgba(0,0,0,${bodyAlpha(BODY_DEPTH - BODY_EDGE)})`);
    gr.addColorStop(1, `rgba(0,0,0,${bodyAlpha(BODY_DEPTH)})`);
    c.fillStyle = gr;
    c.fillRect(-200, -200, width + 400, BODY_DEPTH + 400);
    c.restore();
  }
  // 2. the lip strips along it, laid from the world's origin as a bank's are (groundPaint.ts drawLip)
  const ls = g.lips ?? [g.lip];
  const lipH = (LIP_W * g.lip.h) / g.lip.w;
  const top = -g.lip.surf * lipH;
  if (width > 2 * LIP_IN) {
    c.save();
    c.beginPath();
    c.rect(LIP_IN, top - 4, width - 2 * LIP_IN, lipH + 8);
    c.clip();
    for (let x = Math.floor(X0 / LIP_W) * LIP_W; x < X0 + width; x += LIP_W) {
      const l = ls[((Math.round(x / LIP_W) % ls.length) + ls.length) % ls.length];
      const [sx, sy, sw, sh] = lipSrc(l);
      const k = lipH / l.h;
      const [src, bx, by] = lipTile(w, l, img);
      c.drawImage(src, sx - l.x + bx, sy - l.y + by, sw, sh, x - X0, top + LIP_INSET * k, LIP_W + 0.6, sh * k);
    }
    c.restore();
  }
  // 3. each end: the bank end's top corner, its corner on the piece's end (mirrored for the left), the two meeting at the middle
  for (const right of [false, true]) {
    const e = right ? eR : eL;
    const pic = cornerOf(img, e, w);
    const ew = (e.w * END_H) / e.h, k = END_H / e.h;
    const ch = pic ? pic.height * k : 0;
    if (!pic) continue;
    c.save();
    c.beginPath();
    if (right) c.rect(mid, -200, width - mid + ew, 400);
    else c.rect(-ew, -200, mid + ew, 400);
    c.clip();
    c.translate(right ? width : 0, 0);
    if (!right) c.scale(-1, 1);
    c.drawImage(pic, -e.cx * ew, -e.surf * END_H, ew, ch);
    c.restore();
  }
}

/** the crack down through a shelf that breaks, as shares of its depth, how far over (px) at each step: seen before he steps on it (the lead, 12-31: 4-3's looked like the sound rock beside it) */
const CRACK = [0, 6, -4, 5, -3, 7, 1] as const;
/** one crack from the grass to the foot, and a short one off it, in the rock's own dark and light */
function paintCrack(c: CanvasRenderingContext2D, width: number): void {
  const x = width * 0.56, y0 = 3, y1 = BODY_DEPTH - 2, at = (i: number) => [x + CRACK[i], y0 + (i * (y1 - y0)) / (CRACK.length - 1)] as const;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [col, lw, dx] of [['rgba(150, 200, 208, 0.75)', 2, 2.2], ['#12262f', 3, 0]] as const) {
    c.beginPath(); CRACK.forEach((_, i) => { const [a, b] = at(i); c.lineTo(a + dx, b); });
    const [a, b] = at(2); c.moveTo(a + dx, b); c.lineTo(a - 13 + dx, b + 9); c.lineTo(a - 19 + dx, b + 21);
    c.strokeStyle = col; c.lineWidth = lw; c.stroke();
  }
  c.restore();
}

/**
 * Draw thin shelf `p` from world `world`'s ground sheet (one cached sprite, one drawImage); false when the world does not take it or its
 * sheet is not in yet (the caller draws its own picture). `p.bare` keeps only what lies under the walk line; `drawX0`/`drawX1` cut the
 * picture where a neighbour's begins, as the kit's branch is cut.
 */
export function drawLipShelf(ctx: CanvasRenderingContext2D, world: number, p: Platform): boolean {
  if (!LIP_SHELF_WORLDS.has(world)) return false;
  const g = GROUND_FRAMES[world];
  const img = g ? groundSheetImage(world) : null;
  if (!g || !img) return false;
  const width = Math.round(p.width);
  // (the lip's phase from where the piece is laid, not where it is this frame: a moving piece keeps one picture)
  const X0 = Math.round(p.baseX ?? p.x), Y0 = Math.round(p.y);
  const pad = shelfPad(g, p.height);
  const sp = bakeSprite(`lipShelf:${world}:${p.id}:${width}:${Math.round(p.height)}:${X0}${p.lipOnly ? ':lip' : ''}${p.type === 'fragile' ? ':crack' : ''}`, width, p.height, pad, (c) => { paintShelf(c, img, g, world, width, X0, Y0, !!p.lipOnly); if (p.type === 'fragile') paintCrack(c, width); });
  const cut = p.bare || p.drawX0 !== undefined || p.drawX1 !== undefined;
  if (cut) {
    const cx0 = p.drawX0 ?? p.x - pad.x, cx1 = p.drawX1 ?? p.x + p.width + pad.x;
    const y0 = p.bare ? p.y + 1 : p.y - pad.top;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx0, y0, cx1 - cx0, p.y + p.height + pad.bot - y0);
    ctx.clip();
  }
  blit(ctx, sp, p.x, p.y);
  if (cut) ctx.restore();
  return true;
}
