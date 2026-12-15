/**
 * 4-4's toy rows (ENG-44A, direct/linesHarness.ts), the list the bots' sweep (linesBots.ts) and the stills read: the lines 4-70, the horn on a line 4-71.
 */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { HORN_LINE_TOY, hornLineToyLayout, LINES_TOY, linesToyLayout } from '../../src/game/direct/linesHarness.ts';

export const TOYS_44: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LINES_TOY, linesToyLayout], [HORN_LINE_TOY, hornLineToyLayout]];
