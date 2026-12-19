/**
 * Where a baked canvas can hold paint, known without reading a pixel back (ENG-FALLDRAW, 12-19: 4-42 upright, drawImageScreens over 7.5
 * at x 2350, where the ground's squares (protoArt.ts drawGroundChunks) were drawn whole, a full screen a frame, over a view the ground
 * covers a fifth of: a square is painted when a bank is near it, and is mostly clear where the bank's paint never reaches).
 *
 * `trackInk(g)` watches every draw made on `g` while a canvas is baked: each draw's box in the canvas's own pixels, cut to the box of
 * the clip it is drawn in, is added to one box. Every guess is on the large side (a curve by its control points, a stroke by its width
 * times the miter limit, a shadow, a filter, text or a Path2D by the whole canvas), so the box holds every pixel the bake can have
 * painted, and drawing the canvas over that box alone changes no pixel. Nothing is read back (PERFORMANCE-RULES §2): a bake inside a
 * frame stays as cheap as it was. `stop()` puts the context back as it was and returns the box (null: nothing was drawn).
 */

export interface InkBox { x0: number; y0: number; x1: number; y1: number }

/** device px added round every box: a draw's soft edge spreads a pixel past it, and a square drawn enlarged is smoothed from up to 2 px
 *  either side of each pixel, so the cut edge always has clear pixels under the filter */
const PAD = 4;
/** the methods watched; anything else passes straight through */
type Ctx = CanvasRenderingContext2D & Record<string, unknown>;

export function trackInk(g: CanvasRenderingContext2D): { stop(): InkBox | null } {
  const c = g as Ctx;
  const W = g.canvas?.width ?? 0, H = g.canvas?.height ?? 0;
  const whole: InkBox = { x0: 0, y0: 0, x1: W, y1: H };
  let ink: InkBox | null = null;
  let clip: InkBox = whole;
  const clips: InkBox[] = [];
  const own: Array<[string, unknown]> = [];
  // (the transform, read once until it changes; the path's box kept as four running numbers: a square's outline is thousands of points,
  //  and an object a point made its bake measurably slower, ENG-FALLDRAW's bake timings)
  let tOk = false, ma = 1, mb = 0, mc = 0, md = 1, me = 0, mf = 0;
  const readT = () => { const m = g.getTransform(); ma = m.a; mb = m.b; mc = m.c; md = m.d; me = m.e; mf = m.f; tOk = true; };
  let px0 = Infinity, py0 = Infinity, px1 = -Infinity, py1 = -Infinity;
  const add = (x: number, y: number) => {
    if (!tOk) readT();
    const X = ma * x + mc * y + me, Y = mb * x + md * y + mf;
    if (X < px0) px0 = X;
    if (X > px1) px1 = X;
    if (Y < py0) py0 = Y;
    if (Y > py1) py1 = Y;
  };
  const addRect = (x: number, y: number, w: number, h: number) => { add(x, y); add(x + w, y); add(x, y + h); add(x + w, y + h); };
  const path = (): InkBox | null => (px0 <= px1 ? { x0: px0, y0: py0, x1: px1, y1: py1 } : null);
  const clearPath = () => { px0 = py0 = Infinity; px1 = py1 = -Infinity; };
  /** a rect's box under the current transform, the path left as it was */
  const quad = (x: number, y: number, w: number, h: number): InkBox => {
    const s0 = px0, s1 = py0, s2 = px1, s3 = py1;
    clearPath();
    addRect(x, y, w, h);
    const b = path()!;
    px0 = s0; py0 = s1; px1 = s2; py1 = s3;
    return b;
  };
  const grow = (b: InkBox, d: number): InkBox => ({ x0: b.x0 - d, y0: b.y0 - d, x1: b.x1 + d, y1: b.y1 + d });
  const meet = (a: InkBox, b: InkBox): InkBox => ({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
  /** the scale of the current transform (its larger axis), for a width given in user units */
  const scale = () => { if (!tOk) readT(); return Math.max(Math.hypot(ma, mb), Math.hypot(mc, md)); };
  /** a draw over box `b` (device px; null: anywhere): added as cut to the clip, or the clip whole when it may spread past its box */
  const paint = (b: InkBox | null) => {
    const spread = !b || g.shadowBlur > 0 || g.shadowOffsetX !== 0 || g.shadowOffsetY !== 0 || (g.filter !== undefined && g.filter !== 'none');
    let d = spread ? clip : meet(grow(b!, PAD), clip);
    d = meet(d, whole);
    if (!(d.x1 > d.x0 && d.y1 > d.y0)) return;
    ink = ink ? { x0: Math.min(ink.x0, d.x0), y0: Math.min(ink.y0, d.y0), x1: Math.max(ink.x1, d.x1), y1: Math.max(ink.y1, d.y1) } : d;
  };
  /** method `name` watched: `f` sees its arguments first (the hot path methods take theirs as they are, no array made a call) */
  const hook = (name: string, make: (base: (...a: unknown[]) => unknown) => unknown) => {
    if (typeof c[name] !== 'function') return;
    own.push([name, Object.prototype.hasOwnProperty.call(c, name) ? c[name] : undefined]);
    c[name] = make(c[name] as (...a: unknown[]) => unknown);
  };
  const wrap = (name: string, f: (...a: never[]) => void) => hook(name, (base) => function (this: unknown, ...a: unknown[]) {
    (f as (...a: unknown[]) => void)(...a);
    return base.apply(g, a);
  });
  const stroke = () => (g.lineWidth * Math.max(1, g.lineJoin === 'miter' ? g.miterLimit : 1)) / 2 * scale();
  // (the transform kept in step by arithmetic, saved and restored with the clip: read back from the context only when a call this does
  //  not follow (setTransform by a matrix, rotate, transform, reset) left it unknown)
  const tStack: number[] = [];
  hook('save', (base) => function () {
    clips.push(clip);
    tStack.push(tOk ? 1 : 0, ma, mb, mc, md, me, mf);
    return base.call(g);
  });
  hook('restore', (base) => function () {
    clip = clips.pop() ?? whole;
    if (tStack.length) { mf = tStack.pop()!; me = tStack.pop()!; md = tStack.pop()!; mc = tStack.pop()!; mb = tStack.pop()!; ma = tStack.pop()!; tOk = tStack.pop() === 1; } else tOk = false;
    return base.call(g);
  });
  hook('translate', (base) => function (x: number, y: number) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) tOk = false;
    else if (tOk) { me += ma * x + mc * y; mf += mb * x + md * y; }
    return base.call(g, x, y);
  });
  hook('scale', (base) => function (x: number, y: number) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) tOk = false;
    else if (tOk) { ma *= x; mb *= x; mc *= y; md *= y; }
    return base.call(g, x, y);
  });
  hook('setTransform', (base) => function (...a: unknown[]) {
    if (a.length >= 6) { [ma, mb, mc, md, me, mf] = a as number[]; tOk = [ma, mb, mc, md, me, mf].every(Number.isFinite); } else tOk = false;
    return base.apply(g, a);
  });
  wrap('reset', () => { clip = whole; clips.length = 0; tStack.length = 0; clearPath(); tOk = false; });
  for (const t of ['rotate', 'transform', 'resetTransform']) wrap(t, () => { tOk = false; });
  wrap('beginPath', clearPath);
  hook('moveTo', (base) => function (x: number, y: number) { add(x, y); return base.call(g, x, y); });
  hook('lineTo', (base) => function (x: number, y: number) { add(x, y); return base.call(g, x, y); });
  hook('bezierCurveTo', (base) => function (a: number, b: number, p: number, q: number, x: number, y: number) { add(a, b); add(p, q); add(x, y); return base.call(g, a, b, p, q, x, y); });
  hook('quadraticCurveTo', (base) => function (a: number, b: number, x: number, y: number) { add(a, b); add(x, y); return base.call(g, a, b, x, y); });
  wrap('rect', (x: number, y: number, w: number, h: number) => addRect(x, y, w, h));
  wrap('roundRect', (x: number, y: number, w: number, h: number) => addRect(x, y, w, h));
  wrap('arc', (x: number, y: number, r: number) => addRect(x - r, y - r, 2 * r, 2 * r));
  wrap('ellipse', (x: number, y: number, rx: number, ry: number) => { const r = Math.max(rx, ry); addRect(x - r, y - r, 2 * r, 2 * r); });
  wrap('arcTo', (x1: number, y1: number, x2: number, y2: number) => { add(x1, y1); add(x2, y2); });
  // (a Path2D's box is not known: its fill may be anywhere in the clip, and a clip by it leaves the clip as it was)
  wrap('clip', (p?: unknown) => { if (typeof p !== 'object' || p === null) { const b = path(); clip = b ? meet(clip, grow(b, PAD)) : { x0: 0, y0: 0, x1: 0, y1: 0 }; } });
  wrap('fill', (p?: unknown) => paint(typeof p === 'object' && p !== null ? null : path()));
  wrap('stroke', (p?: unknown) => { const b = typeof p === 'object' && p !== null ? null : path(); paint(b && grow(b, stroke())); });
  hook('fillRect', (base) => function (x: number, y: number, w: number, h: number) { paint(quad(x, y, w, h)); return base.call(g, x, y, w, h); });
  wrap('strokeRect', (x: number, y: number, w: number, h: number) => paint(grow(quad(x, y, w, h), stroke())));
  wrap('fillText', () => paint(null));
  wrap('strokeText', () => paint(null));
  wrap('drawImage', (im: { width?: number; height?: number }, ...a: number[]) => {
    if (a.length >= 8) paint(quad(a[4], a[5], a[6], a[7]));
    else if (a.length >= 4) paint(quad(a[0], a[1], a[2], a[3]));
    else paint(quad(a[0], a[1], Number(im?.width) || W, Number(im?.height) || H));
  });
  // (put pixels ignore the transform and the clip)
  wrap('putImageData', (d: { width: number; height: number }, x: number, y: number) => {
    const b = { x0: x, y0: y, x1: x + d.width, y1: y + d.height };
    ink = ink ? { x0: Math.min(ink.x0, b.x0), y0: Math.min(ink.y0, b.y0), x1: Math.max(ink.x1, b.x1), y1: Math.max(ink.y1, b.y1) } : b;
  });
  return {
    stop() {
      for (const [name, was] of own.reverse()) {
        if (was === undefined) delete c[name];
        else c[name] = was;
      }
      if (!ink) return null;
      const b = meet(ink, whole);
      return b.x1 > b.x0 && b.y1 > b.y0 ? { x0: Math.floor(b.x0), y0: Math.floor(b.y0), x1: Math.ceil(b.x1), y1: Math.ceil(b.y1) } : null;
    },
  };
}
