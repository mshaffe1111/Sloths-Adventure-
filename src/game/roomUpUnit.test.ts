/**
 * ROOM UP's own numbers (cameraFollow.ts; ENG-CAM39 job 21): which shelf counts as the way up over him, and how far the view looks up.
 * The real engine: roomUp.test.ts.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOM_UP, roomUpShelf, roomUpY } from './cameraFollow.ts';
import { DOUBLE_RISE, JUMP_RISE } from './physics.ts';

const F = 1500;
const L = (x: number, up: number, w = 300, art?: string) => ({ x, y: F - up, width: w, ...(art ? { art } : {}) });

test('the way up: a shelf over his feet (or ahead within ROOM_UP.ahead the way he faces) from a plain jump\'s rise to a double\'s + margin', () => {
  assert.equal(roomUpShelf(1000, F, 1, [L(900, 220)]), F - 220, 'over him');
  assert.equal(roomUpShelf(1000, F, 1, [L(900, JUMP_RISE - 1)]), null, 'one plain jump reaches it: in view already');
  assert.equal(roomUpShelf(1000, F, 1, [L(900, DOUBLE_RISE + ROOM_UP.margin + 1)]), null, 'out of any jump\'s reach and margin');
  assert.equal(roomUpShelf(1000, F, 1, [L(1000 + ROOM_UP.ahead, 200)]), F - 200, 'ahead, within reach of the look');
  assert.equal(roomUpShelf(1000, F, 1, [L(1000 + ROOM_UP.ahead + 1, 200)]), null, 'too far ahead');
  assert.equal(roomUpShelf(1000, F, -1, [L(1000 + 50, 200)]), null, 'behind him');
  assert.equal(roomUpShelf(1000, F, 1, [L(900, 220, 300, 'hidden')]), null, 'a hidden piece is no shelf');
  assert.equal(roomUpShelf(1000, F, 1, [L(900, 250), L(950, 150)]), F - 150, 'the first one up');
});

test('the look up: to the shelf top under the band, never past his feet\'s keep, never down, eased by its pull', () => {
  const vh = 540, band = 155;
  // (the view's top now 297 over his feet, as sideways at 0.55)
  const cam = F - 297;
  const top = F - 220;
  assert.equal(roomUpY(cam, top, F, vh, band, 0), cam, 'no pull: as it was');
  assert.equal(roomUpY(cam, top, F, vh, band, 1), top - band - ROOM_UP.gap, 'the whole way: the shelf top just under the band');
  assert.equal(roomUpY(cam, top, F, vh, band, 0.5), cam + (top - band - ROOM_UP.gap - cam) / 2, 'half way');
  assert.equal(roomUpY(cam, F - 600, F, vh, band, 1), F - (1 - ROOM_UP.feet) * vh, 'a shelf too high: no further than his feet allow');
  assert.equal(roomUpY(F - 700, top, F, vh, band, 1), F - 700, 'never down');
});
