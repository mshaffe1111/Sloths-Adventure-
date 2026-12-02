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
import { rollByNumber } from '../../../tools/engine/byNumber.ts';
import { LISTED, type ListedStage } from './listed.ts';
import type { SectionTemplate, WorldKit } from './types.ts';
import FROZEN from './darkToyPool.json' with { type: 'json' };

export const DRAFT = '3-1';
// (3-1 is LISTED: this process builds it ROLL BY NUMBER, as its draft was built: tools/engine/byNumber.ts, KIT-W3a-al)
rollByNumber(DRAFT);
/** the frozen pool: World 3's sections on dcccd1641, in its order (w3.ts w3Manifest), held as DATA (darkToyPool.json, written from
 *  W3_DOWN + W3_LEVEL on t-eng-w3 0060fbd26, where every dark test was green). KIT-W3a-ad: imported live from w3.ts, the pool was not
 *  frozen: 3-1's build gave w3-ledge and w3-walk their own dark ends (the lead's ruling 11-28, 3-1.md :17-18), and 8 roll-pinned dark
 *  tests moved with them. A brick is plain data (no function in the 11), so the copy is exact */
export const DARK_SECTIONS: readonly SectionTemplate[] = FROZEN as unknown as SectionTemplate[];
const real: ListedStage = LISTED[DRAFT];
/** the guard (KIT-W3a-y, the lead's order on TAIL-DARKSLOW's find, t-darkslow 12156bb1d): a frozen toy pool must carry no graph. On the
 *  kit head 3-1's row kit is 'w3-31' (w3.ts kitLib31), which adds 3-1's graph and brief (ARC_31, BRIEF_31 dealExact); kept over the frozen
 *  11 sections they ask nodes the pool was never built to fill, and every toy roll spins in the reroll loop (240 s+ unfinished, vs 7.6 s
 *  with the graph dropped). The guard names it at once, never a hang. */
export function toyGuard(k: WorldKit): WorldKit {
  const g = k.manifest.graphs?.list ?? [];
  if (g.length) throw new Error(`dark toy: the frozen pool carries a graph it was never built to fill (${g.map((x) => x.id).join(', ')})`);
  return k;
}
/** the toy's kit: the real kit's emitters and everything else, its manifest's pool, tips and graphs frozen as on dcccd1641 (no graphs) */
export const darkKit = (): WorldKit => {
  const k = real.kit();
  return toyGuard({ ...k, manifest: { ...k.manifest, sections: [...DARK_SECTIONS], tips: {}, graphs: undefined } });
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
