/**
 * storyTall — THE PAINTING BEHIND AN UPRIGHT STORY PICTURE (the lead, 12-24): fitted to the whole tall screen it was blown up till only a few of its leaves were left; the levels had the same, cured on
 * 10-29 (scenery.ts stripTop). World 7's so far.
 */
import { STRIP_FIT } from './scenery.ts';

/** upright: the painting's land stands this far over the ground he is on, and its nearest trees reach this high over it (shares of the height it is fitted to: scenery.ts stripTop, World 7's near strip) */
const LAND_OVER = 0.11, TALL_TREES = 1.41;
/** what an upright scene hands the painted strips, its ground `floor` under the top of the screen: the height they are fitted to, and the view they are laid in */
export const tallStrips = (floor: number): { strips: number; view: number } => { const strips = floor / TALL_TREES; return { strips, view: (floor - LAND_OVER * strips) / STRIP_FIT.near.at }; };
