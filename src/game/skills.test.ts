import './headlessDom.ts'; // (a page: the stages asked are the ones played, 4-D and 5-M among them)
import test from 'node:test';
import assert from 'node:assert/strict';
import { lastStageBefore, missionOf, skillsFrom, skillGuaranteedAt, newlyLearned, SKILLS } from './skills.ts';
import { generateAllLevels } from './worldsData.ts';
import { DOT_STAGE_ID, MEECA_STAGE_ID } from './extraStages.ts';
import { LANTERN_STAGE_ID } from './w8Lantern.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { validateAsJudged, validateStage } from './levelCheck.ts';

test('missionOf puts stages in game order', () => {
  assert.equal(missionOf('1-1'), 1);
  assert.equal(missionOf('1-3'), 3);
  assert.equal(missionOf('2-5'), 15);
  assert.equal(missionOf('nonsense'), 0);
});

test('skills come from cleared stages only', () => {
  assert.equal(skillsFrom(() => false).size, 0);
  assert.ok(skillsFrom((id) => id === '1-3').has('shimmy'));
  assert.ok(!skillsFrom((id) => id === '1-2').has('shimmy'));
});

test('a skill is guaranteed only from its required stage on, which is after the stage that teaches it', () => {
  for (const s of SKILLS) {
    assert.ok(missionOf(s.requiredFromStage) > missionOf(s.unlockedBy), `${s.id}: required stage comes after the teacher`);
    assert.equal(skillGuaranteedAt(s.id, missionOf(s.requiredFromStage) - 1), false);
    assert.equal(skillGuaranteedAt(s.id, missionOf(s.requiredFromStage)), true);
  }
});

test('newlyLearned fires once, on the teaching stage', () => {
  assert.equal(newlyLearned('1-3', new Set()).length, 1);
  assert.equal(newlyLearned('1-3', new Set(['shimmy'])).length, 0);
  assert.equal(newlyLearned('1-2', new Set()).length, 0);
});

test('no stage needs a rope before the skill is guaranteed, and every stage stays beatable', () => {
  let ropes = 0;
  for (const lvl of generateAllLevels()) {
    for (const variant of [0, 1, 2, 3]) {
      setLayoutVariant(variant);
      const stage = generateStage(lvl);
      const at = missionOf(lvl.id);
      for (const r of stage.ropes ?? []) {
        ropes++;
        if (!skillGuaranteedAt('shimmy', at)) assert.ok(!r.required, `${lvl.id} v${variant}: rope required before the skill is taught`);
      }
      // (Dot's flight has no floor, Meeca's walk ends at a tree, and 8-4's light is the jar he carries: each is judged in its own test, dotFlightStage, meecaStage and lantern)
      if (lvl.id === DOT_STAGE_ID || lvl.id === MEECA_STAGE_ID || lvl.id === LANTERN_STAGE_ID) continue;
      const res = validateAsJudged(stage); // (1-1 on its flown arcs: INT-1-1)
      assert.equal(res.ok, true, `${lvl.id} v${variant}: ${res.errors.slice(0, 3).join('; ')}`);
    }
  }
  setLayoutVariant(null);
  assert.ok(ropes > 0, 'ropes do appear somewhere');
});

test('the validator refuses a required rope in a stage entered before the skill is taught', () => {
  const lvl = generateAllLevels().find((l) => l.id === '1-2')!;
  const stage = generateStage(lvl);
  const p = stage.platforms.filter((q) => !q.broken);
  const a = p[1];
  const b = p[2];
  stage.ropes = [{ id: 999, x0: a.x + a.width - 40, x1: b.x + 40, y: Math.min(a.y, b.y) - 146, required: true } as never];
  const res = validateStage(stage);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /rope #999/.test(e)), res.errors.join('; '));
});

test('Leaf Glide is taught by 4-1 (when the ledge gives way) and needed from 4-2 (First Glide, DIRECT-42; it was 4-7 The Long Drop)', () => {
  assert.ok(skillsFrom((id) => id === '4-1').has('glide'));
  assert.ok(!skillsFrom((id) => id === '1-5' || id === '3-10').has('glide'));
  assert.equal(newlyLearned('4-1', new Set(['shimmy'])).map((s) => s.id).join(), 'glide');
  assert.equal(skillGuaranteedAt('glide', 31), false);
  assert.equal(skillGuaranteedAt('glide', 32), true);
});

test('lastStageBefore: the last stage before each skill may be required, moving with its requiredFromStage (no stage of its own)', () => {
  for (const s of SKILLS) {
    const at = lastStageBefore(s.id);
    const m = (at.worldIndex - 1) * 10 + at.miniIndex;
    assert.equal(m, missionOf(s.requiredFromStage) - 1, `${s.id}: the stage before ${s.requiredFromStage}`);
    assert.ok(!skillGuaranteedAt(s.id, m) && skillGuaranteedAt(s.id, m + 1), `${s.id}: not yet needed there, needed the stage after`);
    assert.ok(at.miniIndex >= 1 && at.miniIndex <= 10, `${s.id}: a real place in its world`);
  }
});
