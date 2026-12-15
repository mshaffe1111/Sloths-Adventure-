/**
 * THE LEAF IN A HAND-MADE LEVEL (ENG-42A P2; direct/leafHarness.ts, 4-85): leaf gaps over soft moss hollows, laid by a direct level from the
 * rows it already has (floors, a hollow's floor, a climb), on both settings:
 *   - the level check passes it where a stage may need the leaf (the toy's place, mini 9: skills.ts skillGuaranteedAt), and FAILS it
 *     where a stage may not (mini 1, 4-1: before 4-2, where the leaf is first required since DIRECT-42): the wider
 *     gaps need the leaf;
 *   - the first gap a double jump crosses (the step-off), the second only the leaf, the third a double jump and the leaf, each far side
 *     lower, on Easy narrower but still the leaf's;
 *   - every hollow is soft: its floor under the gap, deep under the far side (no jump out forward), with a climb back up its near wall.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { reachGlide, reachJump } from './physics.ts';
import { LEAF_ROW, LEAF_TOY, leafGaps, leafToyLayout } from './direct/leafHarness.ts';

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the leaf toy passes the level check with the leaf, and fails without it`, () => {
    setDifficulty(s);
    const cfg = threadFixtureLevel(LEAF_TOY);
    assert.deepEqual(validateStage(layDirect(cfg, leafToyLayout(s), s)).errors, []);
    const without = validateStage(layDirect({ ...cfg, miniIndex: 1 }, leafToyLayout(s), s));
    assert.ok(without.errors.some((e) => /exit platform .* not reachable/.test(e)), `${s}: without the leaf the exit is out of reach: ${JSON.stringify(without.errors)}`);
    setDifficulty('normal');
  });

  test(`${s}: a step-off, a wider one, a real gap: each by its own move`, () => {
    const [a, b, c] = leafGaps(s).map((g) => ({ w: g.x1 - g.x0, dy: g.far - g.near }));
    assert.ok(a.w < reachJump(-a.dy, true), 'the step-off: a double jump crosses it');
    assert.ok(b.w > reachJump(-b.dy, true) && b.w < reachGlide(-b.dy, false), 'the wider one: past any jump, a jump and the leaf');
    assert.ok(c.w > reachGlide(-c.dy, false) && c.w < reachGlide(-c.dy, true), 'the real gap: a double jump and the leaf');
  });
}

test('every hollow is soft: under its gap, deeper than a double jump up to the far side, a climb back up its near wall', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(LEAF_TOY), leafToyLayout(s), s);
    for (const g of leafGaps(s)) {
      const floor = st.platforms.find((p) => p.x === g.x0 && p.x + p.width === g.x1);
      assert.ok(floor && floor.y === g.hollow, `${s}: the hollow under ${g.x0}..${g.x1}`);
      assert.equal(reachJump(g.hollow - g.far, true), -1, `${s}: no jump out of the hollow onto the far side`);
      assert.ok(st.vines.some((v) => v.x === g.x0 + LEAF_ROW.vineIn && v.topY === g.near && v.bottomY === g.hollow), `${s}: the climb back up at ${g.x0}`);
    }
  }
});
