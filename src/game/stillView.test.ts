/** The view a soft picture of the whole screen is painted for (stillView.ts, REL-51 12-23): kept while the camera's zoom moves, the real one at rest. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newStillView, stillView } from './stillView.ts';

test('kept while the view opens wider and comes back, taken as it is once it stands', () => {
  const v = newStillView(), at = (vw: number) => stillView(v, vw, vw * 2.16).vw;
  assert.equal(at(440), 440, 'the first is taken');
  assert.equal(at(440), 440);
  for (let i = 1; i <= 60; i++) assert.equal(at(440 + i * 4), 440, 'it moves: the picture stays');
  assert.equal(at(680), 680, 'it stands: the picture is made for it');
  for (let i = 1; i <= 60; i++) assert.equal(at(680 - i * 4), 680);
  assert.equal(at(440), 440);
  assert.equal(v.vh, 440 * 2.16);
});

test('a view of another shape (the phone is turned) is taken at once', () => {
  const v = newStillView();
  stillView(v, 440, 952);
  assert.deepEqual([stillView(v, 1168, 540).vw, v.vh], [1168, 540]);
});
