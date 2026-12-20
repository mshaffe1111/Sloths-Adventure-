/**
 * A FALL'S BODIES are drawn with plain smoothing (ENG-FALLFRAME, the lead's ruling 12-19 8:31 PM): each body is a 168/233/355 x 598
 * picture stretched to its body box, and under the game's 'high' smoothing (engine.ts resizeCanvas) it cost 9.6-14.3 ms a frame at 4-5's
 * fall foot and 6.8-7.4 at 4-9's foot and far face; with 'low' (bilinear) 4.0-4.7 and 1.7-4.5, the water reading the same (the stills in
 * reference/qa-reports/ENG-FALLFRAME). Read on a recording context: every body draw is made under 'low', and the context's own quality
 * is given back after (the bodies only). RED on f3cb259a7 (the bodies drawn under 'high').
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

test("a fall's bodies are drawn with smoothing 'low', and the context's own quality is given back", async () => {
  const G = globalThis as unknown as Record<string, unknown>;
  const wasImage = G.Image;
  const doc = G.document as Record<string, unknown>;
  const wasCreate = doc.createElement;
  G.Image = class {
    onload: (() => void) | null = null;
    width = 4096; height = 4096; naturalWidth = 4096; naturalHeight = 4096; complete = true;
    src = '';
    decode() { return Promise.resolve(); }
    constructor() { setTimeout(() => this.onload?.(), 0); }
  };
  doc.createElement = () => {
    const c2 = new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : () => {}), set: () => true });
    return { width: 256, height: 512, style: {}, getContext: () => c2 };
  };
  const seen: string[] = [];
  const after: string[] = [];
  try {
    const { drawFallBodies, fallsArtReady } = await import('./w4FallsArt.ts');
    for (let i = 0; i < 80 && !fallsArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(fallsArtReady(), 'the stubbed sheet loaded');
    for (const box of [{ x: 2000, width: 340, top: 300, bottom: 1500 }, { x: 600, width: 160, top: 900, bottom: 1240 }, { x: 0, width: 900, top: -200, bottom: 2600 }]) {
      for (const [flow, alpha] of [[1, 1], [0.5, 1], [1, 0.4]]) {
        // (a recording context: its smoothing quality kept through save and restore, as a canvas keeps it)
        const st = { q: 'high' as string, stack: [] as string[] };
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => k === 'imageSmoothingQuality' ? st.q : k === 'save' ? () => st.stack.push(st.q) : k === 'restore' ? () => { st.q = st.stack.pop() ?? st.q; }
            : k === 'drawImage' ? () => { seen.push(st.q); } : () => {},
          set: (_t, k, v) => { if (k === 'imageSmoothingQuality') st.q = v; return true; },
        });
        drawFallBodies(ctx as unknown as CanvasRenderingContext2D, box, flow, 1.3, alpha);
        after.push(st.q);
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.ok(seen.length > 20, `bodies drawn (${seen.length})`);
  assert.deepEqual([...new Set(seen)], ['low'], "every body drawn under 'low'");
  assert.deepEqual([...new Set(after)], ['high'], "the context's own 'high' given back");
});
