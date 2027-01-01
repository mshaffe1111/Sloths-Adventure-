/**
 * WHAT A STORY'S PICTURES ASK FOR, from picture `idx` on, a few ahead (StoryPlayer.tsx). In a place of its own since 1-1 (ENG-STEPFOOT): a level that ends in a talk fetches the talk's pictures while he plays (stageFiles.json), and what those are is
 * asked here, by the very question the talk asks (tools/inspect/waitedFor.ts, the talk after), not written down a second time. Who of the cast is in it: storyArt.ts warmStoryCast (storyCast.ts)
 */
import type { StoryPanel } from './story.ts';
import { withWorldPlate } from './plateData.ts';
import { preloadSceneCards, preloadScenePhotos, preloadScenePlates } from './storyArt.ts';
import { warmGiant } from './storyGiant.ts';
import { warmStatue } from './storyStatue.ts';
import { warmSmall } from './storySmall.ts';
import { loadFlour } from './storyFlour.ts';
import { SOLDIER_CLIPS } from './soldierClips.ts';
import { warmTen } from './storyTen.ts';
import { loadThreads } from './storyThreads.ts';
import { loadGolemSmall } from './golemSmall.ts';
import { warmThornbark } from './thornbarkSprite.ts';
import { loadQueenSmall } from './queenSmall.ts';
import { loadEagleSmall } from './whosHigherSmall.ts';
import { loadCatSmall } from './catSmall.ts';
import { loadDrakeSmall } from './drakeSmall.ts'; // (ENG-W5F)

/** `side`: the screen lies on its side */
export function askPictures(panels: readonly StoryPanel[], idx: number, side: boolean): void {
  const ahead = panels.slice(idx, idx + 3);
  preloadScenePhotos(ahead.map((p) => p.scene.photo?.key));
  // (and the world plates they will stand in on this screen's shape: `side`)
  preloadScenePlates(ahead.slice(1).map((p) => withWorldPlate(p.scene, side).plate));
  preloadSceneCards(ahead.slice(1).map((p) => p.scene.card));
  // (the Golem as he sits in 7-10: with his level gone, a scene watched again from the satchel has to ask for him)
  if (panels.some((p) => p.scene.actors.some((a) => a.kind === 'giant'))) warmGiant();
  if (panels.some((p) => p.scene.actors.some((a) => a.kind === 'statue'))) warmStatue();
  warmThornbark(ahead);
  // (the General's soldiers were asked for on their own page, two megabytes, and on a poor line it was read before they stood there: the gates after 9-10, 1-1)
  if (ahead.some((p) => p.scene.actors.some((a) => a.kind === 'soldier'))) SOLDIER_CLIPS.whole();
  if (panels.some((p) => p.scene.actors.some((a) => a.floury))) loadFlour();
  warmSmall(new Set(panels.flatMap((p) => p.scene.actors.flatMap((a) => a.small ?? []))));
  if (panels.some((p) => p.scene.actors.some((a) => a.kind === 'ten'))) warmTen();
  if (panels.some((p) => p.scene.world === 3 && !withWorldPlate(p.scene, side).plate)) loadThreads();
  if (ahead.some((p) => p.scene.lineup || p.scene.actors.some((a) => a.kind === 'boss' && a.world === 7))) loadGolemSmall();
  if (ahead.some((p) => p.scene.lineup || p.scene.actors.some((a) => a.kind === 'boss' && a.world === 5))) loadQueenSmall();
  if (ahead.some((p) => p.scene.lineup || p.scene.actors.some((a) => a.kind === 'boss' && a.world === 4))) loadEagleSmall();
  if (ahead.some((p) => p.scene.lineup || p.scene.actors.some((a) => a.kind === 'boss' && a.world === 3))) loadCatSmall();
  if (ahead.some((p) => p.scene.lineup || p.scene.actors.some((a) => a.kind === 'boss' && a.world === 9))) { loadDrakeSmall(); if (ahead.some((p) => p.scene.actors.some((a) => a.kind === 'boss' && a.world === 9 && a.beaten))) loadDrakeSmall('cup'); }
}
