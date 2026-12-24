/**
 * THE REAL-REACH SEARCH'S LESSONS FOR WORLD 5'S SECOND HALF (ENG-W5D, 12-22; realReach.ts REACH_W5): each one planted off, and the level it was
 * learned on is RED: what lies past that piece is never got to. With all of them on, w5RealReach.test.ts and w5RealReachEasy.test.ts play
 * every World 5 level whole.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { REACH_W5, RealReach } from './realReach.ts';
import { setDifficulty } from './difficulty.ts';
import { build59 } from './direct/level59.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { problemsOf } from './w5RealReachHarness.ts';

const STOPS: ReadonlyArray<readonly [keyof typeof REACH_W5, string, string]> = [
  ['pot', '5-5', 'the shrine'], ['tug', '5-6', 'the shrine'], ['rail', '5-6', 'the shrine'], ['creep', '5-6', 'a find'], ['note', '5-7', 'a find'],
  ['moon', '5-8', 'the shrine'], ['rooms', '5-9', 'the shrine'],
];
for (const [piece, id, what] of STOPS) test(`planted: '${piece}' off, and ${id} is RED: ${what} is never got to`, (t) => {
  setDifficulty('normal');
  REACH_W5[piece] = false;
  // (5-9 with each room's floors its own: since they are laid as one floor from door to door, 12-22, the search gets from room to room along it, the lesson
  //  off or on)
  const was = DIRECT_LEVELS[id];
  if (piece === 'rooms') DIRECT_LEVELS[id] = { ...was, layouts: [{ normal: build59('normal', undefined, false).layout, easy: build59('easy', undefined, false).layout }] };
  try {
    const r = new RealReach(id, 1, { traps: false }).search();
    t.diagnostic(`shrine ${r.exitReached}, missed ${r.missed.map((c) => `${c.type}@${Math.round(c.x)}`).slice(0, 4).join(' ')}`);
    if (what === 'the shrine') assert.equal(r.exitReached, false);
    else assert.deepEqual(r.missed.map((c) => c.type), ['find']);
  } finally {
    REACH_W5[piece] = true;
    DIRECT_LEVELS[id] = was;
  }
});

test("planted: 'whole' off, and 5-7 is RED: a crumbling step an earlier try broke is never stood on", () => {
  setDifficulty('normal');
  REACH_W5.whole = false;
  try {
    const got = problemsOf('5-7', [1]);
    assert.ok(got.length > 0 && got.every((q) => /the level check reaches platform \d+ .*, the engine never does/.test(q)), got.join('; '));
  } finally {
    REACH_W5.whole = true;
  }
});
