/**
 * The dark's toy row (darkHarness.ts) proved: on the landing base it rolls EXACTLY the real 3-1 draft (every platform, zone and light,
 * rolls 1-6, both settings), so the dark tests moved onto it keep their pins unchanged; it holds no section the frozen pool lacks; and
 * onDarkToy puts the real row back after, a throw too.
 */
import '../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK_SECTIONS, DRAFT, darkKit, onDarkToy, toy } from './darkHarness.ts';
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
