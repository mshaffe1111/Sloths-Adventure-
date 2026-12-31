/**
 * What a hit on a guardian who is still fought says (6-10, 10-10). The old fights' other promises went with them (0.10.32): that every blow is seen coming, that a body hurts nobody and Dot's first word
 * stands long enough are asked of each guardian now by guardianAll.test.ts and guardianFair.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hitLabel, hitsLeft } from './bossHits.ts';

test('the hit pop says what came off the bar: half a hit, one, or two', () => {
  // Venom: 12 hit points, 6 segments (2 a segment). A jab (1) from full takes half, the next one a whole segment
  assert.equal(hitsLeft(12, 12, 6), 6);
  assert.equal(hitsLeft(11, 12, 6), 6);
  assert.equal(hitsLeft(10, 12, 6), 5);
  assert.equal(hitLabel(6, 6, false, 100), '½ hit');
  assert.equal(hitLabel(6, 5, false, 100), '1 hit');
  // a hook on a stunned boss (3) can take two at once: it says so
  assert.equal(hitsLeft(3, 12, 6) - hitsLeft(0, 12, 6), 2);
  assert.equal(hitLabel(2, 0, true, 100), '2 hits');
});
