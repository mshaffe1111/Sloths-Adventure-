/**
 * A STONE SENTRY IS DRAWN THROUGH THE FINEST FILTER, ON A LEAN LEVEL TOO (ENG-LIGHT, 12-24): he is small and comes off a big picture; through the plain one a lean level's world is drawn
 * with (lean.ts) his edge and his spear stood jagged in 7-8 and 7-9. Both that draw him: the man who sleeps and wakes (sentryArt.ts), and the one who fights (sentrySprite.ts).
 *   npx tsx --test src/game/sentryFine.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

test('every picture of him asks for the finest filter, and the level\'s own is back after him', async () => {
  // (a page whose pictures arrive at once, and whose canvases say through which filter each picture came)
  const drawn: string[] = [];
  const context = (canvas: unknown, note: boolean) => {
    const kept: string[] = [], st: Record<string, unknown> = { canvas, imageSmoothingQuality: 'low', globalAlpha: 1 };
    const own: Record<string, unknown> = {
      save: () => void kept.push(st.imageSmoothingQuality as string), restore: () => void (st.imageSmoothingQuality = kept.pop() ?? st.imageSmoothingQuality),
      drawImage: () => { if (note) drawn.push(st.imageSmoothingQuality as string); },
      getImageData: (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }),
    };
    return new Proxy(own, { get: (t, k) => t[k as string] ?? st[k as string] ?? (() => {}), set: (_t, k, v) => ((st[k as string] = v), true) }) as unknown as CanvasRenderingContext2D;
  };
  const G = globalThis as unknown as Record<string, unknown>, was = { Image: G.Image, create: (G.document as Record<string, unknown>).createElement };
  G.Image = class { onload?: () => void; naturalWidth = 4096; naturalHeight = 4096; width = 4096; height = 4096; complete = true; set src(_u: string) { queueMicrotask(() => this.onload?.()); } };
  (G.document as Record<string, unknown>).createElement = () => { const c: Record<string, unknown> = { width: 1, height: 1, style: {}, addEventListener() {} }; const g = context(c, false); c.getContext = () => g; return c; };
  try {
    const { sentryReady, drawSentrySprite } = await import('./sentrySprite.ts'), { drawSentryMan } = await import('./sentryArt.ts');
    sentryReady(); await new Promise((r) => setTimeout(r, 5));
    assert.ok(sentryReady(), 'his sheets are in');
    const ctx = context({ width: 800, height: 400 }, true);
    for (const awake of [false, true]) {
      drawn.length = 0;
      drawSentryMan(ctx, { row: { x: 100 }, x: 100, y: 300, face: 1, phase: awake ? 'awake' : 'asleep', t: 1, eyes: awake ? 1 : 0, moss: awake ? 0.6 : 0, peeks: 0, ears: 0, sneeze: 0, stir: 0, yawn: 0, down: 0, dust: 0, goes: false, gone: 0 } as never, 1);
      assert.ok(drawn.length >= (awake ? 2 : 1), `${drawn.length} pictures of him`); assert.deepEqual([...new Set(drawn)], ['high'], awake ? 'awake, his moss lifted' : 'asleep');
      assert.equal(ctx.imageSmoothingQuality, 'low', 'and the level goes on through its own');
    }
    drawn.length = 0;
    assert.ok(drawSentrySprite(ctx, { id: 1, x: 100, y: 300, width: 60, height: 70, state: 'patrol', stateT: 0, vx: 0, vy: 0, direction: 1, koTimer: 0 } as never, 1));
    assert.deepEqual([...new Set(drawn)], ['high'], 'the one who fights'); assert.equal(ctx.imageSmoothingQuality, 'low');
  } finally { G.Image = was.Image; (G.document as Record<string, unknown>).createElement = was.create; }
});
