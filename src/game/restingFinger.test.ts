/** THE HAND THAT HOLDS THE PHONE COUNTS AS NOT THERE, for his eyes too (restingFinger.ts; 8-10, DIRECT-65) */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RestingFingers } from './restingFinger.ts';
const F = (identifier: number, clientX: number, clientY = 600) => ({ identifier, clientX, clientY }), W = 390;
test('a second finger forgotten on the glass: the first lifts, and none is there; it pushes, or comes down anew, and it is', () => {
  for (const x of [60, 200, 330]) {
    const r = new RestingFingers(); r.see([F(1, x)], 0, W); r.see([F(1, x), F(2, 250)], 900, W);
    assert.equal(r.live(1000), 2); r.see([F(1, x)], 3000, W); assert.equal(r.live(3001), 0, `${x}`);
    // (a creep is no push)
    for (let i = 1; i < 40; i++) r.see([F(1, x + i * 0.5)], 3000 + i * 500, W); assert.equal(r.live(24000), 0);
    r.see([F(1, x + 40)], 24100, W); assert.equal(r.live(24101), 1);
    r.see([], 24200, W); r.see([F(3, x)], 24300, W); assert.equal(r.live(24301), 1);
  }
});
test('a lone thumb that rests keeps his eyes open, as long as it likes; one that is on its way as the other lifts counts', () => {
  const r = new RestingFingers(); r.see([F(1, 230)], 0, W); assert.equal(r.live(60000), 1);
  r.see([F(1, 230), F(2, 100)], 60100, W); r.see([F(1, 260), F(2, 100)], 60200, W); r.see([F(1, 260)], 60250, W); assert.equal(r.live(60251), 1);
});
test('one at the side edge that has only lain there holds the phone: not there, alone or not; the one that pushes is there again', () => {
  for (const x of [4, W - 5]) { const r = new RestingFingers(); r.see([F(1, x)], 0, W); assert.equal(r.live(100), 1); assert.equal(r.live(500), 0); r.see([F(1, x + (x < 99 ? 30 : -30))], 700, W); assert.equal(r.live(9000), 1); }
});
