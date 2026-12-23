/**
 * THE MIST IN AN OPEN DROP (ENG-LIGHT; w5GapMist.ts): which gaps have it, where it hangs, and that it hides the painted bank.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOUGHS, boughWays, deepTone, drawGapMist, dropFloor, GAP_MIST, gapLight, LOW, mistAt, mistDark, mistEdge, mistLine, openDrops } from './w5GapMist.ts';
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

test('it lies level with the lip on his side, settles to the other as he crosses, comes to each lip aslant, and is near full 50 px down', () => {
  const g = { x0: 1000, x1: 1800, yl: 800, yr: 930 };
  // (level between the slants: the longest stretch's height)
  assert.deepEqual([400, 1000, 1400, 1800, 2500].map((x) => { const l = mistLine(g, x); return l.slice(1).map((q, i) => [q[0] - l[i][0], q[1], l[i][1]]).filter((q) => q[1] === q[2]).sort((a, b) => b[0] - a[0])[0][1]; }), [800, 800, 865, 930, 930]);
  assert.deepEqual(mistLine({ ...g, yr: 800 }, 1400), [[1000, 800], [1800, 800]]);
  assert.deepEqual(mistLine(g, 900), [[1000, 800], [1800 - 130 / GAP_MIST.steep, 800], [1800, 930]]);
  assert.deepEqual(mistLine(g, 1400), [[1000, 800], [1000 + 65 / GAP_MIST.steep, 865], [1800 - 65 / GAP_MIST.steep, 865], [1800, 930]]);
  assert.deepEqual(mistLine(g, 1900), [[1000, 800], [1000 + 130 / GAP_MIST.steep, 930], [1800, 930]]);
  assert.deepEqual(mistLine({ x0: 1000, x1: 1100, yl: 800, yr: 860 }, 900), [[1000, 800], [1100, 860]], 'a narrow gap: aslant all the way');
  assert.deepEqual(mistLine({ x0: 1000, x1: 1150, yl: 800, yr: 1030 }, 900), [[1000, 970], [1150, 1030]], 'a high lip over a low one: it stops short of the high one, no shaft of light across it');
  assert.deepEqual(mistLine({ x0: 0, x1: 400, yl: 200, yr: 1200 }, 0), [[0, 1120], [400 - 80 / GAP_MIST.steep, 1120], [400, 1200]], 'a cliff over a low bank: no wall of mist');
  assert.equal(mistLine({ x0: 0, x1: 1000, yl: 600, yr: 1200 }, 0)[0][1], 1200 - GAP_MIST.over * 1000, 'nor on a wide gap under a high one');
  assert.deepEqual(mistLine({ x0: 5190, x1: 5700, yl: 900, yr: 674 }, 5700), [[5190, 900], [5190 + 102 / GAP_MIST.steep, 798], [5700, 798]], "5-9's doors: never a wedge all the way up from a low bank to a high one");
  // (never steeper than about 20 degrees, wherever he stands, but in a gap he hops over)
  for (let dy = 0; dy <= 400; dy += 20) for (const wide of [80, 150, 300, 700]) for (const x of [0, 40, 100, 400]) { const l = mistLine({ x0: 0, x1: wide, yl: 800, yr: 800 + dy }, x); for (let i = 1; i < l.length; i++) assert.ok(Math.abs(l[i][1] - l[i - 1][1]) <= (wide < 300 ? 1.01 : GAP_MIST.steep + 0.001) * (l[i][0] - l[i - 1][0]), `${dy} over ${wide}, he at ${x}`); }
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

/** what drawGapMist lays: each picture's top line in the world, [x, y, x, y, its first column, its last], the mist's sheets only */
function laid(plats: Platform[], t: number, under?: Array<{ x0: number; x1: number }>, his = 900): number[][] {
  const out: number[][] = [];
  let m = [1, 0, 0, 1, 0, 0];
  const ctx = {
    imageSmoothingQuality: 'high', save() {}, restore() { m = [1, 0, 0, 1, 0, 0]; }, transform(...n: number[]) { m = n; },
    drawImage: (pic: { width: number }, ...n: number[]) => {
      if (pic.width !== 192 || n[3] <= 1) return; // (the roots, and the dark under its foot)
      const y = (x: number) => m[1] * x + n[5] + m[5];
      out.push([n[4], y(n[4]), n[4] + n[6], y(n[4] + n[6]), n[0], n[0] + n[2]]);
    },
  } as unknown as CanvasRenderingContext2D;
  drawGapMist(ctx, plats, 1400, { x0: 700, x1: 2100, y0: 400, y1: 1900 }, { a: 'gold', b: 'gold', k: 0 }, his, t, under);
  return out.sort((a, b) => a[0] - b[0]);
}
test('from lip to lip it is one sheet: no step in its line and no seam in its billows, at any moment, a lower lip on either side', () => {
  for (const [yl, yr] of [[800, 800], [800, 930], [930, 800], [800, 1050]]) for (const t of [0, 7.3, 41]) for (const his of [900, 1001, 1300, 1700, 1900]) {
    const q = laid([bank(0, 1000, yl), bank(1800, 900, yr)], t, undefined, his);
    assert.ok(q.length >= 2 && q[0][0] < 1000 && q[q.length - 1][2] > 1800);
    assert.deepEqual([q[0][1], q[q.length - 1][3]], [yl, yr].map((y) => Math.max(y, Math.max(yl, yr) - 800 * GAP_MIST.over)), 'at each lip, that lip\'s height, or as near a high one as it climbs');
    for (let i = 1; i < q.length; i++) {
      assert.ok(Math.abs(q[i][0] - q[i - 1][2]) < 0.01 && Math.abs(q[i][1] - q[i - 1][3]) < 0.01, `${yl}/${yr} at ${t} s: a step at x ${q[i][0]}`);
      const d = Math.abs(q[i][4] - q[i - 1][5]) % 192;
      assert.ok(Math.min(d, 192 - d) < 0.01, `${yl}/${yr} at ${t} s: a seam at x ${q[i][0]}`);
    }
  }
});

test('its copies meet on whole device pixels, whatever the zoom and the camera: no hair between them', () => {
  for (const a of [2, 2.3, 1.7727, 2.625]) for (const e of [0, -1234.37, -51.9]) for (const t of [0, 3.3, 17.21]) {
    const edges: number[][] = [];
    const ctx = { imageSmoothingQuality: 'high', save() {}, restore() {}, transform() {}, getTransform: () => ({ a, e }), drawImage: (pic: { width: number }, ...n: number[]) => { if (pic.width === 192 && n[3] > 1) edges.push([n[4] * a + e, (n[4] + n[6]) * a + e]); } } as unknown as CanvasRenderingContext2D;
    drawGapMist(ctx, [bank(0, 1000, 800), bank(1800, 900, 930)], 1400, { x0: 700, x1: 2100, y0: 400, y1: 1900 }, { a: 'gold', b: 'gold', k: 0 }, 1300, t);
    edges.sort((p, q) => p[0] - q[0]);
    assert.ok(edges.length > 2);
    edges.forEach(([l, r], i) => {
      assert.ok(Math.abs(l - Math.round(l)) < 1e-6 && Math.abs(r - Math.round(r)) < 1e-6, `at ${a}x, ${t} s: an edge at ${l.toFixed(2)}..${r.toFixed(2)}`);
      if (i) assert.ok(Math.abs(l - edges[i - 1][1]) < 1e-6, `at ${a}x, ${t} s: a gap of ${(l - edges[i - 1][1]).toFixed(2)}`);
    });
  }
});

test('a new step of the light only mixes its colours anew: no picture\'s shape is worked out twice', () => {
  const plats = [bank(0, 1000, 800), bank(1800, 900, 800)], sin = Math.sin;
  const ctx = { save() {}, restore() {}, transform() {}, drawImage() {} } as unknown as CanvasRenderingContext2D;
  const at = (k: number) => {
    let n = 0;
    Math.sin = (x) => { n++; return sin(x); };
    try { drawGapMist(ctx, plats, 1400, { x0: 700, x1: 2100, y0: 400, y1: 1900 }, { a: 'gold', b: 'evening', k }, 1300, 1, [{ x0: 1100, x1: 1200 }]); } finally { Math.sin = sin; }
    return n;
  };
  at(0);
  for (let k = 1; k <= 12; k++) assert.ok(at(k / 12) < 50, `step ${k}: ${at(k / 12)}`);
});

test('under a web it lies lower, over that gap alone', () => {
  const plats = [bank(0, 1000, 800), bank(1300, 200, 800), bank(1800, 900, 800)];
  const tops = (under?: Array<{ x0: number; x1: number }>) => laid(plats, 0, under).map((q) => [q[0] < 1300 ? 'first' : 'second', q[1]]).filter((v, i, a) => !i || a[i - 1].join() !== v.join());
  assert.deepEqual(tops(), [['first', 800], ['second', 800]]);
  assert.deepEqual(tops([{ x0: 1010, x1: 1290 }]), [['first', 800 + LOW.down], ['second', 800]]);
  // (and level, under the lower of two lips: aslant over a web's wide gap it was a pale slab with a sloping edge)
  for (const [yl, yr] of [[690, 605], [605, 690]]) for (const q of laid([bank(0, 1000, yl), bank(1800, 900, yr)], 3, [{ x0: 1000, x1: 1800 }])) assert.deepEqual([q[1], q[3]], [690 + LOW.down, 690 + LOW.down]);
});

test("whose light: the row's; a direct level with none, its number's; a live stage and another world, no mist at all", () => {
  const row = { a: 'gold', b: 'dusk', k: 0.5 } as const, at = (id: string, direct?: boolean) => gapLight({ direct, config: { id } }, null);
  assert.equal(gapLight({ direct: true, config: { id: '5-1' } }, row), row);
  assert.deepEqual([at('5-3', true)!.a, at('5-5', true)!.a, at('5-8', true)!.a], ['gold', 'dusk', 'evening']);
  assert.equal(at('5-3'), null);
  assert.equal(at('4-8', true), null);
});

// ── boughs high over a drop (the lead and DIRECT-55, 12-23, 5-5: the painted bank ran on behind them at the height of their tops, like ground) ──
test('where the way over a drop hangs high over its lips, the mist lies at the boughs from the first to the last; a level asks for it', () => {
  const thin = (x: number, w: number, y: number, extra: Partial<Platform> = {}): Platform => bank(x, w, y, { height: 24, ...extra });
  const all = [bank(0, 1000, 1180), thin(1000, 210, 908), thin(1650, 240, 908, { type: 'fragile' }), thin(2350, 340, 948), bank(2800, 600, 1118)];
  const [g] = openDrops(all, 1400), ways = boughWays(g, all);
  assert.equal(ways.length, 1);
  const { line, fl, fr } = ways[0], y = (x: number) => { const n = line.findIndex((q) => q[0] >= x), [a, b] = [line[Math.max(0, n - 1)], line[n]]; return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  assert.ok(line[line.length - 1][0] === 2800 + BOUGHS.fade && fl && fr, 'on over the last hop, and thin before it is over the pot');
  // (never higher than what he stands on, never far under it, and never a wedge)
  for (const [a, w, top] of [[1000, 210, 908], [1650, 240, 908], [2350, 340, 948]]) for (const x of [a, a + w / 2, a + w]) assert.ok(y(x) >= top - 0.5 && y(x) <= top + 60, `${y(x)} at the bough at ${x}`);
  assert.ok(Math.abs(y(1430) - 908) < 0.5, 'level between two at one height');
  const stair = [all[0], thin(1000, 200, 900), thin(1300, 200, 1100), thin(1600, 200, 820), all[4]], up = boughWays(openDrops(stair, 1400)[0], stair)[0].line;
  for (let n = 1; n < up.length; n++) if (up[n][0] - up[n - 1][0] > 1) assert.ok(Math.abs(up[n][1] - up[n - 1][1]) / (up[n][0] - up[n - 1][0]) <= BOUGHS.steep + 0.02, `a wedge at ${up[n][0]}`);
  // (a higher lip hides its end, a bough under the lips lowers it to where he walks; one alone far up is none)
  const high = [bank(0, 1000, 880), thin(1100, 200, 908), ...all.slice(2)];
  assert.equal(boughWays(openDrops(high, 1400)[0], high)[0].fl, false);
  const hung = [bank(0, 1000, 900), thin(1300, 700, 1010), bank(2300, 600, 900)], w = boughWays(openDrops(hung, 1400)[0], hung)[0];
  assert.ok(!w.fl && !w.fr && w.line.every((q) => q[1] >= 1009), 'a hung bridge: the mist lies at its planks, not up at the lips');
  // (under a web's leaves it lies a little lower: clear air round each)
  const web = [all[0], thin(1300, 96, 900, { height: 16 }), thin(1450, 96, 870, { height: 16 }), all[4]], [air] = boughWays(openDrops(web, 1400)[0], web, [{ x0: 1348, x1: 1498 }]);
  assert.ok(air.line.filter((q) => q[0] >= 1300 && q[0] <= 1396).every((q) => q[1] >= 900 + BOUGHS.air - 0.5));
  assert.deepEqual(boughWays(g, [all[0], thin(1300, 200, 500), all[4]]), []);
  // (drawn: over every gap between two boughs something lies from just under their tops; without the level's word, only down at the lips)
  const tops = (on: boolean) => {
    const got: number[][] = [];
    const ctx = { imageSmoothingQuality: 'high', globalAlpha: 1, save() {}, restore() {}, transform() {}, getTransform: () => ({ a: 1, e: 0 }), drawImage: (pic: { width: number }, ...n: number[]) => { if (pic.width === 192) got.push([n[4], n[5], n[4] + n[6]]); } } as unknown as CanvasRenderingContext2D;
    drawGapMist(ctx, all.map((q) => ({ ...q })), 1400, { x0: 900, x1: 2900, y0: 500, y1: 1500 }, { a: 'dusk', b: 'dusk', k: 0 }, 1100, 0, undefined, on);
    return (x: number) => Math.min(...got.filter((q) => q[0] <= x && q[2] >= x).map((q) => q[1]));
  };
  assert.equal(tops(true)(1400), 908);
  assert.ok(tops(false)(1400) >= 1100);
});
