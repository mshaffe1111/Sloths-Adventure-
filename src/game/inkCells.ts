/**
 * WHERE A BAKED PICTURE HAS PAINT (ENG-W6LEAF, 6-7's frame time). Many are mostly air: a ground square with a post and a strip of floor in it, a long root with a leg at each
 * end. Stamped whole they covered a screen a frame, 0.2 of it paint (6-7's channels), and air costs what paint costs. So a picture keeps a map of GRID x GRID cells, marked as
 * it is painted (inkBox.ts: from the calls, no pixel is read back), cut once into a few boxes that never overlap; only those are stamped, each cut on a whole device pixel, so
 * two that meet leave no hair between them and nothing is laid twice.
 */
export const GRID = 16;
/** a stamp more costs about what this many cells of a ground square cost (it must save more than that) */
const STAMP = 5;
/** at least this share of a picture has to be air, or it is stamped whole as ever */
const WORTH = 0.2;

/** the cells with paint: a row of bits each */
export type InkCells = Uint16Array;
/** part of a picture, as shares of its width and height */
export interface InkPart { x0: number; y0: number; x1: number; y1: number }
interface Cut { x0: number; y0: number; x1: number; y1: number }

const area = (c: Cut) => (c.x1 - c.x0) * (c.y1 - c.y0);
/** the smallest box round the paint inside a..b, or null: none in there */
function tight(m: InkCells, x0: number, y0: number, x1: number, y1: number): Cut | null {
  const mask = ((1 << x1) - 1) & ~((1 << x0) - 1);
  let or = 0, a = -1, b = -1;
  for (let y = y0; y < y1; y++) { const r = m[y] & mask; if (r) { or |= r; if (a < 0) a = y; b = y; } }
  return a < 0 ? null : { x0: 31 - Math.clz32(or & -or), y0: a, x1: 32 - Math.clz32(or), y1: b + 1 };
}
/** the largest box inside c with no paint in it */
function hole(m: InkCells, c: Cut): Cut {
  let out: Cut = { x0: c.x0, y0: c.y0, x1: c.x0, y1: c.y0 }, big = 0;
  for (let y0 = c.y0; y0 < c.y1; y0++) {
    let or = 0;
    for (let y1 = y0 + 1; y1 <= c.y1; y1++) {
      or |= m[y1 - 1];
      for (let x = c.x0, from = c.x0; x <= c.x1; x++) if (x === c.x1 || (or >> x) & 1) {
        if ((x - from) * (y1 - y0) > big) { big = (x - from) * (y1 - y0); out = { x0: from, y0, x1: x, y1 }; }
        from = x + 1;
      }
    }
  }
  return out;
}
/** the boxes with the least to stamp: cut round the largest hole, over and under it from side to side, or beside it from top to foot, whichever leaves less; then each of those again */
function around(m: InkCells, c: Cut | null): Cut[] {
  if (!c) return [];
  const h = hole(m, c), cost = (q: ReadonlyArray<Cut | null>) => q.reduce((s, b) => s + (b ? area(b) + STAMP : 0), 0);
  const flat = [tight(m, c.x0, c.y0, c.x1, h.y0), tight(m, c.x0, h.y0, h.x0, h.y1), tight(m, h.x1, h.y0, c.x1, h.y1), tight(m, c.x0, h.y1, c.x1, c.y1)];
  const tall = [tight(m, c.x0, c.y0, h.x0, c.y1), tight(m, h.x0, c.y0, h.x1, h.y0), tight(m, h.x0, h.y1, h.x1, c.y1), tight(m, h.x1, c.y0, c.x1, c.y1)];
  const cut = cost(tall) < cost(flat) ? tall : flat;
  return cost(cut) < area(c) + STAMP ? cut.flatMap((q) => around(m, q)) : [c];
}
/** the parts of a picture to stamp; null: all of it, there is too little air */
export function inkParts(m: InkCells): readonly InkPart[] | null {
  const boxes = around(m, tight(m, 0, 0, GRID, GRID));
  // (a map with nothing in it knows nothing: a context that tells no places)
  if (!boxes.length) return null;
  if (boxes.reduce((s, b) => s + area(b), 0) > GRID * GRID * (1 - WORTH)) return null;
  return boxes.map((b) => ({ x0: b.x0 / GRID, y0: b.y0 / GRID, x1: b.x1 / GRID, y1: b.y1 / GRID }));
}

/** a frame's plain scale and shift (no turn): what the cuts are laid on whole pixels by */
export interface PlainView { a: number; e: number; d: number; f: number }
/** `cv`'s part sx, sy, sw, sh drawn at dx, dy, dw, dh as drawImage does, but only where its paint is; its own four sides stay where they are */
export function stampParts(ctx: CanvasRenderingContext2D, cv: HTMLCanvasElement, parts: readonly InkPart[] | null | undefined, t: PlainView, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): void {
  if (!parts) { ctx.drawImage(cv, sx, sy, sw, sh, dx, dy, dw, dh); return; }
  const kx = dw / sw, ky = dh / sh;
  // (a cut inside the picture, on the nearest whole device pixel; one at or past a side is that side)
  const X = (u: number) => { const s = u * cv.width; return s <= sx ? dx : s >= sx + sw ? dx + dw : (Math.round((dx + (s - sx) * kx) * t.a + t.e) - t.e) / t.a; };
  const Y = (u: number) => { const s = u * cv.height; return s <= sy ? dy : s >= sy + sh ? dy + dh : (Math.round((dy + (s - sy) * ky) * t.d + t.f) - t.f) / t.d; };
  for (const p of parts) {
    const x0 = X(p.x0), x1 = X(p.x1), y0 = Y(p.y0), y1 = Y(p.y1);
    if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) continue;
    ctx.drawImage(cv, sx + (x0 - dx) / kx, sy + (y0 - dy) / ky, (x1 - x0) / kx, (y1 - y0) / ky, x0, y0, x1 - x0, y1 - y0);
  }
}
