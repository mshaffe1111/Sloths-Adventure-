/**
 * storyTall — THE PAINTING BEHIND AN UPRIGHT STORY PICTURE (the lead, 12-24): fitted to the whole tall screen it was blown up till only a few of its leaves were left; the levels had the same, cured on
 * 10-29 (scenery.ts stripTop). The worlds in TREES so far.
 */
import { STRIP_FIT } from './scenery.ts';

/** upright: the painting's land stands this far over the ground he is on (a share of the height it is fitted to) */
const LAND_OVER = 0.11;
/** and by world, how high its nearest things reach over it, in the same shares: fitted so, they end at the top of the screen. (Past its end a strip is drawn on as stripes: World 7's trees are cut there) */
const TREES: Readonly<Record<number, number>> = { 3: 1.45, 4: 1.45, 5: 1.45, 6: 1.45, 7: 1.41, 8: 1.45, 9: 1.45 };
/** what an upright scene of `world` hands the painted strips, its ground `floor` under the top of the screen: the height they are fitted to, and the view they are laid in; null: a world not done yet */
export const tallStrips = (world: number, floor: number): { strips: number; view: number } | null => { const k = TREES[world], strips = floor / k; return k ? { strips, view: (floor - LAND_OVER * strips) / STRIP_FIT.near.at } : null; };
