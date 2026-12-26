/** NOTHING HANGS OVER DEEP OPEN WATER (openWaterPiece.ts hangLift; ENG-LIGHT 12-23, seen by three testers in 6-4): World 6's hanging moss at the picture's top is drawn up out of it there. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HANG_LIFT, OpenWaterPiece } from './pieces/openWaterPiece.ts';

const row = { x0: 1000, x1: 3000, y: 600, bed: 1100 };
const lift = (x: number, r: Partial<typeof row> = {}, foot = 900) => OpenWaterPiece.prototype.hangLift.call({ rows: [{ ...row, ...r }] } as unknown as OpenWaterPiece, x, 100, foot);

test('over deep water it is all the way up, out to its own half width past the edge', () => {
  for (const x of [900, 1000, 2000, 3000, 3100]) assert.equal(lift(x), 1, `x ${x}`);
});
test('well away over the land it hangs as it always did, and between the two it goes evenly', () => {
  assert.equal(lift(900 - HANG_LIFT.edge), 0);
  assert.equal(lift(3100 + HANG_LIFT.edge), 0);
  assert.ok(Math.abs(lift(900 - HANG_LIFT.edge / 2) - 0.5) < 1e-9);
});
test('a shallow puddle, a tide that is out and a water under the view change nothing', () => {
  assert.equal(lift(2000, { bed: 600 + HANG_LIFT.depth[0] }), 0);
  assert.equal(lift(2000, { y: 1100 }), 0);
  assert.equal(lift(2000, { y: 1200 }), 0);
  assert.equal(lift(2000, {}, 600), 0);
});
test('a tide coming in draws it up bit by bit, never at a stroke', () => {
  let was = 0;
  for (let y = 1100; y >= 700; y -= 4) { const k = lift(2000, { y }); assert.ok(k >= was && k - was < 0.1, `y ${y}: ${was} to ${k}`); was = k; }
  assert.equal(was, 1);
});
