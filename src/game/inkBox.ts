/**
 * THE INK BOX of a bake (ENG-PERF47): a 2D context wrapped so every call that can put paint on its canvas widens a box, in the canvas's
 * own pixels, that holds all of it. No pixel is read back (PERFORMANCE-RULES §2.9): the box is worked out from the calls themselves, so
 * it is never smaller than the paint (each shape's box under its transform, a stroke's width and joins, a shadow's blur and offset; a
 * call whose reach it cannot work out, text or a filter, takes the whole canvas). A bake stamped every frame then draws only its box
 * (drawGroundChunks: a ground square that is mostly air, the soil along its foot, was drawn whole: 4-42's basin, drawcheck).
 *
 *   const ink = inkContext(g);   draw through ink.ctx as through g;   ink.box(margin) -> { x0, y0, x1, y1 } whole pixels, or null (no paint)
 */
export interface InkBox { x0: number; y0: number; x1: number; y1: number }

import { GRID, type InkCells } from './inkCells.ts';

type M = { a: number; b: number; c: number; d: number; e: number; f: number };

const NO_NEW: ReadonlySet<string> = new Set(['destination-out', 'destination-in', 'source-atop']);

export function inkContext(g: CanvasRenderingContext2D): { ctx: CanvasRenderingContext2D; box: (margin?: number) => InkBox | null; /** where the paint can be, cell by cell (inkCells.ts, ENG-W6LEAF) */ cells: InkCells } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  // the path being built, in device pixels (its points as they are added, under the transform of that moment, as the canvas does)
  let px0 = Infinity, py0 = Infinity, px1 = -Infinity, py1 = -Infinity;
  // (a context property as a number: one a stand-in context does not keep reads 0)
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const W = () => g.canvas?.width ?? Infinity, H = () => g.canvas?.height ?? Infinity;
  // the clip's box (device pixels): each clip() narrows it to the path's box, save/restore keep it as the canvas keeps its clip
  let cx0 = -Infinity, cy0 = -Infinity, cx1 = Infinity, cy1 = Infinity;
  const clips: number[][] = [];
  const cells: InkCells = new Uint16Array(GRID);
  /** marked with two pixels more all round: a picture is drawn smoothed */
  const mark = (bx0: number, by0: number, bx1: number, by1: number) => {
    // (rubbing out, and colour laid on paint alone, bring none where there was none)
    if (NO_NEW.has(g.globalCompositeOperation)) return;
    const w = W(), h = H(), at = (v: number, all: number) => Math.max(0, Math.min(GRID - 1, Math.floor((v * GRID) / all) || 0)), a = at(bx0 - 2, w), b = at(bx1 + 2, w), bits = ((2 << b) - 1) & ~((1 << a) - 1);
    for (let y = at(by0 - 2, h), z = at(by1 + 2, h); y <= z; y++) cells[y] |= bits;
  };
  const all = () => { x0 = 0; y0 = 0; x1 = W(); y1 = H(); cells.fill(0xffff); };
  const m = (): M => g.getTransform();
  const pt = (t: M, x: number, y: number) => {
    const X = t.a * x + t.c * y + t.e, Y = t.b * x + t.d * y + t.f;
    if (!(Number.isFinite(X) && Number.isFinite(Y))) { px0 = py0 = -Infinity; px1 = py1 = Infinity; return; }
    if (X < px0) px0 = X; if (X > px1) px1 = X; if (Y < py0) py0 = Y; if (Y > py1) py1 = Y;
  };
  // (a circle's or ellipse's box: its centre +- the radius along each user axis, under the transform)
  const disc = (x: number, y: number, rx: number, ry: number) => {
    const t = m(), r = Math.max(Math.abs(rx), Math.abs(ry));
    pt(t, x - r, y - r); pt(t, x + r, y - r); pt(t, x - r, y + r); pt(t, x + r, y + r);
  };
  const rectPts = (x: number, y: number, w: number, h: number) => { const t = m(); pt(t, x, y); pt(t, x + w, y); pt(t, x, y + h); pt(t, x + w, y + h); };
  // (a box painted: widened by the shadow the context would cast with it, then taken into the ink box)
  const take = (bx0: number, by0: number, bx1: number, by1: number) => {
    if (!(bx1 >= bx0 && by1 >= by0)) return;
    const blur = num(g.shadowBlur), ox = num(g.shadowOffsetX), oy = num(g.shadowOffsetY);
    if ((blur > 0 || ox || oy) && typeof g.shadowColor === 'string' && !/^(transparent|rgba\([^)]*,\s*0(\.0*)?\))$/.test(String(g.shadowColor).replace(/\s+/g, ''))) {
      const s = blur * 2 + 2;
      bx0 = Math.min(bx0, bx0 + ox - s); by0 = Math.min(by0, by0 + oy - s); bx1 = Math.max(bx1, bx1 + ox + s); by1 = Math.max(by1, by1 + oy + s);
    }
    // (and to the canvas: a paint wholly off it takes nothing, else two off either side would box the whole canvas between them)
    bx0 = Math.max(bx0, cx0, 0); by0 = Math.max(by0, cy0, 0); bx1 = Math.min(bx1, cx1, W()); by1 = Math.min(by1, cy1, H());
    if (!(bx1 > bx0 && by1 > by0)) return;
    mark(bx0, by0, bx1, by1);
    if (bx0 < x0) x0 = bx0; if (by0 < y0) y0 = by0; if (bx1 > x1) x1 = bx1; if (by1 > y1) y1 = by1;
  };
  const scaleOf = (t: M) => Math.max(Math.hypot(t.a, t.b), Math.hypot(t.c, t.d));
  const fill = () => take(px0, py0, px1, py1);
  const stroke = () => {
    const t = m();
    // (half the line's width out from the path, and a miter join's spike: up to miterLimit half-widths)
    const lw = (num(g.lineWidth) || 1) * scaleOf(t);
    const out = lw * (g.lineJoin === 'round' || g.lineJoin === 'bevel' ? 1 : Math.max(1, num(g.miterLimit) || 10)) + lw;
    take(px0 - out, py0 - out, px1 + out, py1 + out);
  };
  // (filters and composite modes that can paint outside what is drawn: the whole canvas)
  const unknown = () => (typeof g.filter === 'string' && g.filter !== '' && g.filter !== 'none' ? all() : undefined);
  const hooks: Record<string, (...a: never[]) => unknown> = {
    save: () => { clips.push([cx0, cy0, cx1, cy1]); return g.save(); },
    reset: () => { cx0 = cy0 = -Infinity; cx1 = cy1 = Infinity; clips.length = 0; px0 = py0 = Infinity; px1 = py1 = -Infinity; return (g as unknown as { reset: () => void }).reset(); },
    restore: () => { const c = clips.pop(); if (c) [cx0, cy0, cx1, cy1] = c; return g.restore(); },
    // (a clip by a Path2D: its reach is not known here, so it narrows nothing)
    clip: (...a: unknown[]) => {
      if (!a.length || typeof a[0] === 'string') { cx0 = Math.max(cx0, px0); cy0 = Math.max(cy0, py0); cx1 = Math.min(cx1, px1); cy1 = Math.min(cy1, py1); }
      return (g.clip as (...a: unknown[]) => void)(...a);
    },
    beginPath: () => { px0 = py0 = Infinity; px1 = py1 = -Infinity; return g.beginPath(); },
    moveTo: (x: number, y: number) => { pt(m(), x, y); return g.moveTo(x, y); },
    lineTo: (x: number, y: number) => { pt(m(), x, y); return g.lineTo(x, y); },
    // (a curve lies inside the hull of its points)
    quadraticCurveTo: (cx: number, cy: number, x: number, y: number) => { const t = m(); pt(t, cx, cy); pt(t, x, y); return g.quadraticCurveTo(cx, cy, x, y); },
    bezierCurveTo: (a: number, b: number, c: number, d: number, x: number, y: number) => { const t = m(); pt(t, a, b); pt(t, c, d); pt(t, x, y); return g.bezierCurveTo(a, b, c, d, x, y); },
    arc: (x: number, y: number, r: number, s: number, e: number, ccw?: boolean) => { disc(x, y, r, r); return g.arc(x, y, r, s, e, ccw); },
    arcTo: (a: number, b: number, c: number, d: number, r: number) => { const t = m(); pt(t, a, b); pt(t, c, d); disc(a, b, r, r); return g.arcTo(a, b, c, d, r); },
    ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number, ccw?: boolean) => { disc(x, y, rx, ry); return g.ellipse(x, y, rx, ry, rot, s, e, ccw); },
    rect: (x: number, y: number, w: number, h: number) => { rectPts(x, y, w, h); return g.rect(x, y, w, h); },
    roundRect: (x: number, y: number, w: number, h: number, r?: unknown) => { rectPts(x, y, w, h); return (g as unknown as { roundRect: (...a: unknown[]) => void }).roundRect(x, y, w, h, r); },
    fill: (...a: unknown[]) => { unknown(); if (a.length && typeof a[0] === 'object') all(); else fill(); return (g.fill as (...a: unknown[]) => void)(...a); },
    stroke: (...a: unknown[]) => { unknown(); if (a.length) all(); else stroke(); return (g.stroke as (...a: unknown[]) => void)(...a); },
    fillRect: (x: number, y: number, w: number, h: number) => {
      unknown();
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(x, y, w, h); fill();
      [px0, py0, px1, py1] = s;
      return g.fillRect(x, y, w, h);
    },
    strokeRect: (x: number, y: number, w: number, h: number) => {
      unknown();
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(x, y, w, h); stroke();
      [px0, py0, px1, py1] = s;
      return g.strokeRect(x, y, w, h);
    },
    drawImage: (img: CanvasImageSource, ...a: number[]) => {
      unknown();
      // (its destination: (dx, dy) at the picture's own size, (dx, dy, dw, dh), or the last four of nine)
      let dx: number, dy: number, dw: number, dh: number;
      if (a.length >= 8) [, , , , dx, dy, dw, dh] = a;
      else if (a.length >= 4) [dx, dy, dw, dh] = a;
      else {
        [dx, dy] = a;
        const s = img as { width?: number; height?: number; videoWidth?: number; videoHeight?: number };
        dw = s.videoWidth || s.width || 0; dh = s.videoHeight || s.height || 0;
      }
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(dx, dy, dw, dh); fill();
      [px0, py0, px1, py1] = s;
      return (g.drawImage as (...a: unknown[]) => void)(img, ...a);
    },
    putImageData: (d: ImageData, x: number, y: number, ...a: number[]) => {
      take(x, y, x + d.width, y + d.height);
      return (g.putImageData as (...a: unknown[]) => void)(d, x, y, ...a);
    },
    fillText: (...a: unknown[]) => { all(); return (g.fillText as (...a: unknown[]) => void)(...a); },
    strokeText: (...a: unknown[]) => { all(); return (g.strokeText as (...a: unknown[]) => void)(...a); },
  };
  const ctx = new Proxy(g, {
    get(t, k) {
      if (typeof k === 'string' && k in hooks) return hooks[k];
      const v = (t as unknown as Record<string | symbol, unknown>)[k];
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
    set(t, k, v) { (t as unknown as Record<string | symbol, unknown>)[k] = v; return true; },
  });
  const box = (margin = 0): InkBox | null => {
    if (!(x1 >= x0 && y1 >= y0)) return null;
    const bx0 = Math.max(0, Math.floor(x0) - margin), by0 = Math.max(0, Math.floor(y0) - margin);
    const bx1 = Math.min(W(), Math.ceil(x1) + margin), by1 = Math.min(H(), Math.ceil(y1) + margin);
    return bx1 > bx0 && by1 > by0 ? { x0: bx0, y0: by0, x1: bx1, y1: by1 } : null;
  };
  return { ctx, box, cells };
}
