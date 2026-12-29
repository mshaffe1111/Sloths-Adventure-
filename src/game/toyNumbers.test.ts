/**
 * NO TWO TOYS WEAR ONE NUMBER (ENG-W6MUD, 12-26). A toy is found by its number, and the first one there wins: 8-10's gray toy came in with 8-7's number, 8-2's with 8-6's, and eleven tests of 8-7 played
 * on a Monarch's stage without a word. Nor is a toy's number a level's of the game.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toyNumbers } from './threadFixtureStage.ts';
import { generateAllLevels } from './worldsData.ts';

const twice = (ids: readonly string[]): string[] => ids.filter((id, i) => ids.indexOf(id) !== i);
test('every toy has a number of its own, and none is a level of the game', () => {
  const ids = toyNumbers(), game = new Set(generateAllLevels().map((l) => l.id)); assert.ok(ids.length > 50, `${ids.length} toys`);
  assert.deepEqual(twice(ids), []); assert.deepEqual(ids.filter((id) => game.has(id)), []);
  assert.deepEqual(twice([...ids, ids[3]]), [ids[3]], 'planted: one number given twice is seen');
});
