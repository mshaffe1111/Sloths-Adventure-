/**
 * THE VIEW FROM FAR OFF (9-5's last picture: the whole tower at once; ENG-W5H): the view is open so wide that a plant is a few pixels high. What grows on a floor is then drawn from one small picture of it
 * (terrain.ts topDecor), and the lights behind what can be taken not at all (readable.ts, vectorArt.ts): 2,012 pictures and 2,800 fills a frame were drawn for what nobody can see.
 * engine.ts says it each frame by how wide the view is open; no other frame of the game comes near it (the widest is 2.9 times the usual).
 */
export const FAR_FROM = 3.5;
export const farView = { on: false };
