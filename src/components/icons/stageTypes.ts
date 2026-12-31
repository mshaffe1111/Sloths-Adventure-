/**
 * What kind of stage a stage is, as a glyph and as a word. The game has ten objective types (game/types.ts ObjectiveType);
 * nine of them have their own glyph and the boss lair is drawn as its guardian's painted crest.
 */
import type { ObjectiveType } from '../../game/types.ts';
import type { IconName } from './index.tsx';

export interface StageTypeInfo {
  icon: IconName;
  /** one word for a kicker: "Stage 3-5 · Stealth" */
  label: string;
}

export const STAGE_TYPES = {
  sprint: { icon: 'sprint', label: 'Sprint' },
  harvest: { icon: 'harvest', label: 'Harvest' },
  purge: { icon: 'purge', label: 'Purge' },
  ascent: { icon: 'ascent', label: 'Ascent' },
  stealth: { icon: 'stealth', label: 'Stealth' },
  vine_runner: { icon: 'vine', label: 'Vine swing' },
  relic_hunt: { icon: 'relic', label: 'Relic hunt' },
  rescue: { icon: 'rescue', label: 'Rescue' },
  gauntlet: { icon: 'gauntlet', label: 'Gauntlet' },
  boss_lair: { icon: 'boss', label: 'Guardian' },
} satisfies Record<ObjectiveType, StageTypeInfo>;

export function stageTypeInfo(t: ObjectiveType): StageTypeInfo {
  return STAGE_TYPES[t] ?? { icon: 'sprint', label: 'Stage' };
}

/** the word a level goes by on the map: its own, or its kind's. The tenth of a world is its guardian's; the General's is a boss still, he is no guardian (the lead, 12-30) */
export const stageWord = (l: { objectiveType: ObjectiveType; worldIndex: number; map?: { word: string } }): string =>
  l.map?.word ?? (l.objectiveType === 'boss_lair' && l.worldIndex === 10 ? 'Boss' : stageTypeInfo(l.objectiveType).label);
