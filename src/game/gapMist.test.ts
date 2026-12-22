/**
 * THE MIST IN A GAP THAT COSTS (ENG-LIGHT; w5GapMist.ts): which gaps have it, where it hangs, and that it hides the painted bank.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { costlyGaps, GAP_MIST, gapLight, mistAt, mistLine } from './w5GapMist.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HALL_TOY, hallToyLayout, MOOD_ROW } from './direct/lightHarness.ts';
import { POND_TOY, pondToyLayout, POOL_TOY, poolToyLayout, ROWS_ROW } from './direct/rowsHarness.ts';
import type { Platform } from './types.ts';

const bank = (x: number, w: number, y: number, extra: Partial<Platform> = {}): Platform => ({ id: x, x, y, width: w, height: 600, type: 'solid', ...extra }) as Platform;

test('a gap with no ground under it, between two banks: found on the toys as they are laid', () => {
  const hall = layDirect(threadFixtureLevel(HALL_TOY), hallToyLayout('normal'), 'normal');
  assert.deepEqual(costlyGaps(hall.platforms, hall), [{ x0: MOOD_ROW.gap[0], x1: MOOD_ROW.gap[1], yl: MOOD_ROW.floor, yr: MOOD_ROW.floor, ul: GAP_MIST.under, ur: GAP_MIST.under }]);
});

test('water that costs a heart is misted; a pool he is set back from is not, and neither is a dry gap on Easy, where the fall is soft', () => {
  const pond = layDirect(threadFixtureLevel(POND_TOY), pondToyLayout('normal'), 'normal'), pool = layDirect(threadFixtureLevel(POOL_TOY), poolToyLayout('normal'), 'normal');
  assert.deepEqual(costlyGaps(pond.platforms, pond).map((g) => [g.x0, g.x1]), [[ROWS_ROW.pond.x0, ROWS_ROW.pond.x1]]);
  assert.deepEqual(costlyGaps(pool.platforms, pool), []);
  const dry = [bank(0, 500, 900), bank(800, 500, 900)];
  assert.equal(costlyGaps(dry, {}).length, 1);
  assert.equal(costlyGaps(dry, { softLand: true }).length, 0);
  assert.equal(costlyGaps(dry, { waterY: 1000, softLand: true }).length, 1, 'water costs on Easy too, unless it is a free pool');
  // (the pool of the next gap frees only its own)
  const two = [...dry, bank(1600, 400, 900)];
  assert.deepEqual(costlyGaps(two, { waterY: 1000, safeWater: [{ x0: 1300, x1: 1600 }] }).map((g) => g.x0), [500]);
});

test('ground under the gap, however deep, is ground: no mist; a bough, a chair or a crack in the floor makes no gap', () => {
  assert.deepEqual(costlyGaps([bank(0, 500, 900), bank(500, 300, 1200), bank(800, 500, 900)], {}), []);
  assert.deepEqual(costlyGaps([bank(0, 500, 900), bank(510, 500, 900)], {}), []);
  const over = [bank(0, 500, 900), bank(800, 500, 900), bank(580, 120, 880, { height: 24 }), bank(430, 28, 870, { art: 'kit' } as Partial<Platform>)];
  assert.deepEqual(costlyGaps(over, {}), [{ x0: 500, x1: 800, yl: 900, yr: 900, ul: GAP_MIST.under, ur: GAP_MIST.under }], 'and a pot by the lip does not raise it');
  assert.equal(costlyGaps([bank(0, 500, 900, { art: 'kit' } as Partial<Platform>), bank(800, 500, 900, { art: 'kit' } as Partial<Platform>)], {}).length, 1, 'ground made of cake is ground');
});

test('it runs on behind the ground either side, but never out past a narrow pier into the gap beyond', () => {
  const [a, b] = costlyGaps([bank(0, 500, 900), bank(700, 50, 900), bank(950, 500, 900)], {});
  assert.deepEqual([a.ul, a.ur, b.ul, b.ur], [GAP_MIST.under, 50, 50, GAP_MIST.under]);
});

test('it hangs from the lip he steps off, eases to the lower lip by the far side, and is near full 70 px down', () => {
  const g = { x0: 1000, x1: 1800, yl: 800, yr: 930 };
  assert.equal(mistLine(g, 1000), 800);
  assert.equal(mistLine(g, 1590), 800);
  assert.equal(mistLine(g, 1800), 930);
  const back = { x0: 1000, x1: 1800, yl: 930, yr: 800 };
  for (let x = 1000; x <= 1800; x += 25) assert.ok(Math.abs(mistLine(g, x) - mistLine(back, 2800 - x)) < 1e-9, 'the same from either side');
  assert.equal(mistLine({ x0: 0, x1: 400, yl: 200, yr: 1200 }, 0), 1200 - GAP_MIST.rise, 'a cliff over a low bank is no lip');
  assert.equal(mistAt(GAP_MIST.from), 0);
  assert.ok(mistAt(90) >= 0.95, 'the painted bank, about 90 px under the lip, is gone');
  assert.equal(mistAt(GAP_MIST.full), GAP_MIST.a);
});

test("whose light: the row's; a direct level with none, its number's; a live stage and another world, no mist at all", () => {
  const row = { a: 'gold', b: 'dusk', k: 0.5 } as const, at = (id: string, direct?: boolean) => gapLight({ direct, config: { id } }, null);
  assert.equal(gapLight({ direct: true, config: { id: '5-1' } }, row), row);
  assert.deepEqual([at('5-3', true)!.a, at('5-5', true)!.a, at('5-8', true)!.a], ['gold', 'dusk', 'evening']);
  assert.equal(at('5-3'), null);
  assert.equal(at('4-8', true), null);
});
