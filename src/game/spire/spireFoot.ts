/**
 * THE FOOT OF A TURNING SPIRE (ENG-SPIREFOOT; World 4's mix 4-9: "THE FOOT, out of the mist"): the rock never ends in the picture. It runs
 * on down past the spec's foot into a bank of World 4's own painted cloud (gorgeArt.ts 'mist', w4-41/mist-band.webp, the white 4-1's gorge
 * stands in) and is out of sight before it stops, at both its corners, whichever way the spire is turned.
 *
 * The bank is ONE picture, baked once: rows of the painted cloud, each lower and nearer (FOOT_MIST.rows), every row the painting and its
 * mirror a part of its width on, so the puffs of one stand where the other is thin mist (alone, the painting's thin stretch left the wall's
 * corner showing through it: the lead, 12-21), each row at its own place along, so no two show the same puff under each other; settling to
 * dusk toward its foot, so he stays the brightest thing by him. A frame stamps the part of it in view, once or twice across, and nothing with
 * the view above it: no blend over the view, gradient, blur or readback in a frame (PERFORMANCE-RULES §2). It is solid from solidY down, so
 * the rock stops there and the backdrop under it is not drawn (spireArt.ts clipOutsideRock).
 *
 * Every spire gets it; a stage says nothing of it. Until the painting is in, the rock simply runs on down out of the view.
 */
import { GORGE_ART, gorgeMistFoot, gorgePic, warmGorgeArt } from '../gorgeArt.ts';
import { canvas, drop, pic, type Pic } from './bake.ts';
import type { SpireSpec } from './spire.ts';

/** a row of cloud: its top this far under the bank's (world px), where along the bank's width the painting and its mirror start (shares of
 *  it), how tall it is on the painting's own, and how much lower the mirror sits (world px: level with it, the two made one cloud the same on
 *  both sides, a wisp each way like a moustache) */
export interface CloudRow { top: number; at: number; mirror: number; tall: number; low: number }
export const FOOT_MIST = {
  /** the bank's top this far under the spec's foot, and how much of it is baked (world px): under that, its last colour goes on */
  top: -26, h: 440,
  /** the painting's scale on the gorge's own size, and the bake's px a world px: a px of the bake is a px of the painting */
  scale: 0.6, px: 2,
  rows: [
    { top: 0, at: 0, mirror: 0.625, tall: 1, low: 16 },
    { top: 78, at: 0.62, mirror: 0.2, tall: 1.06, low: -14 },
    { top: 166, at: 0.29, mirror: 0.8, tall: 1.14, low: 18 },
    { top: 256, at: 0.81, mirror: 0.36, tall: 1.2, low: -16 },
    { top: 350, at: 0.12, mirror: 0.98, tall: 1.28, low: 16 },
  ] as readonly CloudRow[],
  /** the bank goes over to this from `from` (world px under its top) to its foot, there this strong */
  dusk: { rgb: '58, 70, 100', from: 70, alpha: 0.78 },
  /** the far bank (drawFarCloud): its size on this one's, its colour over it (how much at its top and its foot), how far over the backdrop's foot it is solid (world px), and how
   *  much of the turn it goes by with (the near painted strip's, scenery.ts) */
  far: { size: 0.62, rgb: '92, 88, 118', alpha: [0.38, 0.62], over: 26, turn: 0.42, /** on down a tall view the bank is laid again this far under itself (world
   *  px), its puffs over the last one's foot */ again: 210 },
  /** how fast the cloud drifts by itself (world px/s) */
  drift: 5,
} as const;
const W = GORGE_ART.mist.w * FOOT_MIST.scale, H = GORGE_ART.mist.h * FOOT_MIST.scale;

interface Bank { pic: Pic; /** solid from this far under its top (world px) */ solid: number; /** its last row's colour */ foot: string; /** the far one, smaller and in the evening's haze */ far: Pic; /** and it lets nothing at all through from here down (a share of its height) */ farSolid: number }
let bank: Bank | null = null;

/** start loading the bank's picture (once) */
export function warmSpireFoot(): void {
  warmGorgeArt(['mist']);
}

/** how far under its top the bank is solid in every column, from its pixels (rows of RGBA, `w` across): the row under the last one with a px
 *  that lets anything through */
export function solidRow(px: Uint8ClampedArray, w: number, rows: number, least = 250): number {
  for (let y = rows - 1; y >= 0; y--) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] < least) return y + 1;
  return 0;
}

/** the bank, baked once its painting is in (null until then) */
function theBank(): Bank | null {
  if (bank) return bank;
  const im = gorgePic('mist'), dense = gorgeMistFoot();
  if (!im || !dense) return null;
  const F = FOOT_MIST, k = F.px, w = Math.round(W * k), h = Math.round(F.h * k), cv = canvas(w, h);
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  for (const r of F.rows) {
    const y = r.top * k, tall = H * r.tall * k;
    // (under a row's own soft foot, its dense white goes on to the next row's)
    g.fillStyle = dense.colour;
    g.fillRect(0, Math.round(y + (dense.y * F.scale * r.tall + Math.min(0, r.low)) * k), w, h);
    // (the one that sits lower over the other, so neither's level foot lies across the other's puffs)
    for (const mirror of r.low < 0 ? [true, false] : [false, true]) {
      g.save();
      if (mirror) g.scale(-1, 1);
      for (const at of mirror ? [r.mirror, r.mirror - 1] : [r.at, r.at - 1]) {
        const x = Math.round(at * w);
        g.drawImage(im, mirror ? -x - w : x, y + (mirror ? r.low * k : 0), w, tall);
      }
      g.restore();
    }
  }
  // (the far bank, taken before the dusk goes over this one: its own haze is thinner toward its foot, so its puffs carry on down the view)
  const A = F.far, far = canvas(w * A.size, h * A.size), f = far.getContext('2d', { willReadFrequently: true })!, haze = f.createLinearGradient(0, 0, 0, far.height);
  f.imageSmoothingQuality = 'high';
  f.drawImage(cv, 0, 0, far.width, far.height);
  haze.addColorStop(0, `rgba(${A.rgb}, ${A.alpha[0]})`);
  haze.addColorStop(1, `rgba(${A.rgb}, ${A.alpha[1]})`);
  f.globalCompositeOperation = 'source-atop';
  f.fillStyle = haze;
  f.fillRect(0, 0, far.width, far.height);
  // (its first row from which no px of it lets anything through, not one part in 255, a share of its height)
  const farSolid = solidRow(f.getImageData(0, 0, far.width, far.height).data, far.width, far.height, 255) / far.height;
  const D = F.dusk, dusk = g.createLinearGradient(0, D.from * k, 0, h);
  dusk.addColorStop(0, `rgba(${D.rgb}, 0)`);
  dusk.addColorStop(1, `rgba(${D.rgb}, ${D.alpha})`);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = dusk;
  g.fillRect(0, 0, w, h);
  const read = Math.round((H + Math.max(0, F.rows[0].low)) * k), px = g.getImageData(0, 0, w, read).data, last = g.getImageData(0, h - 1, w, 1).data;
  let R = 0, G = 0, B = 0;
  for (let i = 0; i < last.length; i += 4) { R += last[i]; G += last[i + 1]; B += last[i + 2]; }
  const solid = solidRow(px, w, read) / k;
  const rgb = (c: number[]) => `rgb(${c.map(Math.round).join(', ')})`, near = [R / w, G / w, B / w];
  bank = { pic: pic(cv), solid, foot: rgb(near), far: pic(far), farSolid };
  return bank;
}

/** let the bank go (the stage is left) */
export function spireFootRelease(): void {
  if (bank) { drop(bank.pic); drop(bank.far); }
  bank = null;
}

/** the y from which the bank is solid across its whole width (world px): the rock is drawn down to here. Infinity until its picture is in */
export function solidY(s: SpireSpec): number {
  const b = theBank();
  return b ? s.foot + FOOT_MIST.top + b.solid : Infinity;
}

/** the bank in front of the rock, the part of it in view (CSS px, the caller's own transform at `k` device px a world px): it goes by with
 *  the rock's front as the spire turns, and drifts */
export function drawSpireFoot(ctx: CanvasRenderingContext2D, s: SpireSpec, camX: number, camY: number, vw: number, vh: number, t: number, k: number): void {
  const F = FOOT_MIST, top = s.foot + F.top - camY;
  if (top >= vh) return;
  const b = theBank();
  if (!b) return;
  const y0 = Math.max(0, top), y1 = Math.min(vh, top + F.h);
  if (y1 > y0) {
    // (its sides on whole device px, so where two copies meet no seam shows)
    const off = Math.round((((((camX + t * F.drift) % W) + W) % W)) * k) / k, sy = (y0 - top) * F.px, sh = Math.min(b.pic.height - sy, (y1 - y0) * F.px);
    for (let x = -off; x < vw; x += W) {
      const x0 = Math.max(0, x), x1 = Math.min(vw, x + W);
      if (x1 > x0) ctx.drawImage(b.pic, ((x0 - x) * b.pic.width) / W, sy, ((x1 - x0) * b.pic.width) / W, sh, x0, y0, x1 - x0, y1 - y0);
    }
  }
  if (y1 < vh) { ctx.fillStyle = b.foot; ctx.fillRect(0, Math.max(0, y1), vw, vh - Math.max(0, y1)); }
}

/** the stretches of the view, top to bottom (CSS px), where anything behind the far bank below can show: over its first copy's solid rows, and
 *  the thin strip between one copy's foot and where the next is solid. What is painted outside them, nobody sees: they are read from the bank's own
 *  px (none lets anything through), FAR_CLEAR px kept each side for the drawing's own rounding. The whole view until its picture is in */
export function farCloudShows(foot: number, vh: number): Array<readonly [number, number]> {
  const b = theBank(), A = FOOT_MIST.far, h = FOOT_MIST.h * A.size;
  if (!b) return [[0, vh]];
  const out: Array<readonly [number, number]> = [];
  let from = 0;
  for (let n = 0; n < FAR_COPIES && from < vh; n++) {
    const top = foot - A.over - b.solid * A.size + n * A.again;
    if (top >= vh) break;
    const solid = Math.ceil(top + b.farSolid * h) + FAR_CLEAR;
    if (solid > from) out.push([from, Math.min(vh, solid)]);
    from = top + h >= vh ? vh : Math.floor(top + h) - FAR_CLEAR;
  }
  if (from < vh) out.push([from, vh]);
  return out;
}
/** the most copies of the far bank down one view */
const FAR_COPIES = 6, FAR_CLEAR = 3;

/**
 * The far bank of cloud, behind the tower, over the foot of the painted backdrop (ENG-SPIREFOOT 2; the lead, 12-22): the painted strips end a
 * little above the view's foot, where a flat stage has its ground, and round a spire they stopped in a dead straight line with flat dark under
 * it. The spire stands in a sea of cloud, so from there down the backdrop does too. `foot`: the strips' foot in the view (scenery.ts
 * stripsFoot); `rock`: the stretch of the view the tower stands in front of (nothing is drawn there), or null. CSS px, the caller's own
 * transform; drawn inside its clip.
 */
export function drawFarCloud(ctx: CanvasRenderingContext2D, camX: number, vw: number, vh: number, t: number, k: number, foot: number, rock: readonly [number, number] | null = null): void {
  const b = theBank(), A = FOOT_MIST.far, w = W * A.size, h = FOOT_MIST.h * A.size;
  if (!b) return;
  // (near its own size and soft: the cheap smoothing, PERFORMANCE-RULES §2.8)
  const was = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  const top0 = Math.round((foot - A.over - b.solid * A.size) * k) / k, u = b.far.width / w;
  for (let n = 0; n < FAR_COPIES; n++) {
    // (each lower bank its own place along, so no puff stands under itself)
    const top = top0 + n * A.again, tall = Math.min(h, vh - top), off = Math.round((((camX * A.turn + t * FOOT_MIST.drift * 0.5 + n * 0.37 * w) % w) + w) % w * k) / k;
    if (tall <= 0) break;
    for (let x = -off; x < vw; x += w) {
      for (let side = 0; side < (rock ? 2 : 1); side++) {
        const x0 = Math.max(rock && side ? rock[1] : 0, x), x1 = Math.min(rock && !side ? rock[0] : vw, x + w);
        if (x1 > x0) ctx.drawImage(b.far, (x0 - x) * u, 0, (x1 - x0) * u, (tall / h) * b.far.height, x0, top, x1 - x0, tall);
      }
    }
    if (top + h >= vh) break;
  }
  ctx.imageSmoothingQuality = was;
}
