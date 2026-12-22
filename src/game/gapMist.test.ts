/**
 * THE MIST IN A GAP THAT COSTS (ENG-LIGHT; w5GapMist.ts): which gaps have it, where it hangs, and that it hides the painted bank.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { costlyGaps, deepTone, drawGapMist, GAP_MIST, gapLight, mistAt, mistDark, mistEdge, mistLevel } from './w5GapMist.ts';
import { MOOD_LOOK } from './w5LightLook.ts';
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

test('it lies level with the lip on his side, settles to the other as he crosses, and is near full 50 px down', () => {
  const g = { x0: 1000, x1: 1800, yl: 800, yr: 930 };
  assert.deepEqual([400, 1000, 1400, 1800, 2500].map((x) => mistLevel(g, x)), [800, 800, 865, 930, 930]);
  assert.equal(mistLevel({ x0: 0, x1: 400, yl: 200, yr: 1200 }, 0), 1200 - GAP_MIST.rise, 'a cliff over a low bank: no wall of mist');
  assert.equal(mistAt(GAP_MIST.from), 0);
  assert.ok(GAP_MIST.full <= 70 && mistAt(90) >= 0.95, 'the painted bank, about 90 px under the lip, is gone');
  assert.equal(mistAt(GAP_MIST.full), GAP_MIST.a);
});

test('its top is a soft uneven edge, not a level line: it begins lower here and there, meets itself at its repeat, and still hides the bank', () => {
  const at = Array.from({ length: 97 }, (_, i) => mistEdge(i / 96)), low = Math.max(...at), high = Math.min(...at);
  assert.ok(high >= 0 && low - high >= 14, `from ${high.toFixed(1)} to ${low.toFixed(1)} px under the lip`);
  assert.ok(Math.abs(at[0] - at[96]) < 1e-9, 'no step where the picture repeats');
  // (up and down several times across one repeat: a gap 240 px wide has some of it)
  const turns = at.filter((v, i) => i > 0 && i < 96 && (v - at[i - 1]) * (at[i + 1] - v) < 0).length;
  assert.ok(turns >= 8, `${turns} turns`);
  assert.ok(mistAt(75 - low) >= 0.95, 'near full 75 px down at its lowest wisp too');
});

test('it falls off with depth: as it was at the lip, near its darkest 250 px down in every mood, and that is dark', () => {
  assert.ok(mistDark(0) === 0 && mistDark(40) <= 0.15);
  assert.ok(mistDark(130) >= 0.4 && mistDark(250) >= 0.95);
  for (let d = 10; d <= 330; d += 10) assert.ok(mistDark(d) >= mistDark(d - 10), 'and never lighter again');
  for (const [mood, m] of Object.entries(MOOD_LOOK)) {
    const light = (c: readonly number[]) => 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2];
    assert.ok(light(m.deep) <= 45 && light(m.deep) < light(m.mist) * 0.35, `${mood}: ${light(m.deep).toFixed(0)} under ${light(m.mist).toFixed(0)}`);
  }
  assert.equal(deepTone({ a: 'gold', b: 'dusk', k: 0 }), MOOD_LOOK.gold.deep.join(', '), 'the water in a gap sinks into the same tone');
  assert.equal(deepTone({ a: 'gold', b: 'dusk', k: 1 }), MOOD_LOOK.dusk.deep.join(', '));
  assert.ok(MOOD_LOOK.gold.deep[0] > MOOD_LOOK.gold.deep[2] * 2, 'gold ends in warm brown, not grey');
});

test('toward a lower far bank the mist ends softly, and its billows run on into that end with no seam, at any moment', () => {
  for (const [yl, yr] of [[800, 930], [930, 800]]) for (const t of [0, 7.3, 41]) {
    const calls: number[][] = [];
    const ctx = { imageSmoothingQuality: 'high', save() {}, restore() {}, translate(x: number) { calls.push([x]); }, scale() {}, drawImage: (_: unknown, ...n: number[]) => { calls.push(n); } } as unknown as CanvasRenderingContext2D;
    // (he stands on the higher side)
    drawGapMist(ctx, [bank(0, 1000, yl), bank(1800, 900, yr)], {}, { x0: 700, x1: 2100, y0: 400, y1: 1000 }, { a: 'gold', b: 'gold', k: 0 }, yl < yr ? 900 : 1900, t);
    const seam = calls.find((c) => c.length === 1)![0], high = calls.filter((c) => c.length === 8 && c[5] === 800);
    // (the end piece is the picture's first columns, faded: the sheet beside it must meet it at the picture's edge)
    const at = yl < yr ? high.find((c) => Math.abs(c[4] + c[6] - seam) < 0.01)! : high.find((c) => Math.abs(c[4] - seam) < 0.01)!;
    const col = yl < yr ? at[0] + at[2] : at[0];
    assert.ok(Math.abs(col % 192) < 0.01 || Math.abs((col % 192) - 192) < 0.01, `at ${t} s the sheet is at column ${col.toFixed(1)} of 192`);
  }
});

test("whose light: the row's; a direct level with none, its number's; a live stage and another world, no mist at all", () => {
  const row = { a: 'gold', b: 'dusk', k: 0.5 } as const, at = (id: string, direct?: boolean) => gapLight({ direct, config: { id } }, null);
  assert.equal(gapLight({ direct: true, config: { id: '5-1' } }, row), row);
  assert.deepEqual([at('5-3', true)!.a, at('5-5', true)!.a, at('5-8', true)!.a], ['gold', 'dusk', 'evening']);
  assert.equal(at('5-3'), null);
  assert.equal(at('4-8', true), null);
});
