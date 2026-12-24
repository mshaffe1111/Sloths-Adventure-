/**
 * THE GRAY'S FRONT AS IT COMES (openWaterArt.ts drawMud; the lead, 12-23, on 6-4: it was an upright olive wall): rolls that reach further the deeper, tongues ahead along the
 * sand, breathing slowly, in the hour's own gray; nothing of it in the water as it starts, and no dearer than the wall was.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawMud, edgeCloud, edgeFar, edgeRolls, WATER_FRAMES } from './openWaterArt.ts';
import { MUD, mudStart, type OpenWaterRow } from './openWater.ts';

const W = WATER_FRAMES.mudEdge.w;
/** how far out it is still half solid, `u` of the way down */
const half = (u: number) => { let x = W; while (x > 0 && edgeCloud(x, u, W) < 0.5) x--; return x; };

test('it is no upright wall: short under the waves, longer the deeper, in rolls, with a tongue far ahead along the sand; soft at its rim', () => {
  assert.ok(half(0.1) < W * 0.2 && half(0.6) > half(0.1) + W * 0.1 && edgeRolls(1, W) > edgeRolls(0.05, W) + W * 0.3);
  assert.ok(half(0.86) > half(0.76) + W * 0.2, `the lowest tongue: ${half(0.86)} by ${half(0.76)}`);
  let turns = 0;
  for (let u = 0.02, was = 0; u < 0.98; u += 0.005) { const d = Math.sign(edgeRolls(u + 0.005, W) - edgeRolls(u, W)); if (was && d && d !== was) turns++; if (d) was = d; }
  assert.ok(turns >= 8, `${turns} turns down its height`);
  for (let u = 0.05; u < 1; u += 0.1) { let soft = 0; for (let x = 0; x < W; x++) { const a = edgeCloud(x, u, W); if (a > 0.05 && a < 0.95) soft++; } assert.ok(soft >= 15, `soft at ${u.toFixed(2)}: ${soft} px`); }
});

test('no slice is cut short of the cloud in it, and none of it is in the water as it starts; it breathes, and its solid side never moves', () => {
  for (let i = 0; i < 20; i++) for (let u = i / 20; u <= (i + 1) / 20; u += 0.01) for (let x = Math.ceil(edgeFar(i / 20, (i + 1) / 20, W) * W) + 1; x < W; x++) assert.ok(edgeCloud(x, u, W) < 0.12, `slice ${i}: ${edgeCloud(x, u, W).toFixed(2)} at ${x}`);
  const spans = (row: OpenWaterRow, front: number, dir: 1 | -1, t: number) => {
    const out: Array<[number, number]> = [], edge: Array<[number, number]> = [];
    let ox = 0, sx = 1;
    const ctx = { globalAlpha: 1, save() {}, restore() { ox = 0; sx = 1; }, translate(x: number) { ox += x; }, scale(x: number) { sx *= x; }, rotate() {}, getTransform: () => ({ a: 2, d: 2, f: 0 }),
      drawImage(_: unknown, ...n: number[]) { const x = n.length > 4 ? n[4] : n[0], w = n.length > 4 ? n[6] : n[2], a = ox + sx * x, b = ox + sx * (x + w); out.push([Math.min(a, b), Math.max(a, b)]); if (ox === front) edge.push(out[out.length - 1]); } } as unknown as CanvasRenderingContext2D;
    drawMud(ctx, row, front, dir, t, { x0: -1e5, x1: 1e5, y0: -1e5, y1: 1e5 });
    return { all: out, edge };
  };
  for (const from of ['left', 'right'] as const) {
    const row = { kind: 'clear', x0: 600, x1: 4000, y: 784, bed: 1500, mud: { from, at: 980 } } as OpenWaterRow, dir = from === 'left' ? 1 : -1, start = mudStart(row);
    assert.equal(spans(row, start, dir, 0).all.length, 0, `${from}: nothing drawn as it starts`);
    assert.ok(MUD.edge >= W * 0.54 * 0.99);
    const on = start + dir * 1500, a = spans(row, on, dir, 0), b = spans(row, on, dir, 1.5);
    // (its body, 20 slices, its billows; and the drowned trees behind it, come in from nothing in 9 steps, a picture every 640 px)
    assert.ok(a.all.length >= 20 && a.all.length <= 42 && a.edge.length === 20 && b.edge.length === 20, `${a.all.length} pictures laid, ${a.edge.length} slices`);
    const near = (q: [number, number]) => (dir > 0 ? q[0] : q[1]), far = (q: [number, number]) => (dir > 0 ? q[1] : q[0]);
    for (let i = 0; i < 20; i++) assert.ok(Math.abs(near(a.edge[i]) - on) < 0.01 && Math.abs(near(b.edge[i]) - on) < 0.01, 'from its front on, always');
    assert.ok(a.edge.filter((q, i) => Math.abs(far(q) - far(b.edge[i])) > 1).length >= 14, 'its slices breathe');
    for (const q of [...a.all, ...b.all]) assert.ok(q[0] >= row.x0 - 60 && q[1] <= row.x1 + 60, 'inside its water');
  }
});
