/**
 * World 5 played in the real engine on EASY (ENG-W5D; the lead, 12-22: until now this search played only Normal): the same checker as
 * w5RealReach.test.ts (w5RealReachHarness.ts), every collectible picked up, the shrine reached, nowhere he is stranded. A file of its own,
 * so the two settings run side by side in CI.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { problemsOf, SEEDS, STAGES } from './w5RealReachHarness.ts';
import { setDifficulty, type Difficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';

const on = <T>(s: Difficulty, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };

for (const id of STAGES) {
  test(`${id} on Easy in the real engine: everything picked up, the shrine reached, nowhere he is stranded`, () => {
    // (it is Easy's own level that is played, never Normal's twice: Easy lays more hearts on every one; 5-5 keeps Normal's ground)
    const laid = (s: Difficulty) => on(s, () => JSON.stringify(new RealPlay(id, 1).stage.collectibles.map((c) => [c.type, c.x, c.y])));
    assert.notEqual(laid('easy'), laid('normal'), 'the same pickups as Normal: this is not Easy\'s level');
    assert.deepEqual(on('easy', () => problemsOf(id, SEEDS)), []);
  });
}

test('5-2 on Easy: a petal planted out of his reach is caught', () => {
  const got = on('easy', () => problemsOf('5-2', [1], (st) => ({ x: st.spawnX + 300, y: st.spawnY - 900 })));
  assert.equal(got.length, 1, got.join('; '));
  assert.match(got[0], /flower #990001 .* is never picked up/);
});
