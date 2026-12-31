/**
 * The stage a play gets, on its setting: built, its goals set, and on Easy made gentler. The one place it is put together: the engine starts
 * from it, the proven lists' writer and CI hold a rolled stage's short start to its long one by it (tools/engine/keptCheck.ts).
 */
import type { LevelConfig } from './types.ts';
import type { Difficulty } from './difficulty.ts';
import { easyStage } from './easyMode.ts';
import { withGoals } from './goals.ts';
import { wholeStart } from './gen2/kept.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';

export function playStage(config: LevelConfig, difficulty: Difficulty): GeneratedStage {
  return wholeStart(() => { const st = withGoals(generateStage(config, difficulty)); return difficulty === 'easy' ? easyStage(st) : st; });
}
