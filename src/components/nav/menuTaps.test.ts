import test from 'node:test';
import assert from 'node:assert/strict';
import { MenuTaps, ROLLS, SLIP } from './menuTaps.ts';

const button = (more = {}) => { const b = { disabled: false, isConnected: true, closest: () => b, ...more } as unknown as HTMLElement; return b; };
const nothing = { closest: () => null } as unknown as Element;

test('a finger laid on a button and lifted there presses it, another one lying on the glass or not', () => {
  const T = new MenuTaps(), b = button(); T.start(1, nothing, 50, 300, 0); T.start(2, b, 200, 200, 500); assert.equal(T.end(2, 203, 198), b); assert.equal(T.end(1, 50, 300), null);
  assert.equal(T.end(2, 203, 198), null, 'once, and not twice');
});
test('a scroll that begins on a button presses nothing: the finger went, or the browser took it', () => {
  const T = new MenuTaps(), b = button(); T.start(1, b, 200, 200, 0); T.move(1, 200, 200 - SLIP - 1); T.move(1, 200, 200); assert.equal(T.end(1, 200, 200), null, 'gone and come back is no tap either');
  T.start(1, b, 200, 200, 0); T.lost(1); assert.equal(T.end(1, 200, 200), null); T.start(1, b, 200, 200, 0); assert.equal(T.end(1, 200, 260), null, 'never said it moved, and lifted far off');
});
test('a finger on a page that still rolls stops it and presses nothing; a board outside that page answers', () => {
  const T = new MenuTaps(), inside = button(), outside = button(), page = { contains: (x: unknown) => x === inside } as unknown as EventTarget; T.scrolled(page, 1000);
  T.start(1, inside, 9, 9, 1000 + ROLLS - 1); assert.equal(T.end(1, 9, 9), null); T.start(1, outside, 9, 9, 1000 + ROLLS - 1); assert.equal(T.end(1, 9, 9), outside); T.start(1, inside, 9, 9, 1000 + ROLLS); assert.equal(T.end(1, 9, 9), inside);
});
test('a button that is grey, or gone by the time the finger lifts, is not pressed', () => {
  const T = new MenuTaps(); T.start(1, button({ disabled: true }), 9, 9, 0); assert.equal(T.end(1, 9, 9), null); const b = button(); T.start(1, b, 9, 9, 0); (b as unknown as { isConnected: boolean }).isConnected = false; assert.equal(T.end(1, 9, 9), null);
});
