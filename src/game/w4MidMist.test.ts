/**
 * ENG-W4MID (the lead 12-20): a mist band's settle glow (4-6, 4-9) tells the truth too. Its spot counts him while his middle is inside
 * its ends (patience.ts onSpot); the glow had no rim and reached 20 px past each end. Now its glow carries a brighter band AT the spot's
 * ends (a band in the glow's own fill: the mist's software-canvas test draws fills only, mistLook.test.ts), and stays soft past it:
 * centred counts, a middle at the band counts, just outside it does not.
 * (drawSettleGlow is exported for this test: RED on a base without the change by its missing export.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawSettleGlow } from './w4Play.ts';
import { onSpot, type PatienceSpot } from './patience.ts';

test("a mist band's spot: its glow's bright rim band at the spot's own ends; his middle inside it counts, just outside it does not", () => {
  const grads: Array<{ r1: number; stops: Array<[number, number]> }> = [];
  const alpha = (c: string) => Number(/,\s*([\d.]+)\)$/.exec(c)?.[1] ?? 0);
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1 } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'createRadialGradient') return (_x0: number, _y0: number, _r0: number, _x1: number, _y1: number, r1: number) => {
        const g = { r1, stops: [] as Array<[number, number]> };
        grads.push(g);
        return { addColorStop: (at: number, c: string) => g.stops.push([at, alpha(c)]) };
      };
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  const M: PatienceSpot = { kind: 'mist', x0: 5200, x1: 5340, y: 2400, fill: 3 };
  drawSettleGlow(ctx, M, 0, 1);
  const g = grads[0];
  assert.ok(g, 'the settle glow');
  // (the rim: a stop brighter than both its neighbours, inside the glow)
  const peaks = g.stops.filter(([at, a], i) => i > 0 && i < g.stops.length - 1 && a > g.stops[i - 1][1] && a > g.stops[i + 1][1]);
  assert.equal(peaks.length, 1, `one bright rim band (${JSON.stringify(g.stops)})`);
  const rim = peaks[0][0] * g.r1;
  assert.ok(Math.abs(rim - (M.x1 - M.x0) / 2) < 1e-6, `at the spot's ends: half-width ${rim}`);
  const cx = (M.x0 + M.x1) / 2;
  assert.ok(onSpot(M, cx, M.y), 'drawn centred counts');
  assert.ok(onSpot(M, cx - rim, M.y) && onSpot(M, cx + rim, M.y), 'at the rim counts');
  assert.ok(!onSpot(M, cx - rim - 1, M.y) && !onSpot(M, cx + rim + 1, M.y), 'just outside it does not');
  grads.length = 0;
  drawSettleGlow(ctx, M, 1, 1);
  assert.equal(grads.length, 0, 'once the mist has settled, no glow and no rim');
});
