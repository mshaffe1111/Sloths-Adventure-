/**
 * The dark's toy row (darkHarness.ts) proved: on the landing base it rolls EXACTLY the real 3-1 draft (every platform, zone and light,
 * rolls 1-6, both settings), so the dark tests moved onto it keep their pins unchanged; it holds no section the frozen pool lacks; and
 * onDarkToy puts the real row back after, a throw too.
 */
import '../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK_SECTIONS, DRAFT, darkKit, onDarkToy, toy, toyGuard } from './darkHarness.ts';
import { kitLib31 } from './worlds/w3.ts';
import { LISTED } from './listed.ts';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';

const roll = (seed: number, d: 'normal' | 'easy') => {
  setLayoutVariant(seed);
  try {
    const st = generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true }, d);
    return JSON.stringify({ p: st.platforms.map((q) => [q.x, q.y, q.width, q.height]), z: st.zones ?? [], s: [st.spawnX, st.spawnY, st.exitTotemX, st.exitTotemY] });
  } finally {
    setLayoutVariant(null);
  }
};

test("the dark's toy row rolls what 3-1's draft rolls on the landing base (rolls 1-6, both settings): the moved tests' pins hold", async () => {
  const real = LISTED[DRAFT];
  assert.notEqual(real, toy, 'outside onDarkToy the listed row is the real draft');
  const ids = darkKit().manifest.sections.map((s) => s.id);
  assert.deepEqual(ids, DARK_SECTIONS.map((s) => s.id), 'the toy pool is the frozen one, in its order');
  assert.deepEqual(darkKit().manifest.tips, {}, 'the toy says no kit tips');
  for (let seed = 1; seed <= 6; seed++) for (const d of ['normal', 'easy'] as const) {
    const want = roll(seed, d);
    const got = await onDarkToy(() => roll(seed, d));
    assert.equal(got, want, `seed ${seed} ${d}: the toy rolls the draft's stage`);
  }
  await assert.rejects(onDarkToy(() => { throw new Error('planted'); }), /planted/);
  assert.equal(LISTED[DRAFT], real, 'the real row is back after a throw');
});

// (KIT-W3a-y, TAIL-DARKSLOW's find: the toy kept 3-1's graph over its frozen pool and its rolls never finished on the kit head)
test("the dark's toy freezes graphs too: none, so a toy roll builds in seconds on a kit with a graph; PLANT: a graph kept is refused by name", async () => {
  const withGraph = kitLib31();
  assert.ok((withGraph.manifest.graphs?.list ?? []).length > 0, "the plant's kit (3-1's row kit, kitLib31) carries a graph");
  assert.equal(darkKit().manifest.graphs, undefined, 'the toy carries no graph');
  // (PLANT: the toy with 3-1's graph kept: the guard refuses it before any roll, never a hang)
  const planted = { ...withGraph, manifest: { ...withGraph.manifest, sections: [...DARK_SECTIONS], tips: {} } };
  assert.throws(() => toyGuard(planted), /dark toy: the frozen pool carries a graph it was never built to fill \(w3-31-arc\)/);
  const t0 = Date.now();
  const got = await onDarkToy(() => roll(1, 'normal'));
  const s = (Date.now() - t0) / 1000;
  console.log(`DARKTOY counts: toy roll 1 normal built in ${s.toFixed(1)} s, ${JSON.parse(got).p.length} platforms (engine tip 6.0 s; 240 s+ with the graph)`);
  assert.ok(s < 60, `a toy roll builds in seconds: ${s.toFixed(1)} s`);
});
