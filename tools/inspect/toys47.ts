/** 4-7's toy rows (ENG-47A): one per new piece, played by tools/inspect/slideBots.ts and read by the stills */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { MOSS_TOY, mossToyLayout } from '../../src/game/direct/mossHarness.ts';

export const TOYS_47: Array<readonly [string, (s: Setting) => DirectLayout]> = [[MOSS_TOY, mossToyLayout]];
