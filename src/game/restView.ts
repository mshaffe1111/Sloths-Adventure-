/**
 * THE VIEW AT REST (ENG-LIGHT, 12-23). A view that stands off from him (6-9 at every leaf he hangs on, a step more each frame) shows more of the world in the same px of the screen.
 * What is painted ahead for one scale was painted again for the next: every square of the ground as the view held, and the dark veil's canvas at each step. So where nobody can tell,
 * it is painted for the view at rest, and only drawn smaller while the view is off.
 */
/** a view standing further off than this many times is painted for as it is: a square four times too big in px is no saving */
const FAR = 2;
let off = 1;
/** the zoom this stage is played at on this screen and the zoom now, both css px a world px (engine.ts applyZoom) */
export function setRestView(usual: number, now: number): void {
  const k = usual / now;
  // (to the last of its easing: called at rest a hair too soon, everything was painted for that hair, and again at rest)
  off = k > 1.000001 && k <= FAR ? k : 1;
}
/** how many times further off than at rest the view is now; 1 at rest, nearer than that, or too far to be painted for from there */
export const standOff = (): number => off;
