/**
 * ENG-36H: Dot's "That's all of them! The sanctuary's open." (dotLinesData goal.done) is said only when the goal is everything the stage
 * hides for it. A stage that hides more things than its goal (fern things: 3-6 asks any two of its five) says nothing at the goal; a
 * stage whose goal is all it hides (a World 3 hunt with its relics, every quota stage without fern things) says it exactly as before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalDoneSaid } from './goals.ts';
import { GameEngine } from './engine.ts';

test('goal.done: said at the goal when the goal is all the stage hides, never when it hides more', () => {
  // (as before: a count of 2 or more, at or past it, on a stage that says nothing of what it hides)
  assert.equal(goalDoneSaid(1, 2), false);
  assert.equal(goalDoneSaid(2, 2), true);
  assert.equal(goalDoneSaid(4, 4), true);
  assert.equal(goalDoneSaid(1, 1), false);
  // (a World 3 hunt whose goal is all its relics: the same)
  assert.equal(goalDoneSaid(4, 4, 4), true);
  // (a fern-things stage hiding more than its goal: 2 of 5, nothing at the goal, nor after it)
  assert.equal(goalDoneSaid(2, 2, 5), false);
  assert.equal(goalDoneSaid(5, 2, 5), false);
});

test("the engine says what a stage hides for its goal: its right search ferns, else nothing (the goal's count is all)", () => {
  const e = Object.create(GameEngine.prototype) as { currentStage: unknown; goalHides(): number | undefined };
  e.currentStage = { searchFerns: [{ holds: 'thing' }, { holds: 'wrong' }, { holds: 'thing' }, { holds: 'rude' }, { holds: 'thing' }, { holds: 'thing' }, { holds: 'thing' }] };
  assert.equal(e.goalHides(), 5);
  e.currentStage = { collectibles: [] };
  assert.equal(e.goalHides(), undefined);
  e.currentStage = { searchFerns: [{ holds: 'wrong' }] };
  assert.equal(e.goalHides(), undefined);
});
