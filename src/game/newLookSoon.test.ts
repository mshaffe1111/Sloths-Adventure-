import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW_LOOK_SOON, newLookSoon } from './newLookSoon.ts';

test('the "New look coming soon" tag is on World 10 only, from the list each rebuild trims (World 8 rebuilt, 2026-10-31; World 9 with 9-10, 12-30)', () => {
  assert.deepEqual([...NEW_LOOK_SOON], [10]);
  for (let w = 1; w <= 10; w++) assert.equal(newLookSoon(w), w >= 10, `World ${w}`);
});

test('UI-20: the store build never shows the tag', () => {
  for (let w = 1; w <= 10; w++) assert.equal(newLookSoon(w, true), false, `World ${w}`);
  assert.equal(newLookSoon(10, false), true);
});
