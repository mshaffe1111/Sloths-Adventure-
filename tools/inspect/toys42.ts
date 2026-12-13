/** 4-2's toy rows (ENG-42A), by id and layout: the tools that judge every one read this list */
import type { DirectLayout, Setting } from '../../src/game/direct/lay.ts';
import { LEAF_TOY, leafToyLayout } from '../../src/game/direct/leafHarness.ts';
export const TOYS_42: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LEAF_TOY, leafToyLayout]];
