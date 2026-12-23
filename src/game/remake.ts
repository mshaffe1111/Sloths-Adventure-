/**
 * ONE REMAKE A FRAME, FOR EVERY LEVEL (REL-51, 12-23). Much of the picture is painted once at the size it is shown at and stamped after that: the ground's squares, the
 * great tree's, the backdrop's strips. When that size changes (the zoom has moved and stands again, the picture steps sharper or lighter) every one of them wants
 * painting anew, and each kept a budget of its own: together 60 to 130 ms in one frame (5-5, 5-9), and a second of slow frames after a step to the sharper picture (5-7).
 * THE RULE: what was made at another size is still good. It is drawn scaled, and its new self is painted when it gets the frame's one turn. A picture that is not there at
 * all is no remake: it is painted at once, as ever. (Asked by whatever draws outside the game, a tool or a test, that never says when a frame begins: always yes.)
 */
let frames = false, taken = false, last = false;
/** a frame of the game begins (engine.ts render) */
export function newFrame(): void { frames = true; last = taken; taken = false; }
/** may something that is still good at its old size be painted anew in this frame? Asking takes the turn */
export function myTurn(): boolean {
  if (!frames) return true;
  if (taken) return false;
  return (taken = true);
}
/** something not there at all was painted: no remake beside it in the same frame */
export function turnTaken(): void { taken = true; }
/** did the frame before this one paint anything? (the governor does not judge a sharper picture while it is still being made: frameGovernor.ts settling) */
export const madeLast = (): boolean => last;
/** (tests) */
export function noFrames(): void { frames = taken = last = false; }
