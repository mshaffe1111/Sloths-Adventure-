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

/** device px added round every box: a draw's soft edge spreads a pixel past it, and the square drawn scaled is smoothed from up to 2 px
 *  either side of each pixel (a margin of 2 left the 4-42 floor's lip 6 of 255 off sideways: ENG-FALLDRAW's uncut stills) */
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
  let path: InkBox | null = null;
  const own: Array<[string, unknown]> = [];
  // (the transform, read once until it changes: a square's outline is thousands of points)
  let mm: DOMMatrix | null = null;
  const pt = (x: number, y: number, b: InkBox | null): InkBox => {
    const m = mm ?? (mm = g.getTransform());
    const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f;
    return b ? { x0: Math.min(b.x0, X), y0: Math.min(b.y0, Y), x1: Math.max(b.x1, X), y1: Math.max(b.y1, Y) } : { x0: X, y0: Y, x1: X, y1: Y };
  };
  const quad = (x: number, y: number, w: number, h: number, b: InkBox | null = null) => pt(x + w, y + h, pt(x, y + h, pt(x + w, y, pt(x, y, b))));
  const grow = (b: InkBox, d: number): InkBox => ({ x0: b.x0 - d, y0: b.y0 - d, x1: b.x1 + d, y1: b.y1 + d });
  const meet = (a: InkBox, b: InkBox): InkBox => ({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
  /** the scale of the current transform (its larger axis), for a width given in user units */
  const scale = () => { const m = g.getTransform(); return Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)); };
  /** a draw over box `b` (device px; null: anywhere): added as cut to the clip, or the clip whole when it may spread past its box */
  const paint = (b: InkBox | null) => {
    const spread = !b || g.shadowBlur > 0 || g.shadowOffsetX !== 0 || g.shadowOffsetY !== 0 || (g.filter !== undefined && g.filter !== 'none');
    let d = spread ? clip : meet(grow(b!, PAD), clip);
    d = meet(d, whole);
    if (!(d.x1 > d.x0 && d.y1 > d.y0)) return;
    ink = ink ? { x0: Math.min(ink.x0, d.x0), y0: Math.min(ink.y0, d.y0), x1: Math.max(ink.x1, d.x1), y1: Math.max(ink.y1, d.y1) } : d;
  };
  const wrap = (name: string, f: (...a: never[]) => void) => {
    if (typeof c[name] !== 'function') return;
    const was = Object.prototype.hasOwnProperty.call(c, name) ? c[name] : undefined;
    own.push([name, was]);
    const base = c[name] as (...a: unknown[]) => unknown;
    c[name] = function (this: unknown, ...a: unknown[]) {
      (f as (...a: unknown[]) => void)(...a);
      return base.apply(g, a);
    };
  };
  const stroke = () => (g.lineWidth * Math.max(1, g.lineJoin === 'miter' ? g.miterLimit : 1)) / 2 * scale();
  wrap('save', () => { clips.push(clip); });
  wrap('restore', () => { clip = clips.pop() ?? whole; mm = null; });
  wrap('reset', () => { clip = whole; clips.length = 0; path = null; mm = null; });
  for (const t of ['translate', 'scale', 'rotate', 'transform', 'setTransform', 'resetTransform']) wrap(t, () => { mm = null; });
  wrap('beginPath', () => { path = null; });
  wrap('moveTo', (x: number, y: number) => { path = pt(x, y, path); });
  wrap('lineTo', (x: number, y: number) => { path = pt(x, y, path); });
  wrap('rect', (x: number, y: number, w: number, h: number) => { path = quad(x, y, w, h, path); });
  wrap('roundRect', (x: number, y: number, w: number, h: number) => { path = quad(x, y, w, h, path); });
  wrap('arc', (x: number, y: number, r: number) => { path = quad(x - r, y - r, 2 * r, 2 * r, path); });
  wrap('ellipse', (x: number, y: number, rx: number, ry: number) => { const r = Math.max(rx, ry); path = quad(x - r, y - r, 2 * r, 2 * r, path); });
  wrap('arcTo', (x1: number, y1: number, x2: number, y2: number) => { path = pt(x2, y2, pt(x1, y1, path)); });
  wrap('quadraticCurveTo', (a: number, b: number, x: number, y: number) => { path = pt(x, y, pt(a, b, path)); });
  wrap('bezierCurveTo', (a: number, b: number, p: number, q: number, x: number, y: number) => { path = pt(x, y, pt(p, q, pt(a, b, path))); });
  // (a Path2D's box is not known: its fill may be anywhere in the clip, and a clip by it leaves the clip as it was)
  wrap('clip', (p?: unknown) => { if (typeof p !== 'object' || p === null) clip = path ? meet(clip, grow(path, PAD)) : { x0: 0, y0: 0, x1: 0, y1: 0 }; });
  wrap('fill', (p?: unknown) => paint(typeof p === 'object' && p !== null ? null : path));
  wrap('stroke', (p?: unknown) => paint(typeof p === 'object' && p !== null ? null : path && grow(path, stroke())));
  wrap('fillRect', (x: number, y: number, w: number, h: number) => paint(quad(x, y, w, h)));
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
