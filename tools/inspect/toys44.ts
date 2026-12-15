/**
 * 4-4's toy rows (ENG-44A, direct/linesHarness.ts), the list the bots' sweep (linesBots.ts) and the stills read: the lines 4-70, the horn on a line 4-71, the storm on lines 4-72, the broken line 4-73, the hung platform 4-74.
 */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { BROKEN_TOY, brokenToyLayout, HUNG_TOY, hungToyLayout, HORN_LINE_TOY, hornLineToyLayout, LINES_TOY, linesToyLayout, STORM_TOY, stormToyLayout } from '../../src/game/direct/linesHarness.ts';

export const TOYS_44: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LINES_TOY, linesToyLayout], [HORN_LINE_TOY, hornLineToyLayout], [STORM_TOY, (s: Setting) => stormToyLayout(s)], [BROKEN_TOY, brokenToyLayout], [HUNG_TOY, hungToyLayout]];
