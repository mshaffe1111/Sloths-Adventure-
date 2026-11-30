// (no draft is readied here and nothing runs at import: w3Noise.test.ts readies its own rows, and lureHarness.ts readies 3-2's)
import { w3World } from './worlds/w3.ts';
import type { WorldKit } from './types.ts';

/**
 * THE TOYS' OWN FROZEN ROW (R-165.628's follow-up, the lead's ruling (a); rootHarness.ts ROOT_TOY's pattern, R-165.599): the toys roll on
 * World 3's own kit (w3World, never the row's LISTED kit, which a level row's graph and bricks change: 3-2's row 'w3-32' carries ARC_32)
 * over THIS pool, by id, frozen as 3-2's draft pool stood on t-eng-w3 0060fbd26, where every toy bot passed (lureBots 6/6, w3Lure 6/6):
 * World 3's way down (W3_DOWN) and its first level bricks (W3_LEVEL then: the prowl floors and the climbs out). A brick added to W3_LEVEL
 * (box 3's roots and box 5's shelves each moved the toys deep, lureBots 3/6 and 2/6) can never reach it: the ids are written out here.
 * Played on DRAFT's stage slot (its config and LISTED entry, swapped for the toy's kit while it plays); w3Noise.test.ts's call toy reads
 * the same pool. PLANT: lureRow.test.ts (a brick added to the live W3_LEVEL, the toy's pool and roll unmoved).
 */
export const TOY_POOL: readonly string[] = [
  'w3-ledge', 'w3-drops', 'w3-walk',
  'w3-prowl-floor', 'w3-prowl-pair', 'w3-prowl-floor-dark', 'w3-prowl-pair-dark',
  'w3-prowl-climb', 'w3-prowl-climb-dark', 'w3-prowl-climb-high', 'w3-prowl-climb-high-dark',
];
/** World 3's kit with the toys' frozen pool (`world` the kit it is read from: the plant hands one with a brick added) */
export const toyBase = (world: () => WorldKit = w3World): WorldKit => {
  const k = world();
  const byId = new Map(k.manifest.sections.map((q) => [q.id, q]));
  const sections = TOY_POOL.map((id) => {
    const q = byId.get(id);
    if (!q) throw new Error(`the toys' frozen pool names ${id}, which World 3's kit no longer has`);
    return q;
  });
  return { ...k, manifest: { ...k.manifest, sections } };
};
