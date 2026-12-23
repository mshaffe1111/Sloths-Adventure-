/**
 * THE MIST IN AN OPEN DROP (ENG-LIGHT; w5GapMist.ts): which gaps have it, where it hangs, and that it hides the painted bank.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { wayLies, BOUGHS, boughWays, deepTone, drawGapMist, dropFloor, dropSpans, bankHides, bankShape, HAZE_BANK, GAP_MIST, gapLight, LOW, mistAt, mistDark, mistEdge, mistLine, openDrops } from './w5GapMist.ts';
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
  assert.deepEqual(mistLine(g, 900), [[1000, 800], [1670, 800], [1800, 930]]);
  assert.deepEqual(mistLine(g, 1400), [[1000, 800], [1120, 865], [1680, 865], [1800, 930]]);
  assert.deepEqual(mistLine(g, 1900), [[1000, 800], [1130, 930], [1800, 930]]);
  assert.deepEqual(mistLine({ x0: 1000, x1: 1100, yl: 800, yr: 860 }, 900), [[1000, 800], [1100, 860]], 'a narrow gap: aslant all the way');
  assert.deepEqual(mistLine({ x0: 1000, x1: 1150, yl: 800, yr: 1030 }, 900), [[1000, 1030], [1150, 1030]], 'a steep one: level with the lower lip, no shaft of light across it');
  assert.deepEqual(mistLine({ x0: 0, x1: 400, yl: 200, yr: 1200 }, 0), [[0, 1200], [400, 1200]], 'a cliff over a low bank: no wall of mist');
  assert.equal(mistLine({ x0: 0, x1: 1000, yl: 600, yr: 1200 }, 0)[0][1], 1200 - GAP_MIST.rise, 'nor on a wide gap under a high one');
  // (never steeper than it is wide, wherever he stands)
  for (let dy = 0; dy <= 400; dy += 20) for (const wide of [80, 150, 300, 700]) for (const x of [0, 40, 100, 400]) { const l = mistLine({ x0: 0, x1: wide, yl: 800, yr: 800 + dy }, x); for (let i = 1; i < l.length; i++) assert.ok(Math.abs(l[i][1] - l[i - 1][1]) <= 1.01 * (l[i][0] - l[i - 1][0]), `${dy} over ${wide}, he at ${x}`); }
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
    assert.deepEqual([q[0][1], q[q.length - 1][3]], [yl, yr], 'at each lip, that lip\'s height');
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
test('over a way of boughs the mist lies in one level line, at the lowest of those in the view; a level asks for it', () => {
  const thin = (x: number, w: number, y: number, extra: Partial<Platform> = {}): Platform => bank(x, w, y, { height: 24, ...extra });
  const all = [bank(0, 1000, 1180), thin(1000, 210, 908), thin(1650, 240, 908, { type: 'fragile' }), thin(2350, 340, 948), bank(2800, 600, 1118)];
  const [g] = openDrops(all, 1400), ways = boughWays(g, all);
  assert.equal(ways.length, 1);
  const [w] = ways;
  assert.deepEqual([w.x0, w.x1, w.fl, w.fr], [1000, 2800, true, true], 'it thins out inside the drop beside a lower lip: never over the ground he walks');
  assert.deepEqual([[1200, 1900], [1200, 2500], [1900, 2200]].map(([x0, x1]) => wayLies(w, { x0, x1 })), [908, 948, 908], 'never over the feet of any bough in the view');
  assert.deepEqual([[900, 1900], [2400, 3000]].map(([x0, x1]) => wayLies(w, { x0, x1 })), [1180 - BOUGHS.by, 1118 - BOUGHS.by], 'and low beside a lower lip in the view: no dark block at its side');
  assert.equal(wayLies(w, { x0: 900, x1: 1900 }, 1180), 1180, 'nor over his own floor, on the earth beside it');
  // (a higher lip hides its end; one bough alone far up is no way over this drop)
  const high = [bank(0, 1000, 880), thin(1100, 200, 908), ...all.slice(2)];
  assert.deepEqual([boughWays(openDrops(high, 1400)[0], high)[0].fl, boughWays(openDrops(high, 1400)[0], high)[0].x0 < 1000], [false, true]);
  assert.deepEqual(boughWays(g, [all[0], thin(1300, 200, 500), all[4]]), []);
  // (under a web's leaves it lies a little lower: clear air round each)
  const web = [all[0], thin(1300, 96, 900, { height: 16 }), thin(1450, 96, 870, { height: 16 }), all[4]], [air] = boughWays(openDrops(web, 1400)[0], web, [{ x0: 1348, x1: 1498 }]);
  assert.equal(wayLies(air, { x0: 1200, x1: 2000 }), 900 + BOUGHS.air);
  // (drawn: over every gap between two boughs something lies from just under their tops; without the level's word, only down at the lips)
  const tops = (on: boolean) => {
    const got: number[][] = [];
    const ctx = { imageSmoothingQuality: 'high', globalAlpha: 1, save() {}, restore() {}, transform() {}, getTransform: () => ({ a: 1, e: 0 }), drawImage: (pic: { width: number }, ...n: number[]) => { if (pic.width === 192) got.push([n[4], n[5], n[4] + n[6]]); } } as unknown as CanvasRenderingContext2D;
    drawGapMist(ctx, all.map((q) => ({ ...q })), 1400, { x0: 900, x1: 2900, y0: 500, y1: 1500 }, { a: 'dusk', b: 'dusk', k: 0 }, 1100, 0, undefined, on ? 908 : undefined);
    return (x: number) => Math.min(...got.filter((q) => q[0] <= x && q[2] >= x).map((q) => q[1]));
  };
  assert.equal(tops(true)(1400), 1180 - BOUGHS.by);
  assert.ok(tops(false)(1400) >= 1100);
});

test('the live levels keep their mist to the number: every drop of 5-1 to 5-4, both settings, wherever he is (as live, ba83039a1)', () => {
  // (the lead, 12-23: a rule made for a new level had changed 5-3. A new level asks for BOUGHS; this line is not tuned. A level laid anew takes a new print, on purpose)
  const out: unknown[] = [];
  for (const id of ['5-1', '5-2', '5-3', '5-4']) for (const s of ['normal', 'easy'] as const) for (const L of DIRECT_LEVELS[id].layouts) {
    assert.ok(!L[s].boughMist, `${id} asks for nothing new`);
    const st = layDirect(allLevels().find((c) => c.id === id)!, L[s], s);
    for (const g of openDrops(st.platforms, dropFloor(st))) for (const u of [-0.5, 0, 0.25, 0.5, 0.75, 1, 1.5]) out.push([id, s, ...mistLine(g, g.x0 + u * (g.x1 - g.x0)).flat().map((v) => Math.round(v * 100) / 100)]);
  }
  assert.deepEqual([out.length, createHash('sha256').update(JSON.stringify(out)).digest('hex').slice(0, 16)], [1001, '8c01a49d842a0fcd']);
});

test('a narrow ledge at the foot of higher ground is the drop\'s too: the painted bank ends behind the higher earth, not over the ledge in the open', () => {
  // (5-6 sideways, 80 s: it ended there as a black smudge)
  const ledge = [bank(0, 900, 100), bank(900, 275, 260), bank(1900, 700, 260)];
  assert.deepEqual(dropSpans(ledge, 700), [[900, 1900]]);
  assert.deepEqual(dropSpans([bank(0, 900, 100), bank(900, 275, 150), bank(1900, 700, 150)], 700), [[1175, 1900]], 'a low step is no such ledge');
  assert.deepEqual(dropSpans([bank(0, 900, 100), bank(900, 400, 260), bank(1900, 700, 260)], 700), [[1300, 1900]], 'nor is wide ground');
  assert.deepEqual(dropSpans([bank(0, 700, 260), bank(1500, 200, 260), bank(1700, 700, 100)], 700), [[700, 1700]], 'on the far side as on the near');
});

test('the haze by the great trees lies in uneven banks that go down into the dark: never one flat colour, never a level top, and it meets itself', () => {
  // (5-5 x 5150 to 6800: one flat lilac, the trees' feet on one level line; it read as a floor or water: the lead and READ-1, 12-23)
  const q = bankShape(), at = (x: number, y: number) => y * q.w + x, full = Math.ceil(HAZE_BANK.full * (q.h - 1));
  const tops = Array.from({ length: q.w }, (_, x) => { let y = 0; while (q.a[at(x, y)] < 128) y++; return y; });
  assert.ok(Math.max(...tops) - Math.min(...tops) >= q.h * 0.08, `its top wanders ${Math.max(...tops) - Math.min(...tops)} rows of ${q.h}`);
  for (let x = 0; x < q.w; x++) {
    assert.equal(q.a[at(x, 0)], 0, 'it begins from nothing');
    for (let y = full; y < q.h; y++) assert.ok(q.a[at(x, y)] >= 254, `it hides all behind it from its full row on (${x}, ${y})`);
    assert.ok(Math.abs(q.d[at(x, q.h - 1)] - HAZE_BANK.deep) < 0.01, 'its foot is one colour, and the fill under it is the same');
  }
  const mean = (y: number) => Array.from({ length: q.w }, (_, x) => q.d[at(x, y)]).reduce((a, b) => a + b, 0) / q.w;
  assert.ok(mean(full) < 0.2 && mean(Math.round(q.h * 0.6)) > mean(full) + 0.15, 'darker the deeper');
  const row = Array.from({ length: q.w }, (_, x) => q.d[at(x, Math.round(q.h * 0.4))]);
  assert.ok(Math.max(...row) - Math.min(...row) > 0.12, 'with banks in it');
  for (let y = 0; y < q.h; y++) assert.ok(Math.abs(q.a[at(0, y)] - q.a[at(q.w - 1, y)]) < 30 && Math.abs(q.d[at(0, y)] - q.d[at(q.w - 1, y)]) < 0.04, `its two ends meet at row ${y}`);
});

test('the far bank ends only where the near one hides it whole, however large it is drawn: no part of it that is cut could have been seen', () => {
  const q = bankShape(), N = HAZE_BANK.h;
  for (const h of [300, 706.4, 1519, 3040]) {
    // (the near bank as scenery.ts layHaze puts it: whole in the row `from`)
    const from = 900, y0 = from - h * HAZE_BANK.full, cut = bankHides(from, h);
    // (a picture drawn larger: a row of the view mixes the two rows of the picture its middle lies between)
    const near = (y: number, x: number) => { const r = ((y + 0.5 - y0) / h) * N - 0.5, i = Math.floor(r), at = (j: number) => q.a[Math.min(N - 1, Math.max(0, j)) * q.w + x]; return at(i) + (at(i + 1) - at(i)) * (r - i); };
    // (and the far one, cut there, has half a row of its own above the cut that no longer mixes with the next: that must be hidden too)
    for (let y = Math.floor(cut - h / N / 2) - 1; y < y0 + h; y++) for (let x = 0; x < q.w; x++) assert.ok(near(y, x) > 254.9, `h ${h}, row ${y} (cut at ${cut.toFixed(1)}), column ${x}: ${near(y, x).toFixed(1)} of 255`);
    assert.ok(cut - from < h * 0.035, 'and it is cut soon after');
  }
  const src = fs.readFileSync(new URL('./scenery.ts', import.meta.url), 'utf8');
  assert.match(src, /of === 'far' && !\(high && high\.k > 0\) \? bankHides\(nearFrom\(\), stripTop\('mid', vh, ps\)\.dh \* HAZE\.h\) : Infinity/, 'nothing is cut where the near bank thins out, up a climb');
});
