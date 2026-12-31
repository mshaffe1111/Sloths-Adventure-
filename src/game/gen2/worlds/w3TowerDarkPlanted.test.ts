/**
 * THE DOWN TOWER OF WORLD 3, w3-still-dark's two planted faults: the check of w3TowerDark.test.ts goes red, on every seed x both, when the stillness is not taught. Cut out of it by whole tests, not a word of one
 * changed (REL-52, 12-30: the two files together took 35 minutes, and one part of GitHub's run waited for them).
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { W3_DOWN_TOWER, W3_LESSON, w3StillDark } from './w3.ts';
import { SEEDS, BOTH } from './w3TowerHarness.ts';
import { stillTeachMisses } from './w3TowerDarkHarness.ts';

test('PLANTED: the stillness key out of the brief -> n1 is laid back as a practise (the check goes red)', () => {
  const misses = stillTeachMisses(W3_DOWN_TOWER, 'nokey', []);
  assert.ok(misses.length === SEEDS.length * BOTH.length && misses.every((l) => /: P\S* /.test(l)), `n1 laid as practise on every roll: ${misses.join('; ')}`);
});

test("PLANTED: w3-still-dark's teaches removed -> no section teaches the stillness, n1 is no teach of it (the check goes red)", () => {
  const planted = W3_DOWN_TOWER.map((t) => (t === w3StillDark ? { ...t, teaches: undefined } : t));
  const misses = stillTeachMisses(planted, 'noteach', [W3_LESSON.still]);
  assert.equal(misses.length, SEEDS.length * BOTH.length, `every roll misses: ${misses.join('; ')}`);
});
