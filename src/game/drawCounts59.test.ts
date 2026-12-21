// ENG-DRAW59: the per-frame draw path of World 5's light and World 9's plants stays within the draw check's limits (PERFORMANCE-RULES
// §2.3 and §8.1). World 5's light makes its gradients once per mood, whatever the view's size and the time (the camera's zoom eases, so
// the view's size changes from frame to frame); a fern frond is two leaflet fills and one stroke, whatever its length; an ohia's pompoms
// are two strokes a tip. Counted on a recording context, the same calls the draw check counts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawCake, drawThread, drawW5Light } from './w5Look.ts';
import { fernFrond } from './flora.ts';
import { EXTRA_PLANTS } from './envPlants.ts';
import { cachedRadialGradient } from './gradCache.ts';
import { tone } from './artKit.ts';
import type { Look } from './scenery.ts';

function recorder() {
  const n: Record<string, number> = {};
  const grad = () => ({ addColorStop() {} });
  const target: Record<string, unknown> = {
    createLinearGradient: () => ((n.gradients = (n.gradients || 0) + 1), grad()),
    createRadialGradient: () => ((n.gradients = (n.gradients || 0) + 1), grad()),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
  // (save and restore keep the alpha and the blend, as a canvas does)
  const stack: unknown[][] = [];
  target.save = () => stack.push([target.globalAlpha, target.globalCompositeOperation]);
  target.restore = () => {
    const st = stack.pop();
    if (st) [target.globalAlpha, target.globalCompositeOperation] = st;
  };
  const ctx = new Proxy(target, {
    get(t, k: string) {
      if (k in t) return t[k];
      return (..._a: unknown[]) => {
        n[k] = (n[k] || 0) + 1;
      };
    },
    set(t, k: string, v) {
      t[k] = v;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, n, fills: () => (n.fill || 0) + (n.fillRect || 0), strokes: () => n.stroke || 0 };
}
const dice = (seed: number) => {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};

test('World 5 light: its gradients are made once per mood, not on each frame as the view size and time change', () => {
  const { ctx, n } = recorder();
  for (const mood of ['gold', 'dusk', 'twilight'] as const) {
    const before = n.gradients || 0;
    for (let f = 0; f < 30; f++) drawW5Light(ctx, 440 + f * 3.7, 960 - f * 2.1, mood, f / 30);
    const made = (n.gradients || 0) - before;
    assert.ok(made <= 3, `${mood}: ${made} gradients over 30 frames of a changing view (made once each, at most 3)`);
  }
  // (and the moods again: nothing new)
  const again = n.gradients || 0;
  for (const mood of ['gold', 'dusk', 'twilight'] as const) drawW5Light(ctx, 812, 377, mood, 2);
  assert.equal((n.gradients || 0) - again, 0);
});

test('a fern frond is two leaflet fills (one per colour) and one stroke, whatever its length', () => {
  const t = tone('#7ab04a', '#0a1a06');
  for (const len of [20, 40, 90, 200]) {
    const { ctx, fills, strokes } = recorder();
    fernFrond(ctx, 100, 200, len, -Math.PI / 2 + 0.3, t, dice(len), 0.7);
    assert.equal(fills(), 2, `len ${len}: ${fills()} fills`);
    assert.equal(strokes(), 1, `len ${len}: ${strokes()} strokes`);
  }
});

test('an ohia is its trunk, two branches and 11 pompom strokes a tip (each run of one colour, in the threads\' own order)', () => {
  const look = { leaves: ['#7ab04a', '#c8c02a'], ground: { outline: '#111', stone: '#777' }, haze: '#999' } as unknown as Look;
  const { ctx, strokes } = recorder();
  EXTRA_PLANTS.ohia.draw(ctx, 100, 300, 40, look, dice(7));
  assert.equal(strokes(), 1 + 2 + 3 * 11, `${strokes()} strokes`);
});

test('gradCache: a radial gradient with the same circles and stops is made once per context', () => {
  const { ctx, n } = recorder();
  const stops = [[0, 'rgba(255, 220, 140, 0.5)'], [1, 'rgba(255, 220, 140, 0)']] as const;
  const a = cachedRadialGradient(ctx, 0, 0, 2, 0, 0, 34, stops);
  assert.equal(cachedRadialGradient(ctx, 0, 0, 2, 0, 0, 34, stops), a);
  assert.notEqual(cachedRadialGradient(ctx, 0, 0, 2, 0, 0, 35, stops), a);
  assert.equal(n.gradients, 2);
});

test('a see-through or faded frond keeps one fill a leaflet (overlaps were darker; one path would paint them once)', () => {
  const t = tone('#7ab04a', '#0a1a06');
  const faded = recorder();
  faded.ctx.globalAlpha = 0.5;
  fernFrond(faded.ctx, 100, 200, 40, -Math.PI / 2, t, dice(3), 0.7);
  assert.equal(faded.fills(), 2 * (Math.max(10, Math.round(40 / 7)) - 1));
  const glass = recorder();
  fernFrond(glass.ctx, 100, 200, 40, -Math.PI / 2, { ...t, light: 'rgba(120,200,90,0.6)' }, dice(3), 0.7);
  assert.equal(glass.fills(), 2 * (Math.max(10, Math.round(40 / 7)) - 1));
});

test('World 5 cake halo and thread glint: their glows are made once, not each frame', () => {
  const { ctx, n } = recorder();
  for (let f = 0; f < 30; f++) {
    drawCake(ctx, 300, 200, 26, f / 30, true, true);
    drawThread(ctx, 100, 400, 220, 0, 1 + f / 30);
  }
  assert.ok((n.gradients || 0) <= 2, `${n.gradients} gradients over 30 frames`);
});
