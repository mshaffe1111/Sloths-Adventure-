/**
 * DRAWN LEAN (ENG-LIGHT, 12-23): the same picture for less work. A level says so by its row (direct/lay.ts DirectLayout.lean), and then:
 *   7-4's slide          the walls and the roof are laid once a frame, not twice; its light and its dark edges at half the screen's px, doubled (w7SlideArt.ts)
 *   a carving            the dimmed hall behind it, a small picture enlarged, through the plain filter, and what is covered of it not drawn (pictures/pictureRun.ts)
 *   the ground           its squares through the plain filter, and painted anew once the view is quite still, one a frame, not while it creeps (protoArt.ts drawGroundChunks)
 * A px here and there comes out a step or two different, so a level that is live is not lean till it is looked at. One that does not say so is drawn as ever, to the px.
 */
let lean = false;
/** the stage that starts now (engine.ts) */
export function setLean(on: boolean): void { lean = on; }
export const isLean = (): boolean => lean;
