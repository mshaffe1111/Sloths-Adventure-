// (no draft is readied here and nothing runs at import: w3Noise.test.ts readies its own rows, and lureHarness.ts readies 3-2's)
import { w3World } from './worlds/w3.ts';
import type { SectionTemplate, WorldKit } from './types.ts';
import FROZEN from './darkToyPool.json' with { type: 'json' };

/**
 * THE TOYS' OWN FROZEN ROW (R-165.628's follow-up, the lead's ruling (a); rootHarness.ts ROOT_TOY's pattern, R-165.599): the toys roll on
 * World 3's own kit (w3World, never the row's LISTED kit, which a level row's graph and bricks change: 3-2's row 'w3-32' carries ARC_32)
 * over THIS pool, by id, frozen as 3-2's draft pool stood on t-eng-w3 0060fbd26, where every toy bot passed (lureBots 6/6, w3Lure 6/6):
 * World 3's way down (W3_DOWN) and its first level bricks (W3_LEVEL then: the prowl floors and the climbs out). A brick added to W3_LEVEL
 * (box 3's roots and box 5's shelves each moved the toys deep, lureBots 3/6 and 2/6) can never reach it: the ids are written out here.
 * Played on DRAFT's stage slot (its config and LISTED entry, swapped for the toy's kit while it plays); w3Noise.test.ts's call toy reads
 * the same pool. PLANT: lureRow.test.ts (a brick added to the live W3_LEVEL, the toy's pool and roll unmoved).
 */
/** the toys' frozen pool as DATA (the lead's ruling 11-30: ids over the live w3World moved with any socket change to a shared brick, as
 *  3-1's dark ends on w3-ledge / w3-walk moved the dark toy, KIT-W3a-ad): src/game/gen2/darkToyPool.json, the ONE frozen World 3 toy pool
 *  the dark (darkHarness.ts, t-kit-w3a), lure and noise toys all read, written from 0060fbd26's W3_DOWN + W3_LEVEL (plain data, no
 *  function in the 11, so the copy is exact) */
export const TOY_SECTIONS: readonly SectionTemplate[] = FROZEN as unknown as SectionTemplate[];
export const TOY_POOL: readonly string[] = TOY_SECTIONS.map((q) => q.id);
/** World 3's kit with the toys' frozen pool (`world` the kit the rest is read from: the plants hand one with a brick added or changed;
 *  its sections are never read) */
export const toyBase = (world: () => WorldKit = w3World): WorldKit => {
  const k = world();
  return { ...k, manifest: { ...k.manifest, sections: TOY_SECTIONS.map((q) => ({ ...q })) } };
};
