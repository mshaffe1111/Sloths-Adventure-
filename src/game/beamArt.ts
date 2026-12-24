/** beamArt — the look of a plain beam that stops his head (beam.ts, ENG-W6LIGHTS; painted by DIRECT-52, 12-24): THE WORLD'S OWN CARVED LEDGE (protoArt.ts drawLedgeStone), laid stone by stone, end to end, as old
 *  lintels lie, so a long one is never one picture pulled wide. As deep as a wall it is the same stones stood on end, one over the other. One picture a stone; nothing is drawn by code, nothing before the art is in */
import { drawLedgeStone, ledgeShape } from './protoArt.ts';
import { thickOf, type BeamRow } from './beam.ts';
/** deeper than this it is a wall; `under`: how far its painted foot hangs under where his head stops (px); `solid`: how much of the picture's height lies under its top; `long`: a stone's length against the painted one's */
export const BEAM_LOOK = { lintel: 60, under: 10, solid: 0.7, long: 1.1, post: 0.8 } as const;
/** how many stones lie in `w` px of a beam whose stones are about `one` long: the nearest whole number, one at the least */
export const stonesIn = (w: number, one: number): number => Math.max(1, Math.round(w / one));
export function drawBeam(ctx: CanvasRenderingContext2D, r: BeamRow) {
  const T = thickOf(r), w = r.x1 - r.x0, L = BEAM_LOOK;
  if (T > L.lintel) {
    // (a wall: on end, turned a quarter to the left, its carved face to him and its moss to the side)
    const h = w / L.solid, n = stonesIn(T, h * ledgeShape() * L.post), one = T / n;
    ctx.save();
    ctx.translate(r.x0, r.y + T);
    ctx.rotate(-Math.PI / 2);
    for (let i = 0; i < n; i++) drawLedgeStone(ctx, i * one, (i + 1) * one, -2, h);
    ctx.restore();
    return;
  }
  const h = (T + L.under) / L.solid, n = stonesIn(w, h * ledgeShape() * L.long), one = w / n;
  for (let i = 0; i < n; i++) drawLedgeStone(ctx, r.x0 + i * one, r.x0 + (i + 1) * one, r.y, h);
}
