/**
 * THE MIST IN AN OPEN DROP (ENG-LIGHT; w5GapMist.ts): which gaps have it, where it hangs, and that it hides the painted bank.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deepTone, drawGapMist, dropFloor, GAP_MIST, gapLight, mistAt, mistDark, mistEdge, mistLevel, openDrops } from './w5GapMist.ts';
import { MOOD_LOOK } from './w5LightLook.ts';
import { layDirect } from './direct/lay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { generateAllLevels as allLevels } from './worldsData.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { HALL_TOY, hallToyLayout, MOOD_ROW } from './direct/lightHarness.ts';
import { POND_TOY, pondToyLayout, POOL_TOY, poolToyLayout, ROWS_ROW } from './direct/rowsHarness.ts';
import type { Platform } from './types.ts';

const bank = (x: number, w: number, y: number, extra: Partial<Platform> = {}): Platform => ({ id: x, x, y, width: w, height: 600, type: 'solid', ...extra }) as Platform;

test('every open drop has it, on the toys as they are laid, on both settings: over the dry, over water that costs and over a pool that does not', () => {
  // (the lead, playing 5-1: misted gaps beside bare ones, by whether the fall cost, read as two kinds of hole)
  const G = GAP_MIST.under, F = MOOD_ROW.floor, P = ROWS_ROW;
  for (const set of ['normal', 'easy'] as const) {
    const hall = layDirect(threadFixtureLevel(HALL_TOY), hallToyLayout(set), set), pond = layDirect(threadFixtureLevel(POND_TOY), pondToyLayout(set), set), pool = layDirect(threadFixtureLevel(POOL_TOY), poolToyLayout(set), set);
    assert.deepEqual(openDrops(hall.platforms, dropFloor(hall)), [{ x0: MOOD_ROW.gap[0], x1: MOOD_ROW.gap[1], yl: F, yr: F, ul: G, ur: G }]);
    for (const st of [pond, pool]) assert.deepEqual(openDrops(st.platforms, dropFloor(st)).map((g) => [g.x0, g.x1]), [[P.pond.x0, P.pond.x1]]);
    assert.ok(pool.safeWater?.length, 'the pool is a free one');
  }
});

test('on every World 5 level laid by hand, no open drop is left bare', () => {
  // (a branch cut before World 5's levels has none: then the toys above hold the rule)
  const laid = Object.entries(DIRECT_LEVELS).filter(([id]) => id.startsWith('5-'));
  let drops = 0;
  for (const [id, L] of laid) for (const row of L.layouts) for (const set of ['normal', 'easy'] as const) {
    const st = layDirect(allLevels().find((c) => c.id === id)!, row[set], set), foot = dropFloor(st), got = openDrops(st.platforms, foot);
    drops += got.length;
    // (looked at every 10 px between the first ground and the last: under each x either ground that reaches down, or a drop of the list; a crack is neither)
    const down = st.platforms.filter((q) => q.type === 'solid' && !q.broken && q.height >= 90 && q.y + q.height >= foot - 1);
    const from = Math.min(...down.map((q) => q.x)), to = Math.max(...down.map((q) => q.x + q.width));
    for (let x = from + 5; x < to; x += 10) {
      if (down.some((q) => x >= q.x - GAP_MIST.least && x <= q.x + q.width + GAP_MIST.least)) continue;
      assert.ok(got.some((g) => x >= g.x0 && x <= g.x1), `${id} ${set}: the drop at x ${x} is bare`);
    }
  }
  if (laid.length) assert.ok(drops > 0, 'and there are some');
});

test('what hangs in the air over a drop, however thick, is no ground: the mist runs on behind it', () => {
  const chair = bank(600, 180, 700, { height: 108 });
  assert.deepEqual(openDrops([bank(0, 500, 900), chair, bank(1000, 500, 900)], 1500).map((g) => [g.x0, g.x1]), [[500, 1000]]);
  // (planted: the same piece going down to the bottom is ground, and makes two drops)
  assert.deepEqual(openDrops([bank(0, 500, 900), { ...chair, height: 800 }, bank(1000, 500, 900)], 1500).map((g) => [g.x0, g.x1]), [[500, 600], [780, 1000]]);
  assert.equal(dropFloor({ waterY: 1230, config: { levelHeight: 1540 } }), 1230);
  assert.equal(dropFloor({ config: { levelHeight: 1540 } }), 1540);
});

test('ground under the gap, however deep, is ground: no mist; a bough, a chair or a crack in the floor makes no gap', () => {
  assert.deepEqual(openDrops([bank(0, 500, 900), bank(500, 300, 1200), bank(800, 500, 900)], 1500), []);
  assert.deepEqual(openDrops([bank(0, 500, 900), bank(510, 500, 900)], 1500), []);
  const over = [bank(0, 500, 900), bank(800, 500, 900), bank(580, 120, 880, { height: 24 }), bank(430, 28, 870, { art: 'kit' } as Partial<Platform>)];
  assert.deepEqual(openDrops(over, 1500), [{ x0: 500, x1: 800, yl: 900, yr: 900, ul: GAP_MIST.under, ur: GAP_MIST.under }], 'and a pot by the lip does not raise it');
  assert.equal(openDrops([bank(0, 500, 900, { art: 'kit' } as Partial<Platform>), bank(800, 500, 900, { art: 'kit' } as Partial<Platform>)], 1500).length, 1, 'ground made of cake is ground');
});

test('it runs on behind the ground either side, but never out past a narrow pier into the gap beyond', () => {
  const [a, b] = openDrops([bank(0, 500, 900), bank(700, 50, 900), bank(950, 500, 900)], 1500);
  assert.deepEqual([a.ul, a.ur, b.ul, b.ur], [GAP_MIST.under, 50, 50, GAP_MIST.under]);
});
test('nor out past a narrow bank over the lower ground beyond it, on either side (5-1 x 13280: a straight edge of mist beside the bank)', () => {
  const [a] = openDrops([bank(0, 500, 900), bank(700, 72, 675, { height: 900 }), bank(772, 500, 915)], 1500);
  assert.ok(a.ur <= 72 * 0.6 && a.ur >= 30, `runs on ${a.ur}`);
  const [b] = openDrops([bank(0, 500, 915), bank(500, 72, 675, { height: 900 }), bank(800, 500, 900)], 1500);
  assert.ok(b.ul <= 72 * 0.6 && b.ul >= 30, `runs on ${b.ul}`);
  const [c] = openDrops([bank(0, 500, 900), bank(700, 300, 675, { height: 900 }), bank(1000, 500, 915)], 1500);
  assert.equal(c.ur, GAP_MIST.under, 'a wide bank hides all of it');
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
    drawGapMist(ctx, [bank(0, 1000, yl), bank(1800, 900, yr)], 1400, { x0: 700, x1: 2100, y0: 400, y1: 1000 }, { a: 'gold', b: 'gold', k: 0 }, yl < yr ? 900 : 1900, t);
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
