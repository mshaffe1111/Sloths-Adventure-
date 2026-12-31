/**
 * direct/registry — the DIRECT levels: stages that are one hand-made file each (direct/lay.ts), not rolled, mixed or planned.
 * The stage loader (stageGenerator.ts generateStage, which the game and every tool build through) asks here first for a stage id.
 * An id that is not listed gets exactly the stage it got before (registry.test.ts). The next direct level is one more line.
 */
import { layDirect, withPatience, withRooms, withToyW4, withW4Extras, type DirectLevel, type Setting } from './lay.ts';
import { LEVEL_210 } from './level210.ts'; // (DIRECT-64)
import { LEVEL_110 } from './level110.ts';
import { LEVEL_32 } from './level32.ts';
import { LEVEL_33 } from './level33.ts';
import { LEVEL_34 } from './level34.ts';
import { LEVEL_35 } from './level35.ts';
import { LEVEL_36 } from './level36.ts';
import { LEVEL_37 } from './level37.ts';
import { LEVEL_38 } from './level38.ts';
import { LEVEL_39 } from './level39.ts';
import { LEVEL_310 } from './level310.ts'; // (ENG-W6HERD)
import { LEVEL_41 } from './level41.ts';
import { LEVEL_42 } from './level42.ts';
import { LEVEL_43 } from './level43.ts';
import { LEVEL_44 } from './level44.ts';
import { LEVEL_45 } from './level45.ts';
import { LEVEL_46 } from './level46.ts';
import { LEVEL_47 } from './level47.ts';
import { LEVEL_48 } from './level48.ts';
import { LEVEL_56 } from './level56.ts';
import { LEVEL_49 } from './level49.ts';
import { LEVEL_410 } from './level410.ts'; // (ENG-W5G)
import { LEVEL_51 } from './level51.ts';
import { LEVEL_52 } from './level52.ts';
import { LEVEL_53 } from './level53.ts';
import { LEVEL_54 } from './level54.ts';
import { LEVEL_55 } from './level55.ts';
import { LEVEL_57 } from './level57.ts';
import { LEVEL_58 } from './level58.ts';
import { LEVEL_59 } from './level59.ts';
import { LEVEL_510 } from './level510.ts';
import { LEVEL_61 } from './level61.ts';
import { LEVEL_62 } from './level62.ts';
import { LEVEL_63 } from './level63.ts';
import { LEVEL_64 } from './level64.ts';
import { LEVEL_66 } from './level66.ts';
import { LEVEL_65 } from './level65.ts';
import { LEVEL_68 } from './level68.ts';
import { LEVEL_69 } from './level69.ts';
import { LEVEL_610 } from './level610.ts';
import { LEVEL_67 } from './level67.ts';
import { LEVEL_S1 } from './levelS1.ts';
import { WORLD_7 } from './world7.ts';
import { WORLD_9 } from './world9.ts';
import { WORLD_8 } from './world8.ts';
import { LAID } from './laidLevel.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { LevelConfig } from '../types.ts';

export const DIRECT_LEVELS: Record<string, DirectLevel> = {
  [LEVEL_210.id]: LEVEL_210,
  [LEVEL_110.id]: LEVEL_110,
  [LEVEL_32.id]: LEVEL_32,
  [LEVEL_33.id]: LEVEL_33,
  [LEVEL_34.id]: LEVEL_34,
  [LEVEL_35.id]: LEVEL_35,
  [LEVEL_36.id]: LEVEL_36,
  [LEVEL_37.id]: LEVEL_37,
  [LEVEL_38.id]: LEVEL_38,
  [LEVEL_39.id]: LEVEL_39,
  [LEVEL_310.id]: LEVEL_310,
  [LEVEL_41.id]: LEVEL_41,
  [LEVEL_42.id]: LEVEL_42,
  [LEVEL_43.id]: LEVEL_43,
  [LEVEL_44.id]: LEVEL_44,
  [LEVEL_45.id]: LEVEL_45,
  [LEVEL_46.id]: LEVEL_46,
  [LEVEL_47.id]: LEVEL_47,
  [LEVEL_48.id]: LEVEL_48,
  [LEVEL_49.id]: LEVEL_49,
  [LEVEL_410.id]: LEVEL_410,
  [LEVEL_51.id]: LEVEL_51,
  [LEVEL_52.id]: LEVEL_52,
  [LEVEL_53.id]: LEVEL_53,
  [LEVEL_54.id]: LEVEL_54,
  [LEVEL_55.id]: LEVEL_55,
  [LEVEL_56.id]: LEVEL_56,
  [LEVEL_57.id]: LEVEL_57,
  [LEVEL_58.id]: LEVEL_58,
  [LEVEL_59.id]: LEVEL_59,
  [LEVEL_510.id]: LEVEL_510,
  [LEVEL_61.id]: LEVEL_61,
  [LEVEL_62.id]: LEVEL_62,
  [LEVEL_63.id]: LEVEL_63,
  [LEVEL_64.id]: LEVEL_64,
  [LEVEL_66.id]: LEVEL_66,
  [LEVEL_65.id]: LEVEL_65,
  [LEVEL_68.id]: LEVEL_68,
  [LEVEL_69.id]: LEVEL_69,
  [LEVEL_67.id]: LEVEL_67,
  [LEVEL_610.id]: LEVEL_610, // (ENG-W6BASKET)
  ...Object.fromEntries(WORLD_7.map((l) => [l.id, l])),
  ...Object.fromEntries(WORLD_9.map((l) => [l.id, l])),
  ...Object.fromEntries(WORLD_8.map((l) => [l.id, l])),
  ...Object.fromEntries(WORLD_9.map((l) => [l.id, l])),
};

/** the secret stages, outside the ten worlds (secret.ts) */
export const SECRET_LEVELS: Readonly<Record<string, DirectLevel>> = { [LEVEL_S1.id]: LEVEL_S1 };

/** a direct level's stage for this setting, or undefined when the id is not a direct level (a secret one is looked for in SECRET_LEVELS alone) */
export function directStage(config: LevelConfig, setting: Setting, levels: Record<string, DirectLevel> = DIRECT_LEVELS): GeneratedStage | undefined {
  const level = config.secret ? SECRET_LEVELS[config.id] : levels[config.id];
  // (one layout today; whether a level gets more is Matt's open decision, and nothing here picks between them yet)
  if (!level) return undefined;
  const st = layDirect(config, level.layouts[0][setting], setting);
  // (a toy's own kit rooms, patience spots and World 4 falls pieces, after its rows': lay.ts DirectLevel.rooms, .patience and .w4)
  const roomed = level.rooms ? withRooms(st, level.rooms) : st;
  const patient = level.patience ? withPatience(roomed, level.patience) : roomed;
  // (a toy's own World 4 pieces (falls, plugs, pools, a thief: withToyW4), then its own World 4 extras (a lookout capuchin, a curtain:
  //  withW4Extras); two hooks since REL-45 joined 4-3's falls toy and 4-5's lookout toy, which had each named theirs `w4`)
  const toyed = level.w4 ? withToyW4(patient, level.w4) : patient;
  return level.w4Extras ? withW4Extras(toyed, level.w4Extras()) : toyed;
}
LAID.stage = (config, setting) => directStage(config, setting);
