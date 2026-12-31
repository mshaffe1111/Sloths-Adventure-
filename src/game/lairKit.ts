/**
 * Shared bits for the lair painters: a tiny repeatable random, and soft light blobs. Glow is stamped from small pre-drawn radial sprites
 * with drawImage, never shadowBlur, so a lair costs next to nothing on a phone. A gradient is made once and kept (PERFORMANCE-RULES
 * §2.3), and laid where it is wanted by the transform: the camera's zoom and a moving ledge make none.
 */
import { fillAlong, keptGradient } from './artKit.ts';
import { canvasLost } from './canvasLost.ts';
import { onSceneSeedChange } from './sceneSeed.ts';

/** a tiny repeatable random so set pieces do not jitter from frame to frame */
export function rand(i: number): number {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const sprites = new Map<string, HTMLCanvasElement>();

function blob(rgb: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  let c = sprites.get(rgb);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    if (!g) return null;
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, `rgba(${rgb},1)`);
    rg.addColorStop(0.45, `rgba(${rgb},0.5)`);
    rg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    sprites.set(rgb, c);
  }
  return c;
}

/** a soft blob of `rgb` ("r,g,b") stretched to w x h, centred on x, y, at `alpha` */
export function stamp(ctx: CanvasRenderingContext2D, rgb: string, x: number, y: number, w: number, h: number, alpha: number) {
  if (alpha <= 0.01) return;
  const s = blob(rgb);
  if (!s) return;
  const old = ctx.globalAlpha;
  ctx.globalAlpha = old * Math.min(1, alpha);
  ctx.drawImage(s, x - w / 2, y - h / 2, w, h);
  ctx.globalAlpha = old;
}

/** a gradient on the unit line (0,0) to (0,1), to be laid by fillAlong or filled under a scale */
export function unitLine(ctx: CanvasRenderingContext2D, stops: readonly (readonly [number, string])[]): CanvasGradient {
  const g = ctx.createLinearGradient(0, 0, 0, 1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

/** how near a lair's turn is to its end (or its start) for it to be painted as that look alone: under half a step of any colour */
const TURN_EPS = 0.0019;

/**
 * The calm look, made with its rage beside it: both while the level's title still covers the lair. (Made as they were first wanted, 10-10's round three asked for 17 to 24 of them in the one frame its light turned: 12-31.)
 */
function calm(owner: object, key: number, make: (rage: 0 | 1) => CanvasGradient): CanvasGradient {
  keptGradient(owner, key * 2 + 1, () => make(1));
  return make(0);
}

/**
 * Fill with a lair's gradient while the lair turns from its calm look (k = 0) to its rage (k = 1). Both looks are made once and kept
 * (`make(0)`, `make(1)`, under `key` of `owner`), and part way the rage is laid over the calm at `k`: the colours that blending each
 * stop by `k` gave, with no gradient made on any frame of the turn. This one fills a box with gradients made where the box stands.
 */
export function fillTurnRect(ctx: CanvasRenderingContext2D, owner: object, key: number, k: number, make: (rage: 0 | 1) => CanvasGradient, x: number, y: number, w: number, h: number) {
  const part = k > TURN_EPS && k < 1 - TURN_EPS;
  if (part || k <= TURN_EPS) {
    ctx.fillStyle = keptGradient(owner, key * 2, () => calm(owner, key, make));
    ctx.fillRect(x, y, w, h);
    if (!part) return;
  }
  const was = ctx.globalAlpha;
  if (part) ctx.globalAlpha = was * k;
  ctx.fillStyle = keptGradient(owner, key * 2 + 1, () => make(1));
  ctx.fillRect(x, y, w, h);
  if (part) ctx.globalAlpha = was;
}
/** fillTurnRect for a box whose gradients (unitLine) run straight down from y0 to y1, wherever the box is and however far they run */
export function fillTurnBox(ctx: CanvasRenderingContext2D, owner: object, key: number, k: number, make: (rage: 0 | 1) => CanvasGradient, x: number, y: number, w: number, h: number, y0: number, y1: number) {
  const run = y1 - y0;
  if (!(run > 0)) return;
  ctx.transform(1, 0, 0, run, 0, y0);
  fillTurnRect(ctx, owner, key, k, make, x, (y - y0) / run, w, h / run);
  ctx.transform(1, 0, 0, 1 / run, 0, -y0 / run);
}
/** the steps a view-wide gradient turns in: each its own kept gradient, within 2 of 255 of the colour the turn has reached */
const TURN_STEPS = 16;
/**
 * fillTurnBox for a gradient as wide as the view (a sky, a lake, the dark under a floor): laying a second look over the first would paint
 * the whole screen twice for as long as the turn lasts, so it turns in TURN_STEPS kept looks (`make` is given the share) and is painted once.
 */
export function fillTurnView(ctx: CanvasRenderingContext2D, owner: object, key: number, k: number, make: (rage: number) => CanvasGradient, x: number, y: number, w: number, h: number, y0: number, y1: number) {
  const run = y1 - y0;
  if (!(run > 0)) return;
  const step = Math.round(Math.max(0, Math.min(1, k)) * TURN_STEPS);
  ctx.transform(1, 0, 0, run, 0, y0);
  ctx.fillStyle = keptGradient(owner, key * 64 + step, () => make(step / TURN_STEPS));
  ctx.fillRect(x, (y - y0) / run, w, h / run);
  ctx.transform(1, 0, 0, 1 / run, 0, -y0 / run);
}
/** fillTurnView for the current path (a wide band of a floor), its gradients laid from y0 to y1 */
export function fillTurnBand(ctx: CanvasRenderingContext2D, owner: object, key: number, k: number, make: (rage: number) => CanvasGradient, y0: number, y1: number) {
  const step = Math.round(Math.max(0, Math.min(1, k)) * TURN_STEPS);
  fillAlong(ctx, keptGradient(owner, key * 64 + step, () => make(step / TURN_STEPS)), 0, y0, 0, y1);
}
/** fillTurnRect for the current path: its gradients (unitLine) are laid from (x0, y0) to (x1, y1) */
export function fillTurn(ctx: CanvasRenderingContext2D, owner: object, key: number, k: number, make: (rage: 0 | 1) => CanvasGradient, x0: number, y0: number, x1: number, y1: number) {
  const part = k > TURN_EPS && k < 1 - TURN_EPS;
  if (part || k <= TURN_EPS) {
    fillAlong(ctx, keptGradient(owner, key * 2, () => calm(owner, key, make)), x0, y0, x1, y1);
    if (!part) return;
  }
  const was = ctx.globalAlpha;
  if (part) ctx.globalAlpha = was * k;
  fillAlong(ctx, keptGradient(owner, key * 2 + 1, () => make(1)), x0, y0, x1, y1);
  if (part) ctx.globalAlpha = was;
}

/** a glow's breathing alpha, in the steps its kept gradients are made for (128 to the whole: under a step of any colour) */
export const breath = (a: number) => Math.round(Math.max(0, Math.min(1, a)) * 128);

const VIGNETTE = {};
/**
 * The dark ring at the edges of the view: clear inside `r0` (as `inner`), `edge` (each "r,g,b") at `r1`, at `alpha`; its middle is `cy`
 * of the way down. The radii are in heights of the view, so one ring kept for this shape of view serves every zoom.
 */
export function vignette(ctx: CanvasRenderingContext2D, vw: number, vh: number, cy: number, r0: number, r1: number, edge: string, alpha: number, inner = '0,0,0') {
  let hue = 0;
  for (let i = 0; i < edge.length; i++) hue = (hue * 31 + edge.charCodeAt(i)) % 65521;
  const g = keptGradient(VIGNETTE, (Math.round(r0 * 1000) * 8192 + Math.round(r1 * 1000)) * 65536 + hue, () => {
    const ring = ctx.createRadialGradient(0, 0, r0, 0, 0, r1);
    ring.addColorStop(0, `rgba(${inner},0)`);
    ring.addColorStop(1, `rgba(${edge},1)`);
    return ring;
  });
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(vw / 2, vh * cy);
  ctx.scale(vh, vh);
  ctx.fillStyle = g;
  ctx.fillRect(-vw / vh / 2, -cy, vw / vh, 1);
  ctx.restore();
}

const paintGlows = new Map<string, GlowPic & { w: number; h: number; ox: number; oy: number }>();
/**
 * The glow shadowBlur puts round whatever `paint` draws (opaque), stamped from a picture made once for `key`: call it, then draw the thing
 * itself over it. `box` holds what is painted (its own units, the caller's place for them); `max` pictures are kept, the oldest let go
 * first. The picture is made at half the screen's px, which a blur does not show.
 */
export function glowOf(ctx: CanvasRenderingContext2D, key: string, box: { x: number; y: number; w: number; h: number }, color: string, blur: number, paint: (g: CanvasRenderingContext2D) => void, max = 40) {
  const m = typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const sc = m ? Math.hypot(m.a, m.b) : 0;
  if (!(sc > 0)) return;
  const step = Math.round(Math.log2(sc) * 4);
  const full = `${key}|${color}|${blur}|${step}`;
  let b = paintGlows.get(full);
  if (!b || canvasLost(b.cv, 'lair glow')) {
    const k = 2 ** (step / 4) * 0.5;
    const pad = Math.ceil(blur * 0.9) + 2;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(box.w * k) + pad * 2;
    cv.height = Math.ceil(box.h * k) + pad * 2;
    const g = cv.getContext('2d');
    if (!g) return;
    // (the thing itself is painted off the canvas: only its shadow lands on it)
    g.shadowColor = color;
    g.shadowBlur = blur * 0.5;
    g.shadowOffsetX = cv.width * 2;
    g.setTransform(k, 0, 0, k, pad - box.x * k - cv.width * 2, pad - box.y * k);
    paint(g);
    while (paintGlows.size >= max) {
      const old = paintGlows.keys().next().value as string;
      const o = paintGlows.get(old);
      if (o) o.cv.width = o.cv.height = 0;
      paintGlows.delete(old);
    }
    paintGlows.set(full, (b = { cv, k, pad, w: cv.width / k, h: cv.height / k, ox: box.x - pad / k, oy: box.y - pad / k }));
  }
  const smooth = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(b.cv, b.ox, b.oy, b.w, b.h);
  ctx.imageSmoothingQuality = smooth;
}

/** a picture of a shadowBlur glow, made once off the screen, and the scale (device px a unit) it was made at */
export interface GlowPic {
  cv: HTMLCanvasElement;
  k: number;
  pad: number;
}
const lineGlows = new Map<string, GlowPic>();
// (a stage is starting: the last one's glow pictures give their memory back, up to 24 MB of a painted boss's frames)
onSceneSeedChange(() => {
  for (const m of [lineGlows, paintGlows] as Array<Map<string, GlowPic>>) {
    for (const g of m.values()) g.cv.width = g.cv.height = 0;
    m.clear();
  }
});
/**
 * The glow a level line has under shadowBlur, stamped from a picture made once: its two ends and a sliver of its middle, stretched. A
 * shadow's blur is in device px whatever the zoom, so the picture is laid at the screen's own scale and the glow keeps its size.
 */
export function glowLine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, lineW: number, color: string, blur: number) {
  const m = typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const sc = m ? Math.hypot(m.a, m.b) : 0;
  if (!(sc > 0)) return;
  // (made again only when the line itself is a different number of px thick)
  const step = Math.round(Math.log2(sc) * 4);
  const key = `${color}|${blur}|${lineW}|${step}`;
  let b = lineGlows.get(key);
  if (!b || canvasLost(b.cv, 'lair line glow')) {
    const k = 2 ** (step / 4);
    const pad = Math.ceil(blur * 1.8) + 2;
    const cv = document.createElement('canvas');
    cv.width = pad * 4 + 2;
    cv.height = pad * 2 + 2;
    const g = cv.getContext('2d');
    if (!g) return;
    // (the line itself is drawn off the canvas: only its shadow lands on it)
    g.shadowColor = color;
    g.shadowBlur = blur;
    g.shadowOffsetX = cv.width * 2;
    g.strokeStyle = '#000';
    g.lineWidth = lineW * k;
    g.beginPath();
    g.moveTo(pad - cv.width * 2, cv.height / 2);
    g.lineTo(pad * 3 + 2 - cv.width * 2, cv.height / 2);
    g.stroke();
    if (lineGlows.size > 12) lineGlows.clear();
    lineGlows.set(key, (b = { cv, k, pad }));
  }
  // (a blur has nothing for the costly smoothing to keep: PERFORMANCE-RULES §2.8)
  const smooth = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  const p = b.pad / sc;
  const h = b.cv.height / sc;
  const end = b.pad * 2;
  ctx.drawImage(b.cv, 0, 0, end, b.cv.height, x0 - p, y - h / 2, p * 2, h);
  ctx.drawImage(b.cv, end, 0, 2, b.cv.height, x0 + p, y - h / 2, x1 - x0 - p * 2, h);
  ctx.drawImage(b.cv, end + 2, 0, end, b.cv.height, x1 - p, y - h / 2, p * 2, h);
  ctx.imageSmoothingQuality = smooth;
}
