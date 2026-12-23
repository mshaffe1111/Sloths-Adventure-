/**
 * plainDraw: WHICH FILTER A PICTURE IS DRAWN WITH (ENG-LIGHT, 12-23). The game draws with the finest there is ('high'). It earns its price where a picture is SHRUNK: plain, thin things
 * (a reed's tip) come out jagged. Where one is drawn at about its own size, or enlarged, plain smoothing gives the same picture to the eye for a third of the price: World 6's
 * water, roots and roof of leaves were a tenth of 6-9's frame in that filter alone.
 */
/** plain from this many device px a picture px on */
export const PLAIN_FROM = 0.8;
let dev = 2;
/** the frame's scale now, device px a world px: noted once a layer (pieces/index.ts drawPieces) */
export function noteScale(ctx: CanvasRenderingContext2D): void {
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null, k = m ? Math.hypot(m.a, m.b) : 0;
  if (k > 0) dev = k;
}
/** the filter for a picture `src` px wide drawn `wide` world px wide */
export const filterFor = (src: number, wide: number): ImageSmoothingQuality => (wide * dev >= src * PLAIN_FROM ? 'low' : 'high');
