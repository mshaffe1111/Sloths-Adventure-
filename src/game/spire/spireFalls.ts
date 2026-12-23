/**
 * THE FALLS BEHIND A TURNING SPIRE, on its far face (spire.ts farness): World 4's own falls (w4FallsArt.ts), as tall as the view, on both sides
 * of the tower. One fall's ragged side is one picture that comes again every body, so down a tall fall the same white splash was stamped five
 * times over (the lead, 12-22). Here the water is one wide soft curtain and, at each side, streams of their own width, speed and place over its
 * edge, no two alike, none with a stamped side; and it does not stop: its foot goes into the far bank of cloud (spireFoot.ts drawFarCloud),
 * spray standing over it and drifting.
 */
import { drawFallBodies, drawFallsBit } from '../w4FallsArt.ts';

export const SPIRE_FALLS = {
  /** how far each side's curtain goes in behind the rock's edge (world px): past its own soft side */
  behind: 60,
  /** the streams over the curtain's side: how far out from the rock's edge (world px), how wide, how strong; left, then right */
  streams: [[[62, 74, 0.8], [118, 46, 0.55]], [[48, 58, 0.7], [104, 84, 0.65]]],
  /** the spray over its foot: how far out, how wide, how high over the cloud's line (world px), how strong; left, then right */
  spray: [[[40, 190, 34, 0.6], [128, 150, 8, 0.42]], [[60, 220, 26, 0.55], [150, 130, 14, 0.4]]],
} as const;

/** the falling water, both sides of the rock (its edges at axis -+ r), as strong as the far face is at the front */
export function drawSpireFalls(ctx: CanvasRenderingContext2D, axis: number, r: number, out: number, vh: number, t: number, far: number): void {
  // (a curtain each side, in behind the rock's edge; none of it behind the rock, where nobody sees it)
  for (const x of [axis - r - out, axis + r - SPIRE_FALLS.behind]) drawFallBodies(ctx, { x, width: out + SPIRE_FALLS.behind, top: 0, bottom: vh }, 1, t, far, true);
  for (const side of [0, 1] as const) for (const [at, w, a] of SPIRE_FALLS.streams[side]) {
    const cx = side ? axis + r + at : axis - r - at;
    drawFallBodies(ctx, { x: cx - w / 2, width: w, top: 0, bottom: vh }, 1, t, far * a, true);
  }
}
/** its spray, over the far bank of cloud whose line is at `foot` in the view */
export function drawSpireSpray(ctx: CanvasRenderingContext2D, axis: number, r: number, foot: number, t: number, far: number): void {
  for (const side of [0, 1] as const) SPIRE_FALLS.spray[side].forEach(([at, w, up, a], i) => {
    const cx = (side ? axis + r + at : axis - r - at) + 10 * Math.sin(t * (0.5 + 0.17 * i) + side * 2 + i);
    drawFallsBit(ctx, (i + side) % 2 ? 'mist2' : 'mist1', cx, foot - up + 20, w, { alpha: far * a * (0.85 + 0.15 * Math.sin(t * 0.8 + i * 2 + side)), flip: i === 1 });
  });
}
