// TAPE-31: the tape's pure helpers (tapeTrack.ts): the pad packed a frame and back, the layout's variant, the track's frames, the drift
import test from 'node:test';
import assert from 'node:assert/strict';
import { drift, packPad, tracked, unpackPad, variantForLayout } from './tapeTrack.ts';

test('a pad packs to letters and back, every control the tape carries', () => {
  for (const p of [{}, { left: true }, { right: true, jump: true, press: true }, { up: true }, { down: true }, { left: true, up: true, jump: true }]) {
    assert.deepEqual(unpackPad(packPad(p)), p);
  }
  assert.equal(packPad({}), '');
});

test('?layout=N plays variant |N| + 1, as rollLayoutVariant reads it', () => {
  assert.equal(variantForLayout(0), 1);
  assert.equal(variantForLayout(1), 2);
  assert.equal(variantForLayout(68), 69);
  assert.equal(variantForLayout(-3), 4);
});

test('the track is every 30th frame and the last', () => {
  assert.deepEqual([0, 1, 29, 30, 31, 60].filter((f) => tracked(f, false)), [0, 30, 60]);
  assert.equal(tracked(47, true), true);
});

test('drift is the larger axis', () => {
  assert.ok(Math.abs(drift({ f: 0, x: 10, y: 5 }, { f: 0, x: 12.3, y: 5 }) - 2.3) < 1e-9);
  assert.equal(drift({ f: 0, x: 0, y: 0 }, { f: 0, x: 3, y: -9 }), 9);
});
