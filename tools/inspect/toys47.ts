/** 4-7's toy rows (ENG-47A): one per new piece, played by tools/inspect/slideBots.ts and read by the stills */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { MOSS_TOY, mossToyLayout } from '../../src/game/direct/mossHarness.ts';
import { ROADS_TOY, roadsToyLayout } from '../../src/game/direct/roadsHarness.ts';
import { ROCKS_TOY, rocksToyLayout } from '../../src/game/direct/rocksHarness.ts';
import { MOSS_SPRAY_TOY, mossSprayToyLayout } from '../../src/game/direct/mossSprayHarness.ts';
import { EDGE_TOY, edgeToyLayout } from '../../src/game/direct/edgeHarness.ts';

export const TOYS_47: Array<readonly [string, (s: Setting) => DirectLayout]> = [[MOSS_TOY, mossToyLayout], [ROADS_TOY, roadsToyLayout], [ROCKS_TOY, rocksToyLayout], [MOSS_SPRAY_TOY, mossSprayToyLayout], [EDGE_TOY, edgeToyLayout]];
