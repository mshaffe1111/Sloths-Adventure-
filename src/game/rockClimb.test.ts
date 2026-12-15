/**
 * THE ROCK CLIMB's broken top (ENG-42A P9; protoArt.ts rockTop, drawRockColumn): a World 4 climb is a column of the painted cliff with a
 * broken top that never reads as a flat ledge he could stand on: every tooth under the column's top, no two neighbours level, the two
 * sides lower than the teeth between them. The column itself: before/after stills (reference/qa-reports/ENG-42A/stills/p9-*).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { ROCK_CLIMB, rockTop } from './protoArt.ts';

test('the broken top is never flat: teeth at uneven depths, no level step, inside the cap', () => {
  for (let seed = 0; seed < 400; seed += 7) {
    const pts = rockTop(84, seed);
    assert.equal(pts.length, ROCK_CLIMB.teeth + 1);
    assert.equal(pts[0][0], 0);
    assert.equal(pts[pts.length - 1][0], 84);
    for (const [, d] of pts) assert.ok(d >= 6 && d < ROCK_CLIMB.cap, `seed ${seed}: a tooth inside the cap (${d})`);
    for (let i = 1; i < pts.length; i++) assert.ok(Math.abs(pts[i][1] - pts[i - 1][1]) >= 3, `seed ${seed}: teeth ${i - 1} and ${i} are level (a step to stand on)`);
    const depths = pts.map((p) => p[1]);
    assert.ok(Math.max(...depths) - Math.min(...depths) >= 12, `seed ${seed}: broken, not a flat top`);
  }
});
