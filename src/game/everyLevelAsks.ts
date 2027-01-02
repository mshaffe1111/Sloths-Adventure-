/**
 * WHAT EVERY LEVEL DRAWS AND NO LEVEL'S LIST KNOWS, asked for at the tap (1-1-2027: on a slow line a new player stood in 1-1 as the code-drawn Pokey, once in so many, and its clover was drawn blades every time). The page asks for these as it opens, so
 * the walk that makes the lists (tools/perf/recordfiles.mjs) finds them in before the tap and leaves them out. But a story's opening stops every sheet on its way that is not its own (storyOpening.ts), and after it nobody asked again before the level's first
 * frame under the card: there his sheet, long on the phone, waited behind all the pictures on their way, and the card's time was up. Asked for here, before the level's own files, they come first and the card waits for them (pictureHold.ts). What is in is not asked for again.
 */
import { warmHeroAtlas } from './heroSprite.ts';
import { warmDot } from './dotSprite.ts';
import { flowersPainted } from './flowerSprites.ts';
import { plantsPainted } from './plantSprites.ts';

/** straight after watchPictures(), before openFirst() (App.tsx): Pokey first, then the plants and flowers at his feet */
export function everyLevelAsks(): void {
  warmHeroAtlas();
  plantsPainted();
  flowersPainted();
}
/** and Dot, who comes as he stands, once openFirst() is done: a few levels' lists hold her, she ranks as scenery there (fileRank.ts), and openFirst begins by stopping the scenery on its way (REL-52) */
export const everyLevelAsksDot = (): void => warmDot();
