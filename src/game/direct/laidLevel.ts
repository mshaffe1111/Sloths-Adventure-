/**
 * WHERE A LEVEL LAID BY HAND IS ASKED FOR by code the registry itself is built on (protoStage.ts): the registry (registry.ts) puts itself here as it loads.
 * An import of the registry there made a ring of modules, and a level's data was read before it was there (12-22: level34's tempo, through w5Pads.test).
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { LevelConfig } from '../types.ts';

export const LAID: { stage?: (config: LevelConfig, setting: 'normal' | 'easy') => GeneratedStage | undefined } = {};
