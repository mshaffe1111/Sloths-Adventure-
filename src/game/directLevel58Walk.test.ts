/**
 * 5-8's silent walk (direct/level58.ts, beat 9), crossed 384 times: from four places before the last bank's lip, at every rhythm of jumps, half
 * of them turning back. Nobody can fall off it. levels.test.ts spares this stretch a flag on a dozen crossings a setting; here is the whole set
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { putBacks, type Crossing } from './direct/crossHarness.ts';
import { MARKS_58 } from './direct/level58.ts';

const ALL: Crossing[] = [0, 9, 14, 20, 31, 47].flatMap((every) => [0, 5, 8, 12].flatMap((second) => [false, true].map((back) => ({ every, second, back }))));
for (const s of ['normal', 'easy'] as const) test(`nobody can fall off the silent walk, however he jumps on it (${s}, 192 crossings)`, () => {
  for (const lead of [700, 340, 120, 20]) assert.deepEqual(putBacks('5-8', s, MARKS_58[s].lip - lead, MARKS_58[s].lip + 1850, ALL), [], `${s}, from ${lead} px before the lip`);
});
