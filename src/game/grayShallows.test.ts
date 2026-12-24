/** GRAY OVER A FLOOR CLOSE UNDER IT bubbles, and nothing else does (grayShallows.ts, ENG-W6MUD). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubbleAt, bubblePlaces, GRAY_BUBBLE, GrayShallows, sinceAt } from './grayShallows.ts';
import { GRAY_ANKLE, type OpenWaterRow } from './openWater.ts';
import type { Platform } from './types.ts';

const Y = 1600, X1 = 1400;
const floor = (x: number, width: number, y: number, height = 40): Platform => ({ id: x, x, y, width, height, type: 'solid' }) as unknown as Platform;
const roots = [[200, 340], [480, 620], [760, 900]].map(([x0, x1]) => ({ x0, x1, up: 22 }));
const stumps = roots.map((r) => floor(r.x0, r.x1 - r.x0, Y - r.up, 52));
const gray: OpenWaterRow = { kind: 'gray', x0: 0, x1: X1, y: Y, bed: Y + 300, roots };
const water = (r: OpenWaterRow, limb: Platform[], more = {}) => ({ platforms: [...stumps, ...limb], openWater: [r], ...more });
const limb = floor(0, 800, Y + 30);

test('only where a floor lies so near under the gray that he may take it for one, between the footholds, and never over the deep', () => {
  const at = bubblePlaces(water(gray, [limb]));
  assert.ok(at.length >= 5, `${at.length}`);
  for (const q of at) {
    assert.ok(q.x > limb.x && q.x < limb.x + limb.width, `${q.x}: over the limb`);
    assert.ok(roots.every((r) => q.x < r.x0 - 10 || q.x > r.x1 + 10), `${q.x}: not under a root`);
  }
  // (every gap over the limb has one: he sees it before he steps in)
  for (const [a, b] of [[0, 200], [340, 480], [620, 760]]) assert.ok(at.some((q) => q.x > a && q.x < b), `${a}..${b}`);
  assert.equal(bubblePlaces(water(gray, [])).length, 0, 'the deep never bubbles');
  for (const d of [30, 40]) assert.ok(bubblePlaces(water(gray, [floor(0, 800, Y + d)])).length > 0, `a limb ${d} px under`);
  assert.equal(bubblePlaces(water(gray, [floor(0, 800, Y + GRAY_BUBBLE.under + 2)])).length, 0, 'a floor that deep is the deep');
  assert.equal(bubblePlaces(water(gray, [floor(0, 800, Y + GRAY_ANKLE)])).length, 0, 'what only wets his feet costs nothing, and says nothing');
  assert.equal(bubblePlaces(water({ ...gray, kind: 'clear' }, [limb])).length, 0, 'clear water he can see into has none');
});

test('none where rings warn, and none in a level with a herd: there bubbles mean something else', () => {
  const near = bubblePlaces(water(gray, [limb], { ringsUp: [{ at: 410, up: 'otter' }] }));
  assert.ok(near.every((q) => Math.abs(q.x - 410) >= GRAY_BUBBLE.shy), `${near.map((q) => q.x)}`);
  assert.equal(bubblePlaces(water(gray, [limb], { ringsUp: [{ at: 'him', up: 'otter' }] })).length, 0);
  assert.equal(bubblePlaces(water(gray, [limb], { neighbours: { rows: [], herds: [] } })).length, 0);
});

test('at every moment one stands in every gap, big enough to see, in view of whoever stands before the water; each grows slowly, then pops, and is gone', () => {
  const at = bubblePlaces(water(gray, [limb]));
  const stands = (k: number, t: number) => { const b = bubbleAt(sinceAt(k, t)); return !!b && !b.pop && b.size > 0.4; };
  // (in every gap wide enough for two, one of them; and in any stretch as wide as an upright phone sees)
  for (let t = 0; t < 30; t += 0.03) {
    for (const [a, c] of [[0, 200], [340, 480], [620, 760]]) assert.ok(at.some((q, k) => q.x > a && q.x < c && stands(k, t)), `the gap at ${a}, ${t.toFixed(2)} s`);
    for (let x = 0; x + 390 <= 760; x += 50) assert.ok(at.some((q, k) => q.x >= x && q.x <= x + 390 && stands(k, t)), `${x} at ${t.toFixed(2)} s`);
  }
  assert.ok(bubbleAt(0.1)!.size < 0.2 && bubbleAt(GRAY_BUBBLE.swell - 0.1)!.size > 0.9);
  assert.ok(bubbleAt(GRAY_BUBBLE.swell + 0.1)!.pop > 0);
  assert.equal(bubbleAt(GRAY_BUBBLE.swell + GRAY_BUBBLE.gone), null);
});

test('in a water that turns, only where the mud has got to; none where the gray has light on it; and never drawn over a floor a tide has left', () => {
  const g = globalThis as { document?: unknown }, had = g.document, at: number[] = [];
  // (a page that only counts what is stamped)
  const ctx = new Proxy({}, { get: (_, k) => (k === 'drawImage' ? (_img: unknown, x: number, _y: number, w: number) => at.push(x + w / 2) : k === 'globalAlpha' ? 1 : () => ({ addColorStop() {} })), set: () => true }) as unknown as CanvasRenderingContext2D;
  g.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
  const view = { x0: 0, x1: X1, y0: Y - 400, y1: Y + 400 };
  const drawn = (r: OpenWaterRow, front?: number, down = 0) => {
    const row = { ...r }, s = new GrayShallows(water(row, [limb]), [row]);
    row.y += down; at.length = 0;
    for (let t = 0; t < 5; t += 0.1) s.draw(ctx, t, view, () => front);
    return at.slice();
  };
  try {
    const turns: OpenWaterRow = { ...gray, kind: 'clear', mud: { from: 'right', at: 1200 } };
    assert.ok(drawn(gray).length > 0);
    assert.equal(drawn(turns).length, 0, 'still blue');
    const part = drawn(turns, 420);
    assert.ok(part.length > 0 && part.every((x) => x > 420), 'only behind the front');
    assert.equal(drawn(gray, undefined, 25).length, 0, 'the water has gone down under the floor');
    assert.equal(bubblePlaces(water({ ...gray, lights: [{ x: 400, r: 90 }] } as OpenWaterRow, [limb])).length, 0);
  } finally { if (had === undefined) delete g.document; else g.document = had; }
});
