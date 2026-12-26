/**
 * THE VIEW A SOFT PICTURE OF THE WHOLE SCREEN IS PAINTED FOR (REL-51, 12-23). The edge vignette, World 5's wash over it and its sun and moon are all
 * laid out in shares of the view, so while the camera opens wider for a piece or comes back (upright on 5-4: two frames in three) what they show on the
 * SCREEN never changes; but they were painted again for each frame's view, and stretched over the screen again: up to 9 ms of a 38 ms frame. Now the
 * picture for the view he stood in is kept while the view moves, and made for the new one when it stands. Another SHAPE of view (the phone is turned)
 * counts at once.
 */
export interface StillView { vw: number; vh: number; seen: number }
export const newStillView = (): StillView => ({ vw: 0, vh: 0, seen: 0 });

/** the view to paint for this frame; ask once a frame, with the view as it is */
export function stillView(of: StillView, vw: number, vh: number): StillView {
  const turned = !(of.vw > 0) || Math.abs((of.vh / of.vw) * vw - vh) > 0.5;
  if (turned || of.seen === vw) {
    of.vw = vw;
    of.vh = vh;
  }
  of.seen = vw;
  return of;
}
