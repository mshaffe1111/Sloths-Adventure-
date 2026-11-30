/**
 * THE DARK's toy row (ENG-DARKW box 2; the lead's ruling, 11-28: a piece's tests sit on a frozen TOY draft, never on a level still being
 * built, as w3Noise.test.ts moved to 3-2's row and lureHarness.ts plays on its own). 3-1's draft row (stageTable.ts DRAFT_TABLE '3-1':
 * World 3's kit laid DOWN) with World 3's manifest FROZEN as it stands on t-eng-w3 dcccd1641: its sections W3_DOWN then W3_LEVEL (no
 * down tower: KIT-W3a's W3_DOWN_TOWER joins the real manifest and rolls 3-1 a new stage) and its tips empty (W3_TIPS was {} there: 3-1's
 * own lines come with its build). The dark tests that pin a roll, an x or a y play on the toy; a verdict that judges 3-1's REAL rolls
 * stays on the real draft. `onDarkToy(fn)` swaps the toy into the listed table for fn and puts the real draft back after, even on a throw,
 * so both kinds run in one file. Nothing in the game imports this file.
 * The toy's ROLLS still move with the clock: only the manifest is frozen, so a change to the pipeline's time model re-rolls every toy roll
 * (11-28: R-165.615's glow stops re-rolled roll 15, and darkBots' wall plant, pinned to it, stopped biting). A test that needs a roll of a
 * given shape finds it BY PROPERTY over the toy's rolls (D151; darkBots.test.ts wallRoll), and every landing that touches pipeline.ts or
 * its clock runs the tests that play this toy (gates.md, the D168 set).
 */
import '../headlessDom.ts';
import { readied, readyDraft } from '../../../tools/engine/draft.ts';
import { LISTED, type ListedStage } from './listed.ts';
import { W3_DOWN, W3_LEVEL } from './worlds/w3.ts';
import type { WorldKit } from './types.ts';

export const DRAFT = '3-1';
if (readied !== DRAFT) readyDraft(DRAFT);
/** the frozen pool: World 3's sections on dcccd1641, in its order (w3.ts w3Manifest) */
export const DARK_SECTIONS = [...W3_DOWN, ...W3_LEVEL];
const real: ListedStage = LISTED[DRAFT];
/** the toy's kit: the real kit's emitters and everything else, its manifest's pool and tips frozen */
export const darkKit = (): WorldKit => {
  const k = real.kit();
  return { ...k, manifest: { ...k.manifest, sections: [...DARK_SECTIONS], tips: {} } };
};
export const toy: ListedStage = { ...real, kit: darkKit };
/** fn played on the toy row; the real draft row back after (a throw too) */
export async function onDarkToy<T>(fn: () => T | Promise<T>): Promise<T> {
  LISTED[DRAFT] = toy;
  try {
    return await fn();
  } finally {
    LISTED[DRAFT] = real;
  }
}
