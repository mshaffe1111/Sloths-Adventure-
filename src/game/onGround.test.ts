/** a painted plant stands on its ground with all of its width (paintedScenery.ts onGround): 7-6 had two half out over the edge (ENG-W6MUD, 12-24) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { onGround } from './paintedScenery.ts';

test('a painted plant near an end of its ground comes in till all of it stands on it; one farther in stays where it was', () => {
  const p = { x: 13614, width: 190 };
  for (let x = p.x - 20; x <= p.x + p.width + 20; x += 3) for (const size of [20, 27, 28, 30, 40]) for (const high of [1, 28]) {
    const at = onGround(x, size, p, high), far = x - p.x >= 30 && p.x + p.width - x >= 30;
    if (far) assert.equal(at, x); else if (size < high) assert.equal(at, null, 'lower than the moss at the end: none');
    else assert.ok(at !== null && at - size / 2 >= p.x && at + size / 2 <= p.x + p.width, `${x} ${size}`);
  }
});
test('on ground narrower than itself it stands in the middle', () => assert.equal(onGround(118, 40, { x: 100, width: 20 }, 28), 110));
