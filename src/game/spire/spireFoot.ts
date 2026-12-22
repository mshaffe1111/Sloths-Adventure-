/**
 * THE FOOT OF A TURNING SPIRE (ENG-SPIREFOOT; World 4's mix 4-9: "THE FOOT, out of the mist"): the rock never ends in the picture. It runs
 * on down past the spec's foot into a bank of World 4's own painted cloud (gorgeArt.ts 'mist', w4-41/mist-band.webp, the white 4-1's gorge
 * stands in) and is out of sight before it stops: one row of cloud behind the rock, over the backdrop and the far face's falls, then rows in
 * front of it, each lower and nearer, down to the view's foot. The white is solid from solidY down, so nothing behind it is drawn there
 * (the backdrop's clip, spireArt.ts clipOutsideRock) and the rock stops there.
 *
 * Every spire gets it; a stage says nothing of it. With the view above the bank not one call is made. Drawn with drawImage and one flat
 * fill: no gradient, blur, filter or readback in a frame, and no allocation (PERFORMANCE-RULES §2). Until the picture is in, the rock
 * simply runs on down out of the view (rockFoot).
 */
import { GORGE_ART, gorgeMistFoot, gorgePic, warmGorgeArt } from '../gorgeArt.ts';
import type { SpireSpec } from './spire.ts';

/** a row of cloud: its picture's top this far under the spec's foot (world px), how fast it goes by for a px of the view's (1: with the
 *  rock's front), its slow drift (world px/s), and where along the picture it starts (world px) */
interface CloudRow { top: number; pass: number; drift: number; at: number }
/** the bank: the picture's scale on the gorge's own size (0.6: about a device px a picture px on a 2x phone); the row behind the rock; the
 *  first row in front, and how each next one differs from the one over it */
export const FOOT_MIST = {
  scale: 0.6,
  back: { top: -78, pass: 0.55, drift: 3, at: 250 } as CloudRow,
  front: { top: -26, pass: 1, drift: 5, at: 0 } as CloudRow,
  next: { top: 96, pass: 0.12, drift: 2, at: 263 } as CloudRow,
} as const;
const W = GORGE_ART.mist.w * FOOT_MIST.scale, H = GORGE_ART.mist.h * FOOT_MIST.scale;

/** start loading the bank's picture (once) */
export function warmSpireFoot(): void {
  warmGorgeArt(['mist']);
}

/** the y from which the bank is solid white (world px): the first front row's dense foot; Infinity until its picture is in */
export function solidY(s: SpireSpec): number {
  const f = gorgeMistFoot();
  return f && gorgePic('mist') ? s.foot + FOOT_MIST.front.top + f.y * FOOT_MIST.scale : Infinity;
}

/** how far down the rock is drawn (y): to where the bank is solid, so its end is never seen */
export const rockFoot = (s: SpireSpec): number => solidY(s);

/** one row of cloud across the view (CSS px; the caller's own transform) */
function drawRow(ctx: CanvasRenderingContext2D, im: HTMLImageElement, top: number, r: CloudRow, n: number, camX: number, vw: number, t: number): void {
  const pass = r.pass + n * FOOT_MIST.next.pass, x = r.at + n * FOOT_MIST.next.at + camX * pass + t * (r.drift + n * FOOT_MIST.next.drift);
  for (let at = -(((x % W) + W) % W); at < vw; at += W) ctx.drawImage(im, at, top, W, H);
}

/** the row behind the rock, over the backdrop (the caller has the rock clipped out: what it covers is never drawn). CSS px */
export function drawFootBehind(ctx: CanvasRenderingContext2D, s: SpireSpec, camX: number, camY: number, vw: number, vh: number, t: number): void {
  const im = gorgePic('mist'), top = s.foot + FOOT_MIST.back.top - camY;
  if (im && top < vh && top + H > 0) drawRow(ctx, im, top, FOOT_MIST.back, 0, camX, vw, t);
}

/** the bank in front of the rock: the solid white from solidY down, then the rows, top to foot. CSS px */
export function drawFootFront(ctx: CanvasRenderingContext2D, s: SpireSpec, camX: number, camY: number, vw: number, vh: number, t: number): void {
  const im = gorgePic('mist'), foot = gorgeMistFoot();
  let top = s.foot + FOOT_MIST.front.top - camY;
  if (!im || !foot || top >= vh) return;
  const y = solidY(s) - camY;
  if (y < vh) { ctx.fillStyle = foot.colour; ctx.fillRect(0, Math.max(0, y), vw, vh - Math.max(0, y)); }
  for (let n = 0; top < vh; n++, top += FOOT_MIST.next.top) if (top + H > 0) drawRow(ctx, im, top, FOOT_MIST.front, n, camX, vw, t);
}
