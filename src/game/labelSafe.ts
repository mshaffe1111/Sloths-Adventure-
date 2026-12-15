/**
 * In-game labels drawn in the world (the exit's "Touch the door!") stay inside the screen: a label centred over a thing near the
 * screen's edge slides in until it clears the edge by LABEL_MARGIN_CSS, so it is never cut, upright or sideways, on any phone size
 * (clipcheck's rule for menus, applied to the text in the world). 3-1's first look (TAIL-31-a 12-exit upright): 'door!' was cut at
 * the right edge. Reads the transform the label is drawn under, so it works wherever the caller has translated or zoomed to.
 */

import { HUD_BAND } from './cameraFollow.ts';

/** css px every in-world label keeps from the screen's left and right edges (clear of a sideways phone's rounded corners) */
export const LABEL_MARGIN_CSS = 16;

/** the local x to centre `text` at so the whole label shows; `x` is where it wants to be (the current font must already be set) */
export function safeLabelX(ctx: CanvasRenderingContext2D, text: string, x: number): number {
  const m = ctx.getTransform?.();
  const cw = ctx.canvas?.width;
  if (!m || !cw || !(m.a > 0)) return x;
  const cssW = (ctx.canvas as HTMLCanvasElement).clientWidth;
  const margin = LABEL_MARGIN_CSS * (cssW > 0 ? cw / cssW : 1);
  const half = (ctx.measureText(text).width / 2) * m.a;
  const at = m.a * x + m.e;
  if (2 * half >= cw - 2 * margin) return (cw / 2 - m.e) / m.a;
  const lo = margin + half;
  const hi = cw - margin - half;
  const want = Math.min(hi, Math.max(lo, at));
  return want === at ? x : (want - m.e) / m.a;
}

/**
 * The local y to draw a label `px` tall (its middle at `y`, textBaseline middle) so all of it is under the HUD band along the top (the
 * band the camera keeps his head under, cameraFollow.ts HUD_BAND: the hearts, the score, the goal sign). Sideways at a shrine the door's
 * "Touch the door!" came up into the band and the score badge covered it (ENG-CAM39 job 22, 3-7 after a pickup). Never moves it up.
 */
/** css px every in-world label keeps under the HUD band */
export const LABEL_BAND_GAP_CSS = 6;

export function safeLabelY(ctx: CanvasRenderingContext2D, y: number, px: number): number {
  const m = ctx.getTransform?.();
  const ch = ctx.canvas?.height;
  if (!m || !ch || !(m.d > 0)) return y;
  const cv = ctx.canvas as HTMLCanvasElement;
  const cssW = cv.clientWidth, cssH = cv.clientHeight;
  if (!(cssH > 0)) return y;
  const band = ((cssH > cssW ? HUD_BAND.port : HUD_BAND.land) + LABEL_BAND_GAP_CSS) * (ch / cssH);
  const top = m.d * y + m.f - (px / 2) * m.d;
  return top >= band ? y : (band + (px / 2) * m.d - m.f) / m.d;
}

/** is local x (the thing a label points at) on the screen at all? A label whose thing is off the screen is not drawn: slid in from the
 *  edge it floated pointing at nothing, under the score badge (3-8 upright, ENG-CAM39 job 22) */
export function anchorOnScreen(ctx: CanvasRenderingContext2D, x: number): boolean {
  const m = ctx.getTransform?.();
  const cw = ctx.canvas?.width;
  if (!m || !cw || !(m.a > 0)) return true;
  const at = m.a * x + m.e;
  return at >= 0 && at <= cw;
}
