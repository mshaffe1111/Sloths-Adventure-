/**
 * direct/world9 — WORLD 9'S LEVELS IN THEIR PLACES (ENG-W9HEAT, 12-25, after world8.ts): each level's own file lays it, and here it gets its number in the game (registry.ts). A level is added here
 * with the commit that makes it whole (its words, finds and pictures with it), never before: from then on the old rolled stage of that number is gone.
 * Many builders write in this file at once: put your two lines in the place of your own two notes and leave every other line as it is, and no two of you ever clash.
 */
import type { DirectLevel } from './lay.ts';
import { LEVEL_91 } from './level91.ts'; // (ENG-W6LEAF)

import { LEVEL_92 } from './level92.ts'; // (ENG-W5G)


import { LEVEL_93_REAL } from './level93.ts'; // (ENG-W9FIRE)
import { LEVEL_94_REAL } from './level94.ts'; // (ENG-W9FIRE)

import { LEVEL_95_REAL } from './level95.ts'; // (ENG-W5H)

import { LEVEL_96 } from './level96.ts'; // (ENG-W9HEAT)

import { LEVEL_97 } from './level97.ts'; // (ENG-STEPFOOT)

import { LEVEL_98 } from './level98.ts';

import { LEVEL_99 } from './level99Paint.ts'; // (ENG-W6MUD)

import { LEVEL_910 } from './level910.ts'; // (ENG-W5F)

export const WORLD_9: readonly DirectLevel[] = [
  LEVEL_91,

  LEVEL_92,


  LEVEL_93_REAL,

  LEVEL_94_REAL,

  LEVEL_95_REAL,

  LEVEL_96,

  LEVEL_97,

  LEVEL_98,

  LEVEL_99,

  LEVEL_910,

];
