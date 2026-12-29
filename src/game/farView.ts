/**
 * THE VIEW FROM FAR OFF (9-5's last picture: the whole tower at once; ENG-W5H): the view is open so wide that a plant is a few pixels high. What grows on a floor is then drawn from one small picture of it
 * (terrain.ts topDecor), and the lights behind what can be taken not at all (readable.ts, vectorArt.ts): 2,012 pictures and 2,800 fills a frame were drawn for what nobody can see.
 * engine.ts says it each frame: the view is open so wide, and the piece that asked for it says it is `far` (stagePiece.types.ts FocusBox). Unasked it is never on: 8-5's moth opens the view as wide, and is played in it.
 */
export const FAR_FROM = 3.5;
export const farView = { on: false };
