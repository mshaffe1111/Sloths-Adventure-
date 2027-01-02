/**
 * Which cleared stage is followed by a world's halfway scene (storyWorlds.ts WORLD_MID), the picture sequence where Dot catches up with
 * a note. Normally the world's fifth stage. World 4 differs:
 *   - with the new stages on: the scene waits for Dot's own flight after 4-5 (4-D), where she arrives with the note.
 */
export function midSceneAfter(lvl: { id: string; worldIndex: number; miniIndex: number }, o: { dotStageId: string; newStages: boolean }): boolean {
  if (lvl.id === o.dotStageId) return true;
  return lvl.miniIndex === 5 && !(lvl.worldIndex === 4 && o.newStages);
}
/** the first level: Dot comes with Meeca's first note (WORLD_STORIES[1]) */
export const noteAfter = (lvl: { worldIndex: number; miniIndex: number }): boolean => lvl.worldIndex === 1 && lvl.miniIndex === 1;
/** the ninth of a world that has a scene at its guardian's gate (WORLD_GATE) */
export const gateAfter = (lvl: { worldIndex: number; miniIndex: number }): boolean => lvl.miniIndex === 9;
