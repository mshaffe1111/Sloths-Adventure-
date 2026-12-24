/** THE RISING TIDE's surges (risingTide.ts), kept from the old 6-8's test when its builder went (12-23) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { swell, TIDE } from './risingTide.ts';

test('the tide comes in surges that swell and ease smoothly and average out to its own rise (so the careful-player margins hold)', () => {
  for (const set of [TIDE.normal, TIDE.easy]) {
    let sum = 0, prev = swell(set, 0), jump = 0;
    const n = 600;
    for (let i = 0; i < n; i++) {
      const k = swell(set, (i / n) * set.surge.every);
      sum += k / n;
      jump = Math.max(jump, Math.abs(k - prev));
      prev = k;
    }
    assert.ok(Math.abs(sum - 1) < 1e-6, `average ${sum}`);
    assert.ok(swell(set, 0) > 1.6 && swell(set, set.surge.every / 2) < 0.4, 'a surge you can see');
    assert.ok(swell(set, set.surge.every / 2) > 0, 'still rising between them');
    assert.ok(jump < 0.05, 'never a jerk');
  }
});
