/**
 * The turning spire's drawing (spire.ts has the numbers): the rock as ONE seamless strip drawn in vertical slices round the front half,
 * its round shading, and its ledges drawn in slices at their own depth off the rock (the far lip of a ledge past the rock's edge first,
 * so the rock hides its inner part). Everything here is baked once (PERFORMANCE-RULES §2.1-2.3) and stamped with drawImage: no gradient,
 * blur, filter, clip or readback per frame, and no allocation in the frame.
 *
 * THE ROCK AND THE LEDGES ARE STAND-INS, code-baked at the painted strip's planned size (2x C by a ring, tiled ring over ring) for the
 * first proof: the frame cost of a picture this size is the same whatever is painted on it. The painted strip replaces them (the lead's
 * art run after the proof).
 */
import { circ, lipLimit, sliceWidth, stripU, type SpireSpec } from './spire.ts';

/** the baked pictures' scale (px of picture per world px): q0 draws at 2x */
const TS = 2;
/** the spire's ledge look: stone, and the crumble tip it names (Dot's line for a crumbling ledge drawn so; the lead's words 12-19:
 *  "Shaky branches drop" was said over stone slabs). The engine sets it for a spire stage (lessons.ts setLessonLookTip, helpRung's words) */
export const LEDGE_LOOK = { name: 'stone', crumbleTip: 'lesson.crumble.stone' } as const;
/** the far face's own light: a cool, dim wash over the view, this strong at the far face's middle (farness 1); and its falls behind the
 *  spire, this much wider than the rock each side (world px on the screen) */
export const FAR_LIGHT = { tint: 'rgb(28, 46, 72)', alpha: 0.3, fallsOut: 110 } as const;
/** a ledge's drawn face (world px): its top band and its full height under its floor line */
export const LEDGE_FACE = { top: 9, h: 46 } as const;
/** the ledge picture's length (world px): it repeats along a longer ledge */
const LEDGE_LEN = 800;
/** how many shades of the ledge picture (lit at the front, dimmer to the edges) */
const LEDGE_SHADES = 10;
/** the camera looks down on the spire this much (radians): a ring's sides stand higher on the screen than its front, so the stone
 *  courses and the ledges bow round it (the round read). At the front, where he stands, it moves nothing */
export const SPIRE_TILT = 0.16;
const TILT_SIN = Math.sin(SPIRE_TILT);
/** how far up the screen a point at angle `a`, `r` px from the axis, is drawn by the tilt (world px; 0 at the front) */
const rise = (r: number, a: number): number => r * (1 - Math.cos(a)) * TILT_SIN;

/** a ledge as the drawing reads it (an engine platform is one): a crumbling one (type 'fragile') shakes and darkens while its timer runs
 *  (fragileTimer, of crumbleAfter or the engine's 1.1 s) and is not drawn while broken (it grows back: regrow.ts) */
export interface SpireLedge { x: number; y: number; width: number; type?: string; fragileTimer?: number; crumbleAfter?: number; broken?: boolean; /** drawn by its own
   *  painted piece (a frond's bridge, a bud's pad: w4Play.ts), never as a stone ledge */ art?: string }
/** a crumbling ledge's shake while it goes (world px at its worst) and the engine's hold when it names none (s; engine.ts) */
const CRUMBLE = { shake: 1.6, hold: 1.1 } as const;

/** a baked picture as the frame draws it: an ImageBitmap (§2.12), or the canvas where a browser has no OffscreenCanvas */
type Pic = ImageBitmap | HTMLCanvasElement;
interface Baked { r: number; c: number; ringH: number; rings: number; rock: Pic; shade: Pic; ledges: Pic[] }
let baked: Baked | null = null;

/** a small seeded random (the stand-in's stones are the same every run) */
function rand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a baked canvas made an ImageBitmap at once (through an OffscreenCanvas): a frame stamps a bitmap, never a canvas it might copy
 *  (PERFORMANCE-RULES §2.12; the first proof measured the rock drawn from its canvas at about 20 ms a frame headless). The canvas is let go */
function pic(cv: HTMLCanvasElement): Pic {
  if (typeof OffscreenCanvas === 'undefined') return cv;
  const off = new OffscreenCanvas(cv.width, cv.height);
  off.getContext('2d')!.drawImage(cv, 0, 0);
  cv.width = cv.height = 0;
  return off.transferToImageBitmap();
}

function canvas(w: number, h: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w));
  cv.height = Math.max(1, Math.round(h));
  return cv;
}

/** one ring of the stand-in rock, `c` px round (world), seamless left to right and top to bottom: courses of stone, cracks, moss and wet streaks */
function bakeRing(c: number, ringH: number): HTMLCanvasElement {
  const cv = canvas(c * TS, ringH * TS);
  const g = cv.getContext('2d')!;
  g.scale(TS, TS);
  const rnd = rand(4909);
  g.fillStyle = '#3d4943';
  g.fillRect(0, 0, c, ringH);
  // (anything drawn across an edge is drawn again one strip over, so the strip wraps with no seam)
  const wrapX = (draw: (dx: number) => void) => { draw(0); draw(-c); draw(c); };
  const rows = 6, rowH = ringH / rows;
  for (let r = 0; r < rows; r++) {
    let x = rnd() * c;
    const end = x + c;
    while (x < end) {
      let w = 55 + rnd() * 85;
      if (end - x - w < 40) w = end - x;
      const y = r * rowH, l = 30 + rnd() * 14, hue = 145 + rnd() * 30, sat = 6 + rnd() * 10;
      const x1 = x, w1 = w;
      wrapX((dx) => {
        g.fillStyle = `hsl(${hue}, ${sat}%, ${l}%)`;
        g.beginPath();
        g.roundRect(x1 + dx + 2, y + 2, w1 - 4, rowH - 4, 7);
        g.fill();
        // (lit from above: a pale top lip, a dark foot)
        g.fillStyle = `hsla(${hue}, ${sat}%, ${l + 16}%, 0.75)`;
        g.fillRect(x1 + dx + 6, y + 3, w1 - 12, 3);
        g.fillStyle = 'rgba(10, 16, 14, 0.45)';
        g.fillRect(x1 + dx + 4, y + rowH - 6, w1 - 8, 3);
      });
      // a crack or two
      if (rnd() < 0.45) {
        const cx = x + w * (0.25 + rnd() * 0.5), cy = y + 4;
        const pts = [0, 1, 2, 3].map((i) => [cx + (rnd() - 0.5) * 12, cy + (i * (rowH - 8)) / 3]);
        wrapX((dx) => {
          g.strokeStyle = 'rgba(12, 18, 16, 0.6)';
          g.lineWidth = 1.4;
          g.beginPath();
          pts.forEach(([px, py], i) => (i ? g.lineTo(px + dx, py) : g.moveTo(px + dx, py)));
          g.stroke();
        });
      }
      x += w;
    }
  }
  // moss in the joints and on the tops of stones
  for (let i = 0; i < c / 18; i++) {
    const x = rnd() * c, y = Math.floor(rnd() * rows) * rowH + (rnd() < 0.7 ? 1 : rowH - 4), rx = 8 + rnd() * 26, ry = 2 + rnd() * 4;
    // (its colour picked once: every copy across the seam is the same moss)
    const fill = `hsla(${88 + rnd() * 30}, 45%, ${30 + rnd() * 12}%, 0.85)`;
    wrapX((dx) => {
      g.fillStyle = fill;
      g.beginPath();
      g.ellipse(x + dx, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  return cv;
}

/** the round shading over the rock, one picture stretched across it: lit from the upper left, dark round both edges */
function bakeShade(): HTMLCanvasElement {
  const n = 256, cv = canvas(n, 1), g = cv.getContext('2d')!;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1, a = Math.asin(u);
    const lit = Math.max(0, Math.cos(a + 0.5));
    const rim = Math.pow(Math.abs(u), 4);
    const dark = Math.min(0.9, (1 - (0.22 + 0.78 * lit)) * 0.95 + rim * 0.4);
    g.fillStyle = `rgba(6, 10, 14, ${dark.toFixed(3)})`;
    g.fillRect(i, 0, 1, 1);
  }
  return cv;
}

/** the stand-in ledge: a stone shelf, its mossy top band and its face, repeating every LEDGE_LEN; one copy per shade */
function bakeLedges(): HTMLCanvasElement[] {
  const base = canvas(LEDGE_LEN * TS, LEDGE_FACE.h * TS), g = base.getContext('2d')!;
  g.scale(TS, TS);
  const rnd = rand(491);
  const L = LEDGE_LEN, H = LEDGE_FACE.h, T = LEDGE_FACE.top;
  g.fillStyle = '#56615a';
  g.fillRect(0, 0, L, H);
  for (let x = 0; x < L; ) {
    const w = Math.min(L - x, 40 + rnd() * 50);
    g.fillStyle = `hsl(${140 + rnd() * 25}, ${8 + rnd() * 8}%, ${34 + rnd() * 12}%)`;
    g.fillRect(x + 1, T, w - 2, H - T - 6);
    g.fillStyle = 'rgba(8, 12, 10, 0.5)';
    g.fillRect(x, T, 1.5, H - T - 6);
    x += w;
  }
  // the top: a band of moss on the walking face
  g.fillStyle = '#7f9a55';
  g.fillRect(0, 0, L, T);
  g.fillStyle = 'rgba(210, 230, 160, 0.5)';
  g.fillRect(0, 0, L, 2);
  for (let i = 0; i < L / 14; i++) {
    g.fillStyle = `hsla(${80 + rnd() * 30}, 40%, ${28 + rnd() * 14}%, 0.9)`;
    g.fillRect(rnd() * L, T - 2, 4 + rnd() * 16, 3 + rnd() * 4);
  }
  // its underside in shadow
  g.fillStyle = 'rgba(6, 10, 8, 0.6)';
  g.fillRect(0, H - 6, L, 6);
  const out = [base];
  for (let s = 1; s < LEDGE_SHADES; s++) {
    const cv = canvas(base.width, base.height), c2 = cv.getContext('2d')!;
    c2.drawImage(base, 0, 0);
    c2.fillStyle = `rgba(6, 10, 14, ${(0.065 * s).toFixed(3)})`;
    c2.fillRect(0, 0, cv.width, cv.height);
    out.push(cv);
  }
  return out;
}

/** the baked pictures for this spire and a view `viewH` (world px) tall: the rock is baked tall enough that one slice is one stamp */
function bake(s: SpireSpec, viewH: number): Baked {
  const rings = Math.ceil(viewH / s.ringH) + 2, c = circ(s);
  if (baked && baked.r === s.r && baked.ringH === s.ringH && baked.rings >= rings) return baked;
  const ring = bakeRing(c, s.ringH);
  const rock = canvas(ring.width, ring.height * rings);
  const g = rock.getContext('2d')!;
  for (let i = 0; i < rings; i++) g.drawImage(ring, 0, i * ring.height);
  ring.width = ring.height = 0;
  if (baked && 'close' in baked.rock) baked.rock.close();
  baked = { r: s.r, c, ringH: s.ringH, rings, rock: pic(rock), shade: baked?.shade ?? pic(bakeShade()), ledges: baked?.ledges ?? bakeLedges().map(pic) };
  return baked;
}

/** let the baked pictures go (the stage is left) */
export function spireArtRelease(): void {
  for (const p of baked ? [baked.rock, baked.shade, ...baked.ledges] : []) {
    if ('close' in p) p.close();
    else p.width = p.height = 0;
  }
  baked = null;
}

/** where the view is: the spire's axis on the screen and the camera (CSS px), and the device px per world px */
export interface SpireView { centre: number; camY: number; axis: number; vw: number; vh: number; k: number; /** the game's clock (s): a crumbling ledge's shake */ t?: number }

/** a point of the rock's face at angle `a`: its screen x, and the top of the drawn rock there (device px; no closure made per frame) */
const rx = (s: SpireSpec, v: SpireView, a: number): number => (v.axis + s.r * Math.sin(a)) * v.k;
const ry = (s: SpireSpec, v: SpireView, top: number, a: number): number => top - rise(s.r, a) * v.k;

/** one slice: the picture's columns u..u+uw (rows v..v+vh) stamped square from x0 to x1 (device px, either order), its top at y, h tall */
function stamp(ctx: CanvasRenderingContext2D, img: CanvasImageSource, u: number, v: number, uw: number, vh: number, x0: number, x1: number, y: number, h: number): void {
  // (its sides on whole device px, so the slices meet with no seam; its top and foot where they fall, so the smoothing blends each slice's
  //  edge and the curve reads round, not stair-stepped: the lead's send-back 12-19, ENG-49B)
  const X0 = Math.round(Math.min(x0, x1)), X1 = Math.max(X0 + 1, Math.round(Math.max(x0, x1)));
  ctx.drawImage(img, u, v, uw, vh, X0, y, X1 - X0, h);
}

/** one ledge slice sheared to its two top corners (device px): its left side at x0 from yA, its right at x1 from yB, h tall; the sides on
 *  whole device px so the slices meet. The transform is put back to the device's (the caller draws in device px) */
function shearStamp(ctx: CanvasRenderingContext2D, img: CanvasImageSource, u: number, uw: number, vh: number, x0: number, x1: number, yA: number, yB: number, h: number, v = 0): void {
  const L = Math.round(Math.min(x0, x1)), Rr = Math.max(L + 1, Math.round(Math.max(x0, x1)));
  const left = x0 <= x1 ? yA : yB, right = x0 <= x1 ? yB : yA;
  ctx.setTransform(1, (right - left) / (Rr - L), 0, 1, L, left);
  ctx.drawImage(img, u, v, uw, vh, 0, 0, Rr - L, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** a ledge's edge lines, one path each a ledge (the slices' tops and feet, kept from frame to frame: no allocation in the frame) */
const RIM = { top: '#8fae5f', foot: 'rgba(6, 10, 8, 0.85)', w: 1.6, max: 256 } as const;
const rimX = new Float32Array(RIM.max), rimY = new Float32Array(RIM.max);
/** one smooth line through the n points (device px), drawn over the slices' stepped edge */
function rimLine(ctx: CanvasRenderingContext2D, n: number, dy: number, colour: string, w: number): void {
  if (n < 2) return;
  ctx.beginPath();
  ctx.moveTo(rimX[0], rimY[0] + dy);
  for (let i = 1; i < n; i++) ctx.lineTo(rimX[i], rimY[i] + dy);
  ctx.strokeStyle = colour;
  ctx.lineWidth = w;
  ctx.stroke();
}

/** one pass of the ledges: 'back' draws the slices past the rock's edge (before the rock), 'front' the rest (after it) */
function drawLedges(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, b: Baked, ledges: readonly SpireLedge[], back: boolean): void {
  const lim = lipLimit(s, s.depth), R = s.r + s.depth, k = v.k, texW = b.ledges[0].width, texH = b.ledges[0].height;
  const h = LEDGE_FACE.h * k;
  for (let i = 0; i < ledges.length; i++) {
    const pl = ledges[i];
    if (pl.broken || pl.art) continue;
    // (her ledge is drawn from its painting, drawHerLedge)
    const hl = s.herLedge;
    if (hl && pl.y === hl.y && pl.x >= hl.x0 - 1 && pl.x + pl.width <= hl.x1 + 1) continue;
    if (pl.y + LEDGE_FACE.h < v.camY || pl.y > v.camY + v.vh) continue;
    // (a crumbling ledge going: how far gone, 0..1; it shakes and is drawn a shade darker)
    const go = pl.fragileTimer === undefined ? 0 : Math.max(0, Math.min(1, 1 - pl.fragileTimer / (pl.crumbleAfter ?? CRUMBLE.hold)));
    const shakeY = go > 0 ? Math.sin((v.t ?? 0) * 83) * CRUMBLE.shake * go * k : 0;
    let a0 = (pl.x - v.centre) / s.r, a1 = (pl.x + pl.width - v.centre) / s.r;
    if (a1 < -lim || a0 > lim) continue;
    if (a0 < -lim) a0 = -lim;
    if (a1 > lim) a1 = lim;
    let n = 0;
    for (let c0 = a0; c0 < a1 - 1e-6; ) {
      // (left to right: past the front the climb grows along the slice, so it is judged a little ahead, as the rock's)
      const da = Math.min(a1 - c0, sliceWidth(c0 < 0 ? c0 : c0 + 0.05, R, TILT_SIN, k));
      const c1 = c0 + da, mid = (c0 + c1) / 2, start = c0;
      c0 = c1;
      if (Math.abs(mid) > Math.PI / 2 !== back) continue;
      const x0 = (v.axis + R * Math.sin(start)) * k, x1 = (v.axis + R * Math.sin(c1)) * k;
      const y = (pl.y - v.camY - rise(R, mid)) * k - 2 + shakeY;
      // (the slice's two top corners at the curve's own height: it is sheared to them, so every line on the ledge, its top, its moss band
      //  and its joints, runs on smooth round the spire instead of stepping slice to slice: the lead's send-back 12-19)
      const yA = (pl.y - v.camY - rise(R, start)) * k - 2 + shakeY, yB = (pl.y - v.camY - rise(R, c1)) * k - 2 + shakeY;
      const shade = Math.min(LEDGE_SHADES - 1, Math.floor(Math.abs(mid) / (Math.PI / 2 / LEDGE_SHADES) + (back ? 1 : 0) + (go > 0 ? 1 : 0)));
      let u = (((v.centre + start * s.r - pl.x) * TS) % texW + texW) % texW;
      const uw = Math.min(da * s.r * TS, texW);
      if (u + uw > texW) u = texW - uw;
      shearStamp(ctx, b.ledges[shade], u, uw, texH, x0, x1, yA, yB, h);
      void y;
      // (the edge's points: the slice's two top corners, the curve's own height at each)
      if (!back && n < RIM.max - 1) {
        if (n === 0) { rimX[n] = x0; rimY[n] = (pl.y - v.camY - rise(R, start)) * k - 2 + shakeY; n++; }
        rimX[n] = x1; rimY[n] = (pl.y - v.camY - rise(R, c1)) * k - 2 + shakeY; n++;
      }
    }
    // (front: a smooth line along the top and along the foot, over the slices' stepped edges)
    if (!back) {
      rimLine(ctx, n, RIM.w * 0.5, RIM.top, RIM.w);
      rimLine(ctx, n, h - RIM.w * 0.5, RIM.foot, RIM.w);
    }
  }
}

/**
 * Clip the next draws to the view outside the rock (CSS px, the caller's own transform): the rock is opaque, so the backdrop under it is
 * never drawn (PERFORMANCE-RULES §2.5; one clip of up to four rectangles a frame). The rock's face is taken in by its lift at the edges
 * (the tilt raises its foot there), so nothing is left undrawn round it. The caller restores.
 */
export function clipOutsideRock(ctx: CanvasRenderingContext2D, s: SpireSpec, axis: number, camY: number, vw: number, vh: number): void {
  const lift = s.r * TILT_SIN;
  const x0 = axis - s.r + 1, x1 = axis + s.r - 1, y0 = Math.max(0, s.top - camY + 1), y1 = Math.min(vh, s.foot - camY - lift - 1);
  ctx.beginPath();
  if (x1 <= x0 || y1 <= y0) ctx.rect(0, 0, vw, vh);
  else {
    ctx.rect(0, 0, x0, vh);
    ctx.rect(x1, 0, vw - x1, vh);
    if (y0 > 0) ctx.rect(x0, 0, x1 - x0, y0);
    if (y1 < vh) ctx.rect(x0, y1, x1 - x0, vh - y1);
  }
  ctx.clip();
}

/**
 * The spire, the frame's whole middle layer: its ledges' far lips, the rock in slices with its shading, then its ledges' fronts. Drawn in
 * device px (it sets its own transform and puts the caller's back). `ledges` are the stage's ledges (flat, every turn's copy).
 */
export function drawSpire(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, ledges: readonly SpireLedge[]): void {
  const b = bake(s, v.vh), k = v.k;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // (every picture here is drawn near its own size: the cheap smoothing, PERFORMANCE-RULES §2.8)
  ctx.imageSmoothingQuality = 'low';
  drawLedges(ctx, s, v, b, ledges, true);
  const lift = s.r * TILT_SIN;
  const yA = Math.max(v.camY, s.top), yB = Math.min(v.camY + v.vh + lift, s.foot);
  if (yB > yA) {
    const v0 = ((((yA - s.ringY) % s.ringH) + s.ringH) % s.ringH) * TS, vh = (yB - yA) * TS;
    const W = b.rock.width;
    const H = (yB - yA) * k, top = (yA - v.camY) * k;
    for (let a0 = -Math.PI / 2; a0 < Math.PI / 2 - 1e-6; ) {
      const a1 = Math.min(Math.PI / 2, a0 + sliceWidth(a0 < 0 ? a0 : a0 + 0.05, s.r, TILT_SIN, k)), mid = (a0 + a1) / 2;
      // (each slice sheared to the curve's height at its two sides: the courses and joints run on round, never stair-stepped; the lead's
      //  send-back 12-19. ENG-49A's first proof stamped them square for the cost: spireprof measures the shear against it)
      const u0 = stripU(s, v.centre + a0 * s.r) * TS, uw = (a1 - a0) * s.r * TS, yA = ry(s, v, top, a0), yB = ry(s, v, top, a1);
      if (u0 + uw <= W) shearStamp(ctx, b.rock, u0, uw, vh, rx(s, v, a0), rx(s, v, a1), yA, yB, H, v0);
      else {
        // (the strip's own seam: the slice is cut in two at it, each part to its share of the angle)
        const w1 = W - u0, am = a0 + ((a1 - a0) * w1) / uw, ym = ry(s, v, top, am);
        if (w1 > 0.01) shearStamp(ctx, b.rock, u0, w1, vh, rx(s, v, a0), rx(s, v, am), yA, ym, H, v0);
        if (uw - w1 > 0.01) shearStamp(ctx, b.rock, 0, uw - w1, vh, rx(s, v, am), rx(s, v, a1), ym, yB, H, v0);
      }
      void mid;
      a0 = a1;
    }
    const L = Math.round((v.axis - s.r) * k), Rr = Math.round((v.axis + s.r) * k);
    const S0 = Math.round((yA - v.camY - lift) * k), S1 = Math.round((yB - v.camY) * k);
    ctx.drawImage(b.shade, 0, 0, b.shade.width, 1, L, S0, Rr - L, S1 - S0);
  }
  drawLedges(ctx, s, v, b, ledges, false);
  if (s.herLedge) drawHerLedge(ctx, s, v, s.herLedge);
  ctx.restore();
}

/** her ledge's painting (160 x ... at 2x: 900 x 390, its walking line 202 px from its top), loaded once */
const HER = { url: new URL('../../assets/w4-49/her-ledge.webp', import.meta.url).href, w: 450, h: 195, walk: 101 } as const;
let herPic: HTMLImageElement | null = null, herStarted = false;
function herLedgePic(): HTMLImageElement | null {
  if (!herStarted && typeof Image !== 'undefined') {
    herStarted = true;
    const im = new Image();
    im.onload = () => { herPic = im; };
    im.src = HER.url;
  }
  return herPic;
}

/**
 * Her ledge round the spire: the painting stretched over its floor (x0..x1), its walking line on the floor, drawn in slices sheared to the
 * curve at the ledges' depth, the front half only (its far end turns away behind the rock). Device px, as drawSpire.
 */
function drawHerLedge(ctx: CanvasRenderingContext2D, s: SpireSpec, v: SpireView, hl: { x0: number; x1: number; y: number }): void {
  const im = herLedgePic();
  if (!im) return;
  const R = s.r + s.depth, k = v.k, top = hl.y - HER.walk;
  if (top + HER.h < v.camY || top > v.camY + v.vh) return;
  let a0 = (hl.x0 - v.centre) / s.r, a1 = (hl.x1 - v.centre) / s.r;
  if (a1 < -Math.PI / 2 || a0 > Math.PI / 2) return;
  a0 = Math.max(a0, -Math.PI / 2);
  a1 = Math.min(a1, Math.PI / 2);
  const span = hl.x1 - hl.x0, H = HER.h * k;
  for (let c0 = a0; c0 < a1 - 1e-6; ) {
    const da = Math.min(a1 - c0, sliceWidth(c0 < 0 ? c0 : c0 + 0.05, R, TILT_SIN, k)), c1 = c0 + da;
    const fx0 = v.centre + c0 * s.r, fx1 = v.centre + c1 * s.r;
    const u = ((fx0 - hl.x0) / span) * im.naturalWidth, uw = Math.max(0.5, ((fx1 - fx0) / span) * im.naturalWidth);
    const yA = (top - v.camY - rise(R, c0)) * k, yB = (top - v.camY - rise(R, c1)) * k;
    shearStamp(ctx, im, u, uw, im.naturalHeight, (v.axis + R * Math.sin(c0)) * k, (v.axis + R * Math.sin(c1)) * k, yA, yB, H);
    c0 = c1;
  }
}
