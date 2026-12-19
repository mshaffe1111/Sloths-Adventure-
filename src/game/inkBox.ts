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
  // (every box here is four plain numbers, and the shadow and filter are followed as they are set, not read a draw: a square's bake
  //  makes thousands of calls, and an object a call, or four reads of the context's own state a draw, made it measurably slower,
  //  ENG-FALLDRAW's bake timings)
  let ix0 = Infinity, iy0 = Infinity, ix1 = -Infinity, iy1 = -Infinity;
  let cx0 = 0, cy0 = 0, cx1 = W, cy1 = H;
  const st: number[] = [];
  const own: Array<[string, unknown]> = [];
  const props: string[] = [];
  // the transform, kept in step by arithmetic; read back from the context only when a call this does not follow left it unknown
  let tOk = false, ma = 1, mb = 0, mc = 0, md = 1, me = 0, mf = 0;
  const readT = () => { const m = g.getTransform(); ma = m.a; mb = m.b; mc = m.c; md = m.d; me = m.e; mf = m.f; tOk = true; };
  // the path's box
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
  const clearPath = () => { px0 = py0 = Infinity; px1 = py1 = -Infinity; };
  /** may a draw now spread past its box (a shadow or a filter)? Followed as they are set where the context's own setters can be watched */
  const spreadNow = () => g.shadowBlur > 0 || g.shadowOffsetX !== 0 || g.shadowOffsetY !== 0 || (g.filter !== undefined && g.filter !== 'none');
  let fx = spreadNow(), live = false;
  /** a draw over x0..x1, y0..y1 (device px; `any`: anywhere), grown by `d`: cut to the clip and added (the clip whole if it may spread) */
  const paint = (x0: number, y0: number, x1: number, y1: number, d: number, any = false) => {
    if (any || (live ? spreadNow() : fx)) { x0 = cx0; y0 = cy0; x1 = cx1; y1 = cy1; }
    else { x0 = Math.max(x0 - d, cx0); y0 = Math.max(y0 - d, cy0); x1 = Math.min(x1 + d, cx1); y1 = Math.min(y1 + d, cy1); }
    if (!(x1 > x0 && y1 > y0)) return;
    if (x0 < ix0) ix0 = x0;
    if (y0 < iy0) iy0 = y0;
    if (x1 > ix1) ix1 = x1;
    if (y1 > iy1) iy1 = y1;
  };
  /** a rect drawn now, under the transform, the path left as it was */
  const paintRect = (x: number, y: number, w: number, h: number, d: number) => {
    const s0 = px0, s1 = py0, s2 = px1, s3 = py1;
    clearPath();
    addRect(x, y, w, h);
    paint(px0, py0, px1, py1, d);
    px0 = s0; py0 = s1; px1 = s2; py1 = s3;
  };
  /** the scale of the current transform (its larger axis), for a width given in user units */
  const scale = () => { if (!tOk) readT(); return Math.max(Math.hypot(ma, mb), Math.hypot(mc, md)); };
  const strokeW = () => (g.lineWidth * Math.max(1, g.lineJoin === 'miter' ? g.miterLimit : 1)) / 2 * scale() + PAD;
  const hook = (name: string, make: (base: (...a: unknown[]) => unknown) => unknown) => {
    if (typeof c[name] !== 'function') return;
    own.push([name, Object.prototype.hasOwnProperty.call(c, name) ? c[name] : undefined]);
    c[name] = make(c[name] as (...a: unknown[]) => unknown);
  };
  const wrap = (name: string, f: (...a: never[]) => void) => hook(name, (base) => function (this: unknown, ...a: unknown[]) {
    (f as (...a: unknown[]) => void)(...a);
    return base.apply(g, a);
  });
  // the shadow and filter: watched through the context's own setters; a context whose state is not an accessor is read a draw instead
  for (const name of ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter']) {
    let o: object | null = Object.getPrototypeOf(c), dsc: PropertyDescriptor | undefined;
    while (o && !(dsc = Object.getOwnPropertyDescriptor(o, name))) o = Object.getPrototypeOf(o);
    if (Object.prototype.hasOwnProperty.call(c, name) || !dsc?.get || !dsc.set) { if (name !== 'filter' || dsc || Object.prototype.hasOwnProperty.call(c, name)) live = true; continue; }
    const { get, set } = dsc;
    Object.defineProperty(c, name, { configurable: true, enumerable: true, get() { return get.call(g); }, set(v) { set.call(g, v); fx = spreadNow(); } });
    props.push(name);
  }
  hook('save', (base) => function () {
    st.push(cx0, cy0, cx1, cy1, tOk ? 1 : 0, ma, mb, mc, md, me, mf, fx ? 1 : 0);
    return base.call(g);
  });
  hook('restore', (base) => function () {
    const r = base.call(g);
    if (st.length >= 12) {
      fx = st.pop() === 1; mf = st.pop()!; me = st.pop()!; md = st.pop()!; mc = st.pop()!; mb = st.pop()!; ma = st.pop()!; tOk = st.pop() === 1;
      cy1 = st.pop()!; cx1 = st.pop()!; cy0 = st.pop()!; cx0 = st.pop()!;
    } else { cx0 = 0; cy0 = 0; cx1 = W; cy1 = H; tOk = false; fx = spreadNow(); }
    return r;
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
  wrap('reset', () => { cx0 = 0; cy0 = 0; cx1 = W; cy1 = H; st.length = 0; clearPath(); tOk = false; fx = false; });
  for (const t of ['rotate', 'transform', 'resetTransform']) wrap(t, () => { tOk = false; });
  hook('beginPath', (base) => function () { clearPath(); return base.call(g); });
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
  hook('clip', (base) => function (...a: unknown[]) {
    if (typeof a[0] !== 'object' || a[0] === null) {
      if (px0 <= px1) { cx0 = Math.max(cx0, px0 - PAD); cy0 = Math.max(cy0, py0 - PAD); cx1 = Math.min(cx1, px1 + PAD); cy1 = Math.min(cy1, py1 + PAD); }
      else { cx0 = cy0 = 0; cx1 = cy1 = 0; }
    }
    return base.apply(g, a);
  });
  hook('fill', (base) => function (...a: unknown[]) {
    if (typeof a[0] === 'object' && a[0] !== null) paint(0, 0, 0, 0, 0, true);
    else if (px0 <= px1) paint(px0, py0, px1, py1, PAD);
    return base.apply(g, a);
  });
  hook('stroke', (base) => function (...a: unknown[]) {
    if (typeof a[0] === 'object' && a[0] !== null) paint(0, 0, 0, 0, 0, true);
    else if (px0 <= px1) paint(px0, py0, px1, py1, strokeW());
    return base.apply(g, a);
  });
  hook('fillRect', (base) => function (x: number, y: number, w: number, h: number) { paintRect(x, y, w, h, PAD); return base.call(g, x, y, w, h); });
  hook('strokeRect', (base) => function (x: number, y: number, w: number, h: number) { paintRect(x, y, w, h, strokeW()); return base.call(g, x, y, w, h); });
  wrap('fillText', () => paint(0, 0, 0, 0, 0, true));
  wrap('strokeText', () => paint(0, 0, 0, 0, 0, true));
  hook('drawImage', (base) => function (im: { width?: number; height?: number }, a: number, b: number, w?: number, h?: number, e?: number, f?: number, gw?: number, gh?: number) {
    const n = arguments.length;
    if (n >= 9) { paintRect(e!, f!, gw!, gh!, PAD); return base.call(g, im, a, b, w, h, e, f, gw, gh); }
    if (n >= 5) { paintRect(a, b, w!, h!, PAD); return base.call(g, im, a, b, w, h); }
    paintRect(a, b, Number(im?.width) || W, Number(im?.height) || H, PAD);
    return base.call(g, im, a, b);
  });
  // (put pixels ignore the transform and the clip)
  wrap('putImageData', (d: { width: number; height: number }, x: number, y: number) => {
    ix0 = Math.min(ix0, x); iy0 = Math.min(iy0, y); ix1 = Math.max(ix1, x + d.width); iy1 = Math.max(iy1, y + d.height);
  });
  return {
    stop() {
      for (const [name, was] of own.reverse()) {
        if (was === undefined) delete c[name];
        else c[name] = was;
      }
      for (const name of props) delete c[name];
      const x0 = Math.max(0, ix0), y0 = Math.max(0, iy0), x1 = Math.min(W, ix1), y1 = Math.min(H, iy1);
      return x1 > x0 && y1 > y0 ? { x0: Math.floor(x0), y0: Math.floor(y0), x1: Math.ceil(x1), y1: Math.ceil(y1) } : null;
    },
  };
}
