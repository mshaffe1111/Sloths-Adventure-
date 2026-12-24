/**
 * A CHILD'S THUMB IN OPEN WATER (ENG-SWIM; tools/inspect/poorThumb.ts), through the game's real touch chain: late, wobbling, letting go at
 * random, never doing anything on purpose to get out. In clear water it never costs a life, never holds him more than 3 s with the thumb
 * asking and no headway, and brings him to the far bank. (Its own file: touchRig.ts runs on a clock of its own.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { onToy, poorRun } from '../../tools/inspect/poorThumb.ts';
import { MUD_TOY, SWIM_TOY, TWO_WATERS_TOY } from './direct/swimHarness.ts';

for (const [toy, across] of [[SWIM_TOY, true], [MUD_TOY, true], [TWO_WATERS_TOY, false]] as const) test(`${toy}: a poor thumb is never stuck and never drowns in clear water`, () => {
  onToy(toy, () => {
    for (const setting of ['normal', 'easy'] as const) for (const seed of [1, 2, 7]) {
      const r = poorRun(toy, setting, seed, across ? 150 : 40);
      assert.equal(r.clearLives, 0, `${setting} ${seed}: a life in clear water`);
      assert.ok(r.stuck <= 3, `${setting} ${seed}: ${r.stuck} s with no headway at x ${r.stuckAt}`);
      if (across) assert.equal(r.end, 'shrine', `${setting} ${seed}: never got there`);
    }
  });
});
