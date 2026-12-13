/** 4-2's toy rows (ENG-42A), by id and layout: the tools that judge every one read this list */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { LEAF_TOY, leafToyLayout } from '../../src/game/direct/leafHarness.ts';
import { SPRAY_TOY, sprayToyLayout } from '../../src/game/direct/sprayHarness.ts';
import { GUST_TOY, gustToyLayout } from '../../src/game/direct/gustHarness.ts';
import { FEATHER_TOY, featherToyLayout } from '../../src/game/direct/featherHarness.ts';
import { BACK_TOY, backToyLayout } from '../../src/game/direct/backHarness.ts';
export const TOYS_42: Array<readonly [string, (s: Setting) => DirectLayout]> = [[FEATHER_TOY, featherToyLayout], [LEAF_TOY, leafToyLayout], [SPRAY_TOY, sprayToyLayout], [GUST_TOY, gustToyLayout], [BACK_TOY, backToyLayout]];
