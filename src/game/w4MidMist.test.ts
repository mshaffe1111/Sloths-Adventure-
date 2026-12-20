/**
 * ENG-W4MID (the lead 12-20): a mist band's settle glow (4-6, 4-9) tells the truth too. Its spot counts him while his middle is inside
 * its ends (patience.ts onSpot); the glow had no rim and reached 20 px past each end. Now a faint rim is drawn AT the spot's ends (w4Kit.ts
 * SPOT_MARK) and the glow stays soft past it: centred counts, a middle inside the rim counts, just outside it does not.
 * (drawSettleGlow is exported for this test: RED on a base without the change by its missing export.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawSettleGlow } from './w4Play.ts';
import { onSpot, type PatienceSpot } from './patience.ts';

test("a mist band's spot: a rim drawn at its own ends; his middle inside it counts, just outside it does not", () => {
  const ellipses: Array<{ x: number; y: number; rx: number }> = [];
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1 } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'ellipse') return (x: number, y: number, rx: number) => ellipses.push({ x, y, rx });
      if (k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const M: PatienceSpot = { kind: 'mist', x0: 5200, x1: 5340, y: 2400, fill: 3 };
  drawSettleGlow(ctx, M, 0, 1);
  const rim = ellipses.find((e) => e.x === (M.x0 + M.x1) / 2 && e.y === M.y - 4);
  assert.ok(rim, `a rim at the spot (${JSON.stringify(ellipses)})`);
  assert.equal(rim.x - rim.rx, M.x0, 'its left end at the spot\'s');
  assert.equal(rim.x + rim.rx, M.x1, 'its right end at the spot\'s');
  assert.ok(onSpot(M, rim.x, M.y), 'drawn centred counts');
  assert.ok(onSpot(M, rim.x - rim.rx, M.y) && onSpot(M, rim.x + rim.rx, M.y), 'at the rim counts');
  assert.ok(!onSpot(M, rim.x - rim.rx - 1, M.y) && !onSpot(M, rim.x + rim.rx + 1, M.y), 'just outside it does not');
  // (settled: no glow, no rim)
  ellipses.length = 0;
  drawSettleGlow(ctx, M, 1, 1);
  assert.equal(ellipses.length, 0, 'once the mist has settled, no rim');
});
