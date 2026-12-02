/**
 * The dark's toy row (darkHarness.ts) proved: on the landing base it rolls EXACTLY the real 3-1 draft (every platform, zone and light,
 * rolls 1-6, both settings), so the dark tests moved onto it keep their pins unchanged; it holds no section the frozen pool lacks; and
 * onDarkToy puts the real row back after, a throw too.
 */
import '../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DARK_SECTIONS, DRAFT, darkKit, onDarkToy, toy, toyGuard } from './darkHarness.ts';
import { kitLib31, W3_DOWN, W3_LEVEL } from './worlds/w3.ts';
import type { Socket } from './types.ts';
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

/** 3-1's draft rolls 1-6 on the landing base: sha256 of roll()'s JSON, first 16 hex.
 *  A landing that moves the pipeline's clock re-rolls the toy (the harness header): it re-pins every roll-pinned dark test BY PROPERTY
 *  (D151) and writes these 12 from its own base's draft in the same commit, never to clear a red.
 *  KIT-W3a-ao (12-02): REWRITTEN from the landed World 3 line c8a6ee28d's draft. What moved them (bisected on the kit's first-parent
 *  history from the pin's own commit ab7069797, where seed 1 normal still rolled 2fd3ad18cb14453f): 1f9d31163, the merge of main 0.10.5
 *  into the World 3 line (t-eng-main31 401f4fca2: main's pipeline.ts and tower.ts), the pipeline's clock; 47310da7f before it rolls the
 *  old pin. On c8a6ee28d the toy is still the draft's twin (its darkHarness.test compares the two live: '# tests 1 # pass 1 # fail 0'),
 *  and its draft's 12 equal the toy's 12 on the merge 3c2afb81e, 12 of 12 (reference/qa-reports/KIT-W3a-ao/logs/fp12-*.txt). The line
 *  re-pinned the roll-pinned dark tests by shape on its own lane (darkBots lipRun15, aheadToy, walledCatches, walledKid). Was (0060fbd26):
 *  '1 normal' 2fd3ad18cb14453f ... '6 easy' 63a46a73dc56d69c */
const LANDING_BASE_ROLLS: Record<string, string> = {
  '1 normal': 'adbcc1e76f6754f3', '1 easy': 'df81a7c36ca95195', '2 normal': '05d652ef0641b3e5', '2 easy': 'e8361982636597a4',
  '3 normal': 'cb3cd5a3f3a3c99a', '3 easy': '58bd77b398c77c53', '4 normal': 'e8fcb71b38c6cc2e', '4 easy': '0aea5b57e794b433',
  '5 normal': 'f81a4c7e4ec476a4', '5 easy': 'b77cebb9aa25c478', '6 normal': '573a76471701c7e4', '6 easy': 'c9220326dba10db7',
};

test("the dark's toy row rolls what 3-1's draft rolls on the landing base (rolls 1-6, both settings): the moved tests' pins hold", async () => {
  const real = LISTED[DRAFT];
  assert.notEqual(real, toy, 'outside onDarkToy the listed row is the real draft');
  const ids = darkKit().manifest.sections.map((s) => s.id);
  assert.deepEqual(ids, DARK_SECTIONS.map((s) => s.id), 'the toy pool is the frozen one, in its order');
  assert.deepEqual(darkKit().manifest.tips, {}, 'the toy says no kit tips');
  // (KIT-W3a-ad: against the landing base's draft, held as fingerprints: the live draft rolls 3-1's own string since kitLib31 (box n),
  //  so it is no longer the toy's twin. PLANT: the pool imported live (darkHarness on 462ba590b) differs on 12 of 12; frozen: 12 of 12)
  for (let seed = 1; seed <= 6; seed++) for (const d of ['normal', 'easy'] as const) {
    const got = createHash('sha256').update(await onDarkToy(() => roll(seed, d))).digest('hex').slice(0, 16);
    assert.equal(got, LANDING_BASE_ROLLS[`${seed} ${d}`], `seed ${seed} ${d}: the toy rolls the draft's stage on the landing base`);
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

// (KIT-W3a-ad, the lead's plant on the freeze: 3-1's dark ends on the shared w3-ledge/w3-walk moved every toy roll while the pool was read live)
test("the toy's pool is frozen DATA: a change to a shared brick's sockets in the live pool leaves the toy's rolls identical; PLANT: the pool read live (the old harness) rolls a different stage", async () => {
  const real = LISTED[DRAFT];
  const before = await onDarkToy(() => roll(1, 'normal'));
  const ledge = W3_DOWN.find((s) => s.id === 'w3-ledge')! as { sockets: Socket[] };
  const kept = ledge.sockets;
  ledge.sockets = [];
  try {
    assert.equal(await onDarkToy(() => roll(1, 'normal')), before, "frozen: the toy's roll 1 is the same after the live w3-ledge lost its sockets");
    // (PLANT: the old harness, its pool read live from w3.ts)
    const live = { ...toy, kit: () => { const k = darkKit(); return { ...k, manifest: { ...k.manifest, sections: [...W3_DOWN, ...W3_LEVEL] } }; } };
    LISTED[DRAFT] = live;
    try {
      assert.notEqual(roll(1, 'normal'), before, 'read live, the same change moves roll 1');
    } finally {
      LISTED[DRAFT] = real;
    }
  } finally {
    ledge.sockets = kept;
  }
  assert.equal(LISTED[DRAFT], real, 'the real row is back');
});
