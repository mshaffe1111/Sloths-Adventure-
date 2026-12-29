/**
 * direct/world8 — WORLD 8'S LEVELS IN THEIR PLACES (ENG-W6MUD, 12-25, after world7.ts): each level's own file lays it, and here it gets its number in the game (registry.ts). A level is added here with
 * the commit that makes it whole (its words, finds and pictures with it), never before: from then on the old rolled stage of that number is gone.
 * Nine builders write in this file at once: put your two lines in the place of your own two notes and leave every other line as it is, and no two of you ever clash.
 */
import type { DirectLevel } from './lay.ts';
import { LEVEL_81 } from './level81.ts';

import { LEVEL_82 } from './level82.ts';

import { LEVEL_83 } from './level83.ts'; // (ENG-W5E)

import { LEVEL_84 } from './level84.ts';

import { LEVEL_85 } from './level85.ts'; // (ENG-W5F)

import { LEVEL_86 } from './level86.ts'; // (ENG-SWIM)

import { LEVEL_87 } from './level87.ts';

import { LEVEL_88 } from './level88.ts';

import { LEVEL_89 } from './level89.ts';

import { LEVEL_810 } from './level810.ts'; // (DIRECT-65; DIRECT-62)

export const WORLD_8: readonly DirectLevel[] = [
  LEVEL_81,

  LEVEL_82,

  LEVEL_83,

  LEVEL_84,

  LEVEL_85,

  LEVEL_86,

  LEVEL_87,

  LEVEL_88,

  LEVEL_89,

  LEVEL_810,

];
// (ENG-LIGHT, the lead 12-25) every level of this world is drawn lean (lean.ts), as World 7's are: 8-2 and 8-4 were over the measure upright without it, 1.4 and 1.25 of 4-3, and are 0.75 and 0.85 with it.
// A SMALL FIGURE WITH A FINE OUTLINE, drawn from a picture several times its size, asks for the finest filter itself, inside its own save and restore: `ctx.imageSmoothingQuality = 'high'` (8-2's hanging
// flower and its tapir, the stone sentries, Pokey). Through the plain one its edge stands jagged. It costs next to nothing, it is small; a sky or a tree as high as the screen never does it.
for (const l of WORLD_8) for (const q of l.layouts) q.normal.lean = q.easy.lean = true;
