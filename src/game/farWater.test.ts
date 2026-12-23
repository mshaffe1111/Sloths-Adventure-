/** THE LIGHTS ON THE DARK WATER UNDER THE BACKDROP (farWater.ts): water, not a blank, and never a water's top. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawFarLights, FAR_WATER, farGlints, farLights } from './farWater.ts';

test('longer, wider apart and dimmer the nearer; none so long it is a line across the view, where a water\'s top is one', () => {
  const l = farLights(), far = l.filter((q) => q.y < FAR_WATER.h * 0.3), near = l.filter((q) => q.y > FAR_WATER.h * 0.6);
  const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(far.length > near.length && near.length >= 4, `${far.length} far, ${near.length} near`);
  assert.ok(mean(near.map((q) => q.long)) > mean(far.map((q) => q.long)) * 1.3 && mean(near.map((q) => q.a)) < mean(far.map((q) => q.a)) * 0.7);
  assert.ok(Math.max(...l.map((q) => q.long)) < 340 && Math.max(...l.map((q) => q.a)) < 0.5);
  for (const q of l) assert.ok(q.y - q.thick > 0 && q.y + q.thick < FAR_WATER.h, `none cut at its picture's top or foot: ${q.y.toFixed(0)}`);
});

test('each glint is stamped by itself wherever a copy of it is in the view, small and few; none where the strip\'s foot is out of it', () => {
  for (const [vw, vh] of [[390, 844], [844, 390], [1280, 720]]) for (const x0 of [0, -311.5, -4000]) {
    const at: number[][] = [], ctx = { drawImage: (_: unknown, ...n: number[]) => at.push(n) } as unknown as CanvasRenderingContext2D, s = 0.8, y = vh - 300;
    drawFarLights(ctx, '#eefbe8', x0, y, vw, vh, s);
    let want = 0;
    for (const g of farGlints()) for (let n = -20; n < 20; n++) { const x = x0 + g.x * s + n * FAR_WATER.w * s; if (x + g.w * s > 0 && x < vw && y + g.y * s < vh) { want++; assert.ok(at.some((q) => Math.abs(q[4] - x) < 0.01 && Math.abs(q[5] - y - g.y * s) < 0.01), 'a glint missing'); } }
    assert.equal(at.length, want);
    assert.ok(at.length >= 3 && at.length <= (vw > 1000 ? 40 : 30), `${at.length} stamps at ${vw}`);
    assert.ok(at.reduce((a, q) => a + q[6] * q[7], 0) < (2 / 3) * vw * Math.min(300, FAR_WATER.h * s), `${(at.reduce((a, q) => a + q[6] * q[7], 0) / (vw * vh)).toFixed(3)} of the view: over two thirds of what the one sheet covered`);
    at.length = 0;
    drawFarLights(ctx, '#eefbe8', x0, vh + 3, vw, vh, s);
    assert.equal(at.length, 0);
  }
});
