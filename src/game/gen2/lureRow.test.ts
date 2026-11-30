/**
 * THE TOYS' OWN FROZEN ROW (R-165.628's follow-up, the lead's ruling (a); KIT-W3b-f): lureHarness.ts toyBase / TOY_POOL. The call toy,
 * the bait toy (lureHarness) and w3Noise.test.ts's toys roll from World 3's kit over a pool written out by id (3-2's draft pool as it
 * stood on t-eng-w3 0060fbd26, where every toy bot passed), so a brick added to W3_LEVEL can never move them.
 * PLANT: a World 3 kit with a level brick ADDED to its live pool (a copy of the stone shelves under a new id, for 3-2) -> the live pool
 * holds the brick (the pool the old harness read, LISTED's kit, would roll it) while the toy's pool is the same ids and its roll the same
 * stage, platform for platform and animal for animal.
 */
import '../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildGen2Stage } from './pipeline.ts';
import { cfg, kitOf, section, TOY_POOL, toyBase } from './lureHarness.ts';
import { W3_FLOATS, W3_LEVEL, w3Shelves, w3World } from './worlds/w3.ts';
import { W3_BRICK_KIND } from './worlds/w3LevelBricks.ts';
import type { WorldKit } from './types.ts';

const PLANTED = 'plant-added-brick';
/** World 3's kit with one more level brick in its live pool, as a new brick lands in W3_LEVEL */
const plantedWorld = (): WorldKit => {
  const k = w3World();
  return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections, { ...w3Shelves, id: PLANTED, maxPerStage: 4 }] } };
};
const ids = (k: WorldKit) => k.manifest.sections.map((q) => q.id);
const shape = (st: ReturnType<typeof buildGen2Stage>) => JSON.stringify({
  p: st.platforms.map((p) => [Math.round(p.x), Math.round(p.y), Math.round(p.width)]),
  e: st.enemies.map((e) => [e.type, Math.round(e.x), Math.round(e.y)]),
  s: st.gen2.sections.map((q) => q.template),
});

test("the toys' pool is TOY_POOL exactly, by id: none of the bricks that joined W3_LEVEL after 0060fbd26 (the shelves, the shared bounce and shaped-climb bricks)", () => {
  assert.deepEqual(ids(toyBase()), [...TOY_POOL]);
  const late = [...W3_FLOATS.map((q) => q.id), ...W3_BRICK_KIND.keys()];
  assert.deepEqual(late.filter((id) => TOY_POOL.includes(id)), []);
  assert.ok(W3_LEVEL.some((q) => !TOY_POOL.includes(q.id)), 'W3_LEVEL has grown past the frozen pool (the case the row is for)');
});

test("PLANT: a brick added to World 3's live pool -> the live pool rolls it, the toy's pool and roll are unmoved (seeds 1-4, Normal)", () => {
  assert.ok(ids(plantedWorld()).includes(PLANTED), 'the plant reached the live pool');
  assert.deepEqual(ids(toyBase(plantedWorld)), [...TOY_POOL], 'the toy pool took the added brick');
  // (the red side: the same toy over the LIVE pool, as the harness read it before the frozen row, moves on some seed)
  const base = kitOf();
  const live: WorldKit = { ...base, manifest: { ...base.manifest, sections: [...plantedWorld().manifest.sections, section] } };
  // (a roll that cannot finish is read by its message: the toy's must fail the same way with the brick added, or not at all)
  const rolled = (kit: WorldKit, seed: number) => { try { return shape(buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' })); } catch (e) { return `threw: ${(e as Error).message}`; } };
  let moved = 0;
  for (const seed of [1, 2, 3, 4]) {
    const was = rolled(kitOf(), seed);
    assert.equal(rolled(kitOf(undefined, plantedWorld), seed), was, `seed ${seed}: the toy's roll moved when a brick was added to the live pool`);
    if (rolled(live, seed) !== was) moved++;
  }
  assert.ok(moved > 0, 'the live pool with the added brick moved no roll: the plant did not bite');
});

test("PLANT (the lead's ruling 11-30, data not ids): a SOCKET change to a shared brick in the live pool (w3-ledge's sockets emptied) -> the toy's pool is the frozen data and its roll unmoved (seeds 1-4, Normal)", () => {
  const changed = (): WorldKit => {
    const k = w3World();
    return { ...k, manifest: { ...k.manifest, sections: k.manifest.sections.map((q) => (q.id === 'w3-ledge' ? { ...q, sockets: [] } : q)) } };
  };
  assert.ok(changed().manifest.sections.some((q) => q.id === 'w3-ledge' && q.sockets.length === 0), 'the plant reached the live pool');
  assert.ok(toyBase(changed).manifest.sections.find((q) => q.id === 'w3-ledge')!.sockets.length > 0, "the toy's w3-ledge took the live socket change");
  const rolled = (kit: WorldKit, seed: number) => { try { return shape(buildGen2Stage({ config: cfg, kit, seed, difficulty: 'normal' })); } catch (e) { return `threw: ${(e as Error).message}`; } };
  for (const seed of [1, 2, 3, 4]) assert.equal(rolled(kitOf(undefined, changed), seed), rolled(kitOf(), seed), `seed ${seed}: the toy's roll moved with a live socket change`);
});
