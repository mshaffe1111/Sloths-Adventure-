/**
 * ONE REMAKE A FRAME (remake.ts; REL-51, 12-23): the turn is given once a frame, a picture painted because it was not there takes it, and nobody waits where no frame is ever begun.
 *   npx tsx --test src/game/remake.test.ts
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { myTurn, newFrame, noFrames, turnTaken } from './remake.ts';

test('one turn a frame; outside a frame always yes', () => {
  noFrames();
  assert.deepEqual([myTurn(), myTurn()], [true, true], 'a tool that draws without frames');
  newFrame();
  assert.deepEqual([myTurn(), myTurn(), myTurn()], [true, false, false]);
  newFrame();
  turnTaken();
  assert.equal(myTurn(), false, 'something missing was painted in this one');
  newFrame();
  assert.equal(myTurn(), true);
  noFrames();
});

test("the game's frame begins in engine.ts render, before anything is drawn", () => {
  const src = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.match(src, /public render\(\) \{\n    newFrame\(\);/);
});
