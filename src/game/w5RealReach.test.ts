/**
 * World 5 played in the real engine (realReach.ts), as World 4 is (w4RealReach.test.ts): every collectible is picked up by the engine
 * itself, the shrine is reached, every ledge the level check counts on is stood on, and from every place he gets to there is a way on
 * (no trap). The silk, the chairs' tug, the cakes and the spiders all run as they do in play (the harness keeps him from being hurt).
 *
 * By default each stage is played on its first layout roll (w5RealReachHarness.ts: the checker, and how to pick stages and rolls).
 * This file plays Normal; w5RealReachEasy.test.ts plays Easy.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { problemsOf, SEEDS, STAGES } from './w5RealReachHarness.ts';

for (const id of STAGES) {
  test(`${id} in the real engine: everything picked up, the shrine reached, nowhere he is stranded`, () => {
    assert.deepEqual(problemsOf(id, SEEDS), []);
  });
}

// (the ground past the shrine is let off only while it is bare: a pickup planted there turns the check red, the pickup and its floor both)
test('5-1: a petal planted on the ground past the shrine is caught', () => {
  const got = problemsOf('5-1', [1], (st) => {
    const past = st.platforms.filter((p) => p.x > st.exitTotemX).sort((a, b) => a.x - b.x)[0];
    assert.ok(past, 'no ground past the shrine');
    return { x: past.x + 300, y: past.y - 34 };
  });
  assert.equal(got.length, 2, got.join('; '));
  assert.match(got[0], /flower #990001 .* is never picked up/);
  assert.match(got[1], /the level check reaches platform \d+ .*, the engine never does/);
  console.log(got.join('\n'));
});
