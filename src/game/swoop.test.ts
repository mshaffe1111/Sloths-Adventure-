/**
 * LET GO TO FALL, HOLD TO FLY (swoop.ts, pieces/swoopPiece.ts; 8-6, ENG-SWIM), the lead's three measures and what keeps them so: holding on gets nowhere, a deeper drop always rises
 * higher, a tenth of a second costs a little and never everything. Hands: tools/inspect/swoopHands.ts, on the real piece.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { crestsOf, keepOf, newFlight, riseOf, SWOOP, swoopFaults, swoopStep, treetops, type SwoopEvent } from './swoop.ts';
import { swoopRow } from './direct/swoopHarness.ts';
import { chance, clock, flyWith, HOLDS, NEVER, PEOPLE, person, windowOf } from '../../tools/inspect/swoopHands.ts';

const DT = 1 / 30, ROW = swoopRow();
/** out of a glide in open air: folded so long, then held: how deep the drop was, and the height won or lost by the top */
function drop(folded: number): { fell: number; v: number; net: number } {
  const T = treetops([[-1e5, 1e6], [1e6, 1e6]]), f = newFlight(0, 0), ev: SwoopEvent[] = [];
  Object.assign(f, { mode: 'glide', vx: SWOOP.cruise, vy: SWOOP.sink });
  for (let t = 0; t < folded - 1e-6; t += DT) swoopStep(f, false, T, DT, ev);
  const fell = f.y, v = f.vy;
  for (let t = 0; t < 4 && f.mode !== 'glide'; t += DT) swoopStep(f, true, T, DT, ev);
  return { fell, v, net: -f.y };
}

test('a deeper drop always rises higher, by nothing but its speed; a short one gives less back than it cost, a deep one more', () => {
  for (let v = SWOOP.from; v < SWOOP.most; v += 10) assert.ok(riseOf(v + 10) > riseOf(v) && keepOf(v + 10) > keepOf(v), `${v}`);
  const all = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map(drop);
  all.forEach((d, i) => { if (i) assert.ok(d.v > all[i - 1].v && d.fell + d.net > all[i - 1].fell + all[i - 1].net, `the rise after ${d.fell.toFixed(0)} px`); });
  assert.ok(all[1].net < -30, `0.3 s: ${all[1].net.toFixed(0)}`);
  assert.ok(all[7].net > 30, `0.9 s: ${all[7].net.toFixed(0)}`);
  assert.equal(drop(0.7).net, drop(0.7).net, 'no luck in it');
});

test('holding on all the way does not get there, nor never holding, nor tapping blind', () => {
  for (const [n, h] of [['holds', HOLDS], ['never', NEVER]] as const) { const f = flyWith(ROW, h, 40); assert.ok(!f.done && f.crest === 0, `${n}: crest ${f.crest}`); }
  // (a steady beat near his own, a dive and a swoop in 2 to 2.6 s, does carry him: that is playing in time, not luck. Most do not, and chance does not)
  const beats = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].flatMap((off) => [0.3, 0.6, 0.9, 1.2, 1.5, 1.8].map((on) => [off, on] as const)), as = (f: { done: boolean; lost: number }) => f.done && f.lost <= 2;
  const inTime = beats.filter(([off, on]) => as(flyWith(ROW, clock(off, on), 40)));
  assert.ok(inTime.length <= beats.length / 5, `${inTime.length} of ${beats.length} steady beats get there as well as looking does`);
  assert.ok(Array.from({ length: 40 }, (_, i) => flyWith(ROW, chance(i + 1), 40)).filter(as).length <= 2, 'chance gets there as well as looking does');
});

test('a tenth of a second costs a little: on every wave he may open for a quarter of a second and more, and a tenth too soon still takes him over', () => {
  ROW.waves.forEach((_, i) => {
    for (const fold of [40, 70, 100, 140, 180]) {
      const w = windowOf(ROW, i, fold);
      assert.ok(w.last - w.first >= 0.25, `wave ${i + 1}, folded ${fold} px past the crest: ${(w.last - w.first).toFixed(2)} s`);
      if (fold <= 140) assert.ok(w.at - 0.1 >= w.first, `wave ${i + 1}, folded ${fold} px past: the best is ${w.at.toFixed(2)}, the soonest ${w.first.toFixed(2)}`);
    }
  });
});

test('people get there: an ordinary hand and a slow one, first a few misses, then over', () => {
  for (const [n, o] of Object.entries(PEOPLE)) {
    const all = Array.from({ length: 24 }, (_, i) => flyWith(ROW, person(o, i + 1))), lost = all.map((f) => f.lost).sort((a, b) => a - b);
    assert.ok(all.filter((f) => f.done).length >= 22, `${n}: ${all.filter((f) => f.done).length} of 24`);
    assert.ok(lost[12] <= 3, `${n}: ${lost[12]} lost in the middle`);
  }
});

test('a miss puts him back on the last crown he came to, and his legs are his again on the last', () => {
  const f = flyWith(ROW, person(PEOPLE['an ordinary hand, 0.3 s'], 3)), c = crestsOf(ROW);
  assert.ok(f.done && f.crest === c.length - 1);
});

test('the row: too narrow, too shallow or too steep a wave throws, in words', () => {
  assert.deepEqual(swoopFaults(ROW), []);
  for (const [w, say] of [[{ w: 400, deep: 560, up: 0 }, /400 px across/], [{ w: 600, deep: 300, up: 0 }, /300 px deep/], [{ w: 600, deep: 560, up: 90 }, /climbs 90/]] as const) assert.match(swoopFaults({ x: 0, y: 0, waves: [w] }).join(), say);
});
