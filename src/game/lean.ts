/**
 * DRAWN LEAN (ENG-LIGHT, 12-23): the same picture for less work. A level says so by its row (direct/lay.ts DirectLayout.lean), and then:
 *   7-4's slide          the walls and the roof are laid once a frame, not twice; its light at half the screen's px, doubled, with its dark edges laid into it (w7SlideArt.ts)
 *   a carving            the dimmed hall behind it, a small picture enlarged, through the plain filter, and what is covered of it not drawn (pictures/pictureRun.ts)
 *   the ground           painted anew once the view is quite still, one square a frame, not while it creeps (protoArt.ts drawGroundChunks)
 *   the whole world     through the plain filter (plainDraw.ts), while a world px is about a px of the screen or more (engine.ts render, leanFilter); Pokey keeps the finest, he asks for it himself
 *   the edge shade       upright the right way round, clear where he stands, and only its top and foot drawn (scenery.ts vigRings): brighter, and a full-screen picture less
 * A px here and there comes out a step or two different, so a level that is live is not lean till it is looked at. One that does not say so is drawn as ever, to the px.
 */
let lean = false;
/** the stage that starts now (engine.ts) */
export function setLean(on: boolean): void { lean = on; }
export const isLean = (): boolean => lean;
/** (DIRECT-58) from so many device px a world px on: pictures are made two to one, so they are drawn at 0.45 of their size or more; farther off, the finest filter as ever */
export const LEAN_FROM = 0.9;
/** the filter for a lean level's world, `k` device px a world px */
export const leanFilter = (k: number): ImageSmoothingQuality => (k >= LEAN_FROM ? 'low' : 'high');
