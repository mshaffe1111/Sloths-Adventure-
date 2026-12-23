/** HOW LONG THE BASKETS HOLD HIM (basketTime.ts, ENG-W6BASKET), against the numbers by hand and the bots' own quickest runs on the toys (6-77, 6-78). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { basketSeconds } from './basketTime.ts';
import type { LunchRow } from './basketRow.ts';
import { layDirect } from './direct/lay.ts';
import { LUNCH_TOY, lunchToyLayout, QUEUE_TOY, queueToyLayout } from './direct/basketHarness.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage } from './stageTime.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const row = (px: number, more: Partial<LunchRow> = {}): LunchRow => ({ x0: 1000, x1: 1000 + px, floor: 700, at: [900], otters: [{ x: 1200 }], ...more });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.05, `${a}, by hand ${b}`);
test('by hand: a basket goes 131.1 px a second; he stands 2.2 s for each look he meets (Easy 2.5), the quick player 1.2 s and uses the ears\' time', () => {
  // 1311 px: 10 s of shuffling. Free: 1.4 s, then 2.8 s at a time: (10 - 1.4) / 2.8 = 3.07, four looks
  near(basketSeconds([row(1311)], 200), 10 + 4 * 2.2 - 1311 / 200);
  // (quick: 2.4 s, then 3.8 s at a time: exactly two looks)
  near(basketSeconds([row(1311)], 200, true), 10 + 2 * 1.2 - 1311 / 200);
  // (Easy: 1.8 s, then 3.3 s at a time: 2.48, three)
  near(basketSeconds([row(1311)], 200, false, true), 10 + 3 * 2.5 - 1311 / 200);
  assert.equal(basketSeconds(undefined, 200), 0);
  assert.equal(basketSeconds([], 200), 0);
});
test('a lid that breaks ends it there; the leap between two baskets is no shuffle; two rows add up', () => {
  near(basketSeconds([row(2000, { breaks: 2311 })], 200), basketSeconds([row(1311)], 200));
  near(basketSeconds([row(1631, { at: [900, 1800] })], 200), basketSeconds([row(1311)], 200));
  near(basketSeconds([row(1311), row(1311)], 200), 2 * basketSeconds([row(1311)], 200));
});
test('A FLOOR: with it the toys read well over the plain walk, and still under the quickest of 216 bot runs (6-77: 64 s, 6-78: 35 s)', () => {
  for (const [id, lay, quickest, least] of [[LUNCH_TOY, lunchToyLayout, 64, 45], [QUEUE_TOY, queueToyLayout, 35, 28]] as const) for (const s of ['normal', 'easy'] as const) {
    const st = layDirect(threadFixtureLevel(id), lay(s), s), easy = s === 'easy', t = modelStage(st, { ...MODEL_TYPICAL, easy }).total, f = modelStage(st, { ...MODEL_FAST, easy }).total;
    assert.ok(t < quickest && t > least && f < t, `${id} ${s}: typical ${t.toFixed(1)}, quick ${f.toFixed(1)}, the quickest run ${quickest}`);
  }
});
