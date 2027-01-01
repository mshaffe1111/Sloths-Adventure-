/**
 * WHICH SCENES COME STRAIGHT AFTER A LEVEL, the first time he clears it, in the order he sees them (App.tsx onVictory, by the same questions: midScene.ts, storyBosses.ts talkAfter, storyChapters.ts). Their pictures are fetched while he plays that level
 * (stageFiles.json), or they come in before his eyes: on a poor line Dot said the first words of "The Last Note" and came twenty-six seconds later (the lead, 1-1; ENG-STEPFOOT). tools/inspect/waitedFor.ts asks each of them what it needs
 */
import { DOT_STAGE_ID, newStagesOn } from './extraStages.ts';
import { gateAfter, midSceneAfter, noteAfter } from './midScene.ts';
import { talkAfter, WORLD_GATE, WORLD_MID, WORLD_STORIES, type StoryPanel } from './story.ts';
import { AFTER_BOSS, MEMORIES } from './storyChapters.ts';

export interface SceneAfter { kind: 'talk' | 'flashback' | 'note' | 'halfway' | 'gate'; panels: readonly StoryPanel[] }
export function scenesAfter(l: { id: string; worldIndex: number; miniIndex: number; objectiveType: string; secret?: string }, bossName: string): SceneAfter[] {
  // (of a guardian's flashbacks the first: the others come behind it, and each is asked for as the one before it ends)
  if (l.secret || l.objectiveType === 'boss_lair') { const first = l.secret ? undefined : AFTER_BOSS[l.worldIndex]?.[0]; return [{ kind: 'talk', panels: talkAfter(l, bossName) }, ...(first ? [{ kind: 'flashback' as const, panels: MEMORIES[first].panels }] : [])]; }
  const one = (kind: SceneAfter['kind'], panels: readonly StoryPanel[] | undefined): SceneAfter[] => (panels?.length ? [{ kind, panels }] : []);
  if (noteAfter(l)) return one('note', WORLD_STORIES[1]?.panels);
  if (midSceneAfter(l, { dotStageId: DOT_STAGE_ID, newStages: newStagesOn() })) return one('halfway', WORLD_MID[l.worldIndex]);
  return gateAfter(l) ? one('gate', WORLD_GATE[l.worldIndex]) : [];
}
/** every scene a guardian leaves behind after his talk, whole, in their order (App.tsx nextAfterBoss): what of them is not in scenesAfter comes last of all, after the next level */
export const scenesBehind = (l: { worldIndex: number; objectiveType: string; secret?: string }): Array<readonly StoryPanel[]> => (l.secret || l.objectiveType !== 'boss_lair' ? [] : (AFTER_BOSS[l.worldIndex] ?? []).map((m) => MEMORIES[m].panels));
