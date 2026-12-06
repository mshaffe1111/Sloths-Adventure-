// R-165.661: 3-1's STAND-IN, by seedList.ts's contract (its header: a stage whose list is not in memory plays its stand-in, one listed seed
// whose proven plan is in the main script, so Play only ever builds a proven layout). 3-1 had none, and generateStage's listed path read
// the layout number as the seed while the list was away: a load held back past the app's wait (SEED_LIST_WAIT_MS) played a search roll
// off the list. Held here, with the page's side planted (the list comes only from its source, as in a browser): the stand-in is one of
// the list's own entries, packed as the list packs it; a load held back past SEED_LIST_WAIT_MS builds the stand-in on both settings,
// whatever the layout number, the very stage the list's entry builds; and once the list arrives, the next build draws from it again.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { PROVEN_INDEX } from './provenIndex.ts';
import { loadSeedList, packPlan, plantSeedListSource, provenList, provenSeeds, SEED_LIST_WAIT_MS, seedListSettled, seedListState, stageParts, standIn } from './seedList.ts';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';

const ID = '3-1';
const cfg = { ...generateAllLevels().find((l) => l.id === ID && !l.secret)!, unlocked: true };
const REAL = PROVEN_INDEX[ID].load;
type Built = Parameters<typeof stageParts>[0];
const build = (v: number, d: 'normal' | 'easy') => {
  setLayoutVariant(v);
  try { return generateStage(cfg, d) as unknown as Built; } finally { setLayoutVariant(null); }
};

test("3-1 has a stand-in, and it is one of its listed seeds, packed as the list packs it", async () => {
  const undo = plantSeedListSource(ID, REAL);
  try {
    assert.ok(await loadSeedList(ID));
    const s = standIn(ID);
    assert.ok(s, '3-1 has a stand-in (worlds/stageTable.ts)');
    const L = provenList(ID)!;
    const i = L.seeds.indexOf(s.seed);
    assert.ok(i >= 0, `the stand-in's seed ${s.seed} is on 3-1's list`);
    assert.equal(packPlan(s, [...L.dict]), L.plans[i], 'packed as the list packs it, the stand-in is the listed plan');
  } finally { undo(); }
});

test(`3-1: a list load held back past SEED_LIST_WAIT_MS (${SEED_LIST_WAIT_MS} ms) plays the stand-in, never a search roll off the list; the list still arrives behind it`, async () => {
  // (the listed builds of the stand-in's seed, from the real list, at its own layout number)
  let undo = plantSeedListSource(ID, REAL);
  assert.ok(await loadSeedList(ID));
  const s = standIn(ID)!;
  const at = provenSeeds(ID).indexOf(s.seed);
  const listed = { normal: stageParts(build(at, 'normal')), easy: stageParts(build(at, 'easy')) };
  undo();

  let release: (m: Awaited<ReturnType<typeof REAL>>) => void = () => {};
  undo = plantSeedListSource(ID, () => new Promise((r) => { release = r; }));
  try {
    const t0 = Date.now();
    assert.equal(await seedListSettled(ID), false, "the app's wait runs out with the load still on its way");
    assert.ok(Date.now() - t0 >= SEED_LIST_WAIT_MS - 50, `it waited the full ${SEED_LIST_WAIT_MS} ms`);
    assert.equal(seedListState(ID), 'loading');
    for (const d of ['normal', 'easy'] as const) {
      // (any layout number: a fresh play's is random; each builds the stand-in, by its proven plan, clean)
      for (const v of [1, 7, 123457]) {
        const st = build(v, d);
        assert.equal(st.gen2.seed, s.seed, `${d}, layout ${v}: the stand-in's roll, not a search roll from ${v}`);
        assert.deepEqual(st.gen2.errors ?? [], []);
      }
      assert.deepEqual(stageParts(build(at, d)), listed[d], `${d}: the stand-in's stage is the listed seed's stage`);
    }
    // (the list arrives behind it; the next build draws from it)
    release(await REAL());
    for (let i = 0; i < 50 && seedListState(ID) !== 'ready'; i++) await new Promise((r) => setTimeout(r, 20));
    assert.equal(seedListState(ID), 'ready');
    const other = provenSeeds(ID).findIndex((x) => x !== s.seed);
    assert.notEqual(build(other, 'normal').gen2.seed, s.seed, 'with the list in, a layout number draws its own listed seed');
  } finally { undo(); }
});
