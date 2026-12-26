/**
 * THE SPIRE'S PROJECTING CONTEXT (4-9's piece 7, ENG-49B): every World 4 thing on the turning spire is drawn round by the game's OWN draw
 * code, with no adapter per kind. The engine hands a draw function this wrapper in place of the canvas: the function draws in flat world
 * px as it always does, and before each call that places something (an image, a rect, a path's point, an arc, a line of text) the wrapper
 * sets the real canvas's transform to the spire's projection LINEARISED AT THAT CALL'S OWN WORLD POINT (spire.ts: a flat x sits at the
 * angle (x - centre) / R; on the screen it is at the axis + R sin(angle), its width shrunk by cos(angle), lifted by the look down and
 * sloped as the look down slopes there). So
 * each path point lands exactly where the round spire puts it, and each picture or rect is placed and narrowed at its middle (exact for a
 * thing narrow next to the spire; a wide one bows less than the rock: a level lays wide pieces in parts). Nothing is drawn twice, so no
 * draw call is added (drawcheck's counts are the flat pass's); the wrapper only sets the transform, the cheap call.
 *
 * Behind the rock: a picture, rect or text whose middle is past the spire's edge is not drawn; a path point past it is held at the edge
 * (the shape folds round the edge, never across the front).
 *
 * The draw code's own translate / rotate / scale are kept as its local matrix (a stack with save and restore), so its world points are
 * known. getTransform answers the flat world's transform (the draw code culls with it as on a flat stage), and a transform the draw code
 * sets outright is read as one made from it (ropeArt.ts turns each rope slice so): made local again, and still projected. So a draw in
 * screen px has no place in a pass drawn through this (the engine draws its 'screen' and 'glow' layers on the real canvas).
 */
import { lipLimit, sliceWidth, type SpireSpec } from './spire.ts';
import { SPIRE_TILT } from './spireArt.ts';

const TILT_SIN = Math.sin(SPIRE_TILT);

/** where the view is: the spire's flat centre (the camera's middle: him), the camera's top, the axis on the screen (CSS px), the flat
 *  camera's left (for getTransform), and the device px per world px */
export interface SpireCtxView { centre: number; camX: number; camY: number; axis: number; k: number;
  /** how far off the rock the pass's things stand (world px): 0 for what is in the rock's face (a door's mouth, a climbing vine), the
   *  ledges' depth for what stands on a ledge (a pickup, a flag, the exit), so its foot meets the ledge's top as it is drawn round */
  out?: number }

/** a picture wider than this (world px) is laid round the spire in slices */
export const WIDE = 40;
/** words past this angle are not drawn: what they speak of has turned away ("Touch the door!" hung in the sky by the tower) */
const WORDS_LIM = 0.8;

type M = [number, number, number, number, number, number];
const ID: M = [1, 0, 0, 1, 0, 0];

/** the projecting wrapper (one per engine, reused every frame: no allocation in the frame but the stack's entries, kept) */
export class SpireCtx {
  ctx!: CanvasRenderingContext2D;
  private s!: SpireSpec;
  private v!: SpireCtxView;
  private lim = Math.PI / 2;
  /** the radius the pass's things are drawn at (the rock's, or a ledge's front) */
  private rad = 0;
  /** the draw code's local matrix (local px -> flat world px) */
  private m: M = [...ID] as M;
  /** saved matrices */
  private stack: M[] = [];
  private depth = 0;
  /** draws skipped as behind the rock this frame (the tests read it) */
  behind = 0;

  /** start a frame's pass on this canvas, spire and view; the caller's canvas state is saved and put back by end() */
  begin(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireCtxView): CanvasRenderingContext2D {
    this.ctx = ctx;
    this.s = s;
    this.v = v;
    this.lim = Math.min(Math.PI / 2, lipLimit(s, v.out ?? 0));
    this.rad = s.r + (v.out ?? 0);
    this.m = [...ID] as M;
    this.depth = 0;
    this.behind = 0;
    ctx.save();
    return this as unknown as CanvasRenderingContext2D;
  }
  end(): void {
    while (this.depth > 0) this.restore();
    this.ctx.restore();
  }

  // ---- the projection -------------------------------------------------------------------------------------------------------------
  /** set the real transform to the projection at the local point (x, y); false if that point is behind the rock (`clamp`: held at the
   *  edge instead, for a path's point; `level`: without the look down's slope, for words) */
  private at(x: number, y: number, clamp = false, level = false): boolean {
    const c = this.ctx;
    const m = this.m, s = this.s, v = this.v, k = v.k;
    const wx = m[0] * x + m[2] * y + m[4];
    let a = (wx - v.centre) / s.r;
    if (a > this.lim || a < -this.lim || (level && Math.abs(a) > WORDS_LIM)) {
      if (!clamp) { this.behind++; return false; }
      a = a > 0 ? this.lim : -this.lim;
    }
    const cos = Math.cos(a), sin = Math.sin(a), sx = v.axis + this.rad * sin, dy = -v.camY - this.rad * (1 - cos) * TILT_SIN;
    // (the point's own world x lands on sx: on the face where it is, or held at the edge where it is behind it)
    // (words are never squeezed: they stand at their point, as wide as anywhere)
    const wide = level ? 1 : cos, e = sx - wide * wx;
    // (and the look down's slope there: a step along the round lifts by sin(a) * TILT_SIN of it on the screen, as the ledges' tops climb
    //  toward the rock's edge, so a thing's foot follows the ledge's drawn top across its width at every turn, not only at the front. Flat,
    //  the exit's gate stood 10-13 px over the ledge on its near side half way round and at the rim: the lead's send-back 12-19)
    // (words stay level: placed at their turned point, drawn without the slope; the gate's "Touch the door!" leaned ~15 degrees at the rim)
    const lift = level ? 0 : sin * TILT_SIN;
    c.setTransform(k * wide * m[0], k * (m[1] - lift * m[0]), k * wide * m[2], k * (m[3] - lift * m[2]), k * (wide * m[4] + e), k * (m[5] + dy - lift * (m[4] - wx)));
    return true;
  }

  // ---- the draw code's own transform ------------------------------------------------------------------------------------------------
  save(): void {
    const e = this.stack[this.depth] ?? (this.stack[this.depth] = [...ID] as M);
    for (let i = 0; i < 6; i++) e[i] = this.m[i];
    this.depth++;
    this.ctx.save();
  }
  restore(): void {
    if (this.depth <= 0) return;
    this.depth--;
    const e = this.stack[this.depth];
    for (let i = 0; i < 6; i++) this.m[i] = e[i];
    this.ctx.restore();
  }
  private mul(a: number, b: number, c: number, d: number, e: number, f: number): void {
    const m = this.m;
    const m0 = m[0] * a + m[2] * b, m1 = m[1] * a + m[3] * b, m2 = m[0] * c + m[2] * d, m3 = m[1] * c + m[3] * d;
    m[4] = m[0] * e + m[2] * f + m[4];
    m[5] = m[1] * e + m[3] * f + m[5];
    m[0] = m0; m[1] = m1; m[2] = m2; m[3] = m3;
  }
  translate(x: number, y: number): void { this.mul(1, 0, 0, 1, x, y); }
  scale(x: number, y: number): void { this.mul(x, 0, 0, y, 0, 0); }
  rotate(r: number): void {
    const c = Math.cos(r), s = Math.sin(r);
    this.mul(c, s, -s, c, 0, 0);
  }
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void { this.mul(a, b, c, d, e, f); }
  /** the draw code sets the transform outright from the flat world's (getTransform, as ropeArt.ts layRope turns each slice): read back as
   *  that flat matrix, made local again (less the scale and the flat camera), so what it then draws is still projected */
  setTransform(a: number | DOMMatrix2DInit, b?: number, c?: number, d?: number, e?: number, f?: number): void {
    if (typeof a === 'object') { const q = a; this.setFlat(q.a ?? 1, q.b ?? 0, q.c ?? 0, q.d ?? 1, q.e ?? 0, q.f ?? 0); }
    else this.setFlat(a, b!, c!, d!, e!, f!);
  }
  resetTransform(): void { this.setFlat(1, 0, 0, 1, 0, 0); }
  private setFlat(a: number, b: number, c: number, d: number, e: number, f: number): void {
    const k = this.v.k, m = this.m;
    m[0] = a / k; m[1] = b / k; m[2] = c / k; m[3] = d / k; m[4] = e / k + this.v.camX; m[5] = f / k + this.v.camY;
  }
  getTransform(): DOMMatrix {
    // (the flat world's: scale k, the flat camera, then the local matrix)
    const m = this.m, k = this.v.k, ox = -this.v.camX * k, oy = -this.v.camY * k;
    return { a: k * m[0], b: k * m[1], c: k * m[2], d: k * m[3], e: k * m[4] + ox, f: k * m[5] + oy, is2D: true } as unknown as DOMMatrix;
  }

  // ---- calls that place something ----------------------------------------------------------------------------------------------------
  drawImage(img: CanvasImageSource, ...a: number[]): void {
    let cx: number, cy: number;
    if (a.length >= 8) { cx = a[4] + a[6] / 2; cy = a[5] + a[7] / 2; }
    else if (a.length >= 4) { cx = a[0] + a[2] / 2; cy = a[1] + a[3] / 2; }
    else { const im = img as { width?: number; height?: number }; cx = a[0] + (im.width ?? 0) / 2; cy = a[1] + (im.height ?? 0) / 2; }
    if (this.round(img, a)) return;
    if (!this.at(cx, cy)) return;
    (this.ctx.drawImage as (i: CanvasImageSource, ...r: number[]) => void)(img, ...a);
  }
  /**
   * A PICTURE WIDER THAN A THING NARROW NEXT TO THE SPIRE (WIDE px) is laid ROUND it (ENG-SPIREFOOT 2): cut across in slices, each sheared to
   * the curve at its two sides as the ledges' are (spireArt.ts shearStamp; spire.ts sliceWidth), what is past the spire's edge cut off there.
   * Placed whole at its middle, as it was, a wide one stood off the tower like a board: 4-9's 700 px fern bridge, the doors, the exit's gate.
   * A picture the draw code has turned (rotate) is placed whole still. False: not one for this
   */
  private round(img: CanvasImageSource, a: number[]): boolean {
    const m = this.m, im = img as { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
    if (m[1] !== 0 || m[2] !== 0 || m[0] === 0) return false;
    const iw = im.naturalWidth ?? im.width ?? 0, ih = im.naturalHeight ?? im.height ?? 0;
    const src = a.length >= 8, sx = src ? a[0] : 0, sy = src ? a[1] : 0, sw = src ? a[2] : iw, sh = src ? a[3] : ih;
    const x = src ? a[4] : a[0], y = src ? a[5] : a[1], w = src ? a[6] : a[2] ?? iw, h = src ? a[7] : a[3] ?? ih;
    const wa = m[0] * x + m[4], wb = m[0] * (x + w) + m[4];
    if (Math.abs(wb - wa) <= WIDE) return false;
    const c = this.ctx, v = this.v, k = v.k, r = this.s.r, lim = this.lim, R = this.rad;
    // (left to right on the spire; a mirrored picture's columns run the other way)
    const a0 = Math.max(-lim, (Math.min(wa, wb) - v.centre) / r), a1 = Math.min(lim, (Math.max(wa, wb) - v.centre) / r);
    if (a1 <= a0) { this.behind++; return true; }
    const u = (q: number) => sx + ((v.centre + q * r - wa) / (wb - wa)) * sw;
    const X = (q: number) => Math.round((v.axis + R * Math.sin(q)) * k), Y = (q: number) => (m[5] - v.camY - R * (1 - Math.cos(q)) * TILT_SIN) * k;
    for (let q0 = a0; q0 < a1 - 1e-6; ) {
      const q1 = Math.min(a1, q0 + sliceWidth(q0, R, TILT_SIN, k)), x0 = X(q0), x1 = X(q1), u0 = u(q0), u1 = u(q1);
      if (x1 > x0) {
        const y0 = Y(q0);
        // (a mirrored picture's slice is drawn mirrored too: from its right side, leftward)
        if (u1 > u0) { c.setTransform(1, (Y(q1) - y0) / (x1 - x0), 0, k * m[3], x0, y0); c.drawImage(img, u0, sy, u1 - u0, sh, 0, y, x1 - x0, h); }
        else { c.setTransform(-1, (y0 - Y(q1)) / (x1 - x0), 0, k * m[3], x1, Y(q1)); c.drawImage(img, u1, sy, u0 - u1, sh, 0, y, x1 - x0, h); }
      }
      q0 = q1;
    }
    return true;
  }
  fillRect(x: number, y: number, w: number, h: number): void { if (this.at(x + w / 2, y + h / 2)) this.ctx.fillRect(x, y, w, h); }
  strokeRect(x: number, y: number, w: number, h: number): void { if (this.at(x + w / 2, y + h / 2)) this.ctx.strokeRect(x, y, w, h); }
  clearRect(x: number, y: number, w: number, h: number): void { if (this.at(x + w / 2, y + h / 2)) this.ctx.clearRect(x, y, w, h); }
  fillText(t: string, x: number, y: number, mw?: number): void { if (this.at(x, y, false, true)) this.ctx.fillText(t, x, y, mw); }
  strokeText(t: string, x: number, y: number, mw?: number): void { if (this.at(x, y, false, true)) this.ctx.strokeText(t, x, y, mw); }
  moveTo(x: number, y: number): void { this.at(x, y, true); this.ctx.moveTo(x, y); }
  lineTo(x: number, y: number): void { this.at(x, y, true); this.ctx.lineTo(x, y); }
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): void { this.at(x, y, true); this.ctx.quadraticCurveTo(cx, cy, x, y); }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number): void { this.at(x, y, true); this.ctx.bezierCurveTo(a, b, c, d, x, y); }
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void { this.at(x2, y2, true); this.ctx.arcTo(x1, y1, x2, y2, r); }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean): void { this.at(x, y, true); this.ctx.arc(x, y, r, a0, a1, ccw); }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw?: boolean): void { this.at(x, y, true); this.ctx.ellipse(x, y, rx, ry, rot, a0, a1, ccw); }
  rect(x: number, y: number, w: number, h: number): void { this.at(x + w / 2, y + h / 2, true); this.ctx.rect(x, y, w, h); }
  roundRect(x: number, y: number, w: number, h: number, r?: number | number[]): void { this.at(x + w / 2, y + h / 2, true); this.ctx.roundRect(x, y, w, h, r as number); }

  // ---- calls passed straight through --------------------------------------------------------------------------------------------------
  beginPath(): void { this.ctx.beginPath(); }
  closePath(): void { this.ctx.closePath(); }
  fill(...a: unknown[]): void { (this.ctx.fill as (...r: unknown[]) => void)(...a); }
  stroke(...a: unknown[]): void { (this.ctx.stroke as (...r: unknown[]) => void)(...a); }
  clip(...a: unknown[]): void { (this.ctx.clip as (...r: unknown[]) => void)(...a); }
  setLineDash(d: number[]): void { this.ctx.setLineDash(d); }
  getLineDash(): number[] { return this.ctx.getLineDash(); }
  measureText(t: string): TextMetrics { return this.ctx.measureText(t); }
  createLinearGradient(a: number, b: number, c: number, d: number): CanvasGradient { return this.ctx.createLinearGradient(a, b, c, d); }
  createRadialGradient(a: number, b: number, c: number, d: number, e: number, f: number): CanvasGradient { return this.ctx.createRadialGradient(a, b, c, d, e, f); }
  createPattern(i: CanvasImageSource, r: string | null): CanvasPattern | null { return this.ctx.createPattern(i, r); }
  get canvas(): HTMLCanvasElement { return this.ctx.canvas; }
}

// (the canvas's style properties: read and written straight through)
for (const p of ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'globalCompositeOperation',
  'font', 'textAlign', 'textBaseline', 'direction', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'shadowBlur', 'shadowColor', 'shadowOffsetX',
  'shadowOffsetY', 'filter', 'letterSpacing'] as const) {
  Object.defineProperty(SpireCtx.prototype, p, {
    get(this: SpireCtx) { return (this.ctx as unknown as Record<string, unknown>)[p]; },
    set(this: SpireCtx, val: unknown) { (this.ctx as unknown as Record<string, unknown>)[p] = val; },
  });
}
