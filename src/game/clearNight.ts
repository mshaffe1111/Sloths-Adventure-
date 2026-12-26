/**
 * A CLEAR NIGHT (8-5; ENG-W5F, ruled by the lead 12-25): a level whose picture is dark so that its own few lights count has none of its world's lit dressing: nothing that glows or flowers on the banks' tops
 * (terrain.ts topItem), no strands and no drifting lights before the picture (engine.ts, the overlay). A level says so by its row (direct/lay.ts DirectLayout.clearNight).
 */
let on = false;
/** the stage that runs says so (engine.ts, as it starts) */
export function setClearNight(yes: boolean): void { on = yes; }
export const isClearNight = (): boolean => on;
