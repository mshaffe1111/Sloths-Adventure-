/**
 * In-game labels drawn in the world (the exit's "Touch the door!") stay inside the screen: a label centred over a thing near the
 * screen's edge slides in until it clears the edge by LABEL_MARGIN_CSS, so it is never cut, upright or sideways, on any phone size
 * (clipcheck's rule for menus, applied to the text in the world). 3-1's first look (TAIL-31-a 12-exit upright): 'door!' was cut at
 * the right edge. Reads the transform the label is drawn under, so it works wherever the caller has translated or zoomed to.
 */

/** css px every in-world label keeps from the screen's left and right edges (clear of a sideways phone's rounded corners) */
export const LABEL_MARGIN_CSS = 16;

/**
 * The score's plate and the +N under it, css px from the screen's right edge and its top (VineHud.tsx vh-score, measured at 844 x 390 and
 * 390 x 844 with five figures on it). A label at that height keeps clear of it as it does of the edge, so it steps aside and is back over
 * its thing as that moves in (ENG-SWIM: on a phone held sideways "Touch the door!" came on under the score, as the door came into view).
 */
export const SCORE_BOX = { w: 128, top: 62, bottom: 120 };

/** the local x to centre `text` at so the whole label shows; `x` is where it wants to be (the current font must already be set); `y`, its
 *  middle, unbobbed: given, it keeps clear of the score's plate too */
export function safeLabelX(ctx: CanvasRenderingContext2D, text: string, x: number, y?: number): number {
  const m = ctx.getTransform?.();
  const cw = ctx.canvas?.width;
  if (!m || !cw || !(m.a > 0)) return x;
  const cssW = (ctx.canvas as HTMLCanvasElement).clientWidth;
  const margin = LABEL_MARGIN_CSS * (cssW > 0 ? cw / cssW : 1);
  const half = (ctx.measureText(text).width / 2) * m.a;
  const at = m.a * x + m.e;
  if (2 * half >= cw - 2 * margin) return (cw / 2 - m.e) / m.a;
  const lo = margin + half;
  let hi = cw - margin - half;
  if (y !== undefined) {
    // (eased over 10 px of height, so a camera moving up or down never makes it jump)
    const css = cssW > 0 ? cw / cssW : 1, at = (m.d * y + m.f) / css, in_ = Math.min(at + 10 - SCORE_BOX.top, SCORE_BOX.bottom - (at - 10));
    hi = Math.max(lo, hi - Math.max(0, SCORE_BOX.w * css - margin) * Math.min(1, Math.max(0, in_ / 10)));
  }
  const want = Math.min(hi, Math.max(lo, at));
  return want === at ? x : (want - m.e) / m.a;
}

/**
 * Is at least half of the thing in this local box (its painted picture) on the screen? Words about a thing are drawn only then: safeLabelX keeps them whole
 * inside the screen's edge, so with the thing itself out of the picture they stood there alone ("Touch the door!" with no door in sight, 5-6 upright; the
 * lead, 12-22). Both ways at once: half its width and all its height, or the other way round, is half
 */
export function halfOnScreen(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): boolean {
  const m = ctx.getTransform?.(), cw = ctx.canvas?.width, ch = ctx.canvas?.height;
  if (!m || !cw || !ch || !(m.a > 0) || !(m.d > 0)) return true;
  const part = (a: number, b: number, size: number): number => Math.max(0, Math.min(b, size) - Math.max(a, 0)) / (b - a);
  return part(m.a * x0 + m.e, m.a * x1 + m.e, cw) * part(m.d * y0 + m.f, m.d * y1 + m.f, ch) >= 0.5;
}
