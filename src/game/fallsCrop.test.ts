/**
 * A FALL'S BODIES draw only inside its box (ENG-47B, the lead 12-19 2:35 PM: "find what is drawn that is never seen and stop drawing
 * it"): drawFallBodies clips to the box's top and foot, and laid its tiles whole from above the top to past the foot, so the parts the
 * clip cut away were still filled (drawcheck counts what drawImage fills: 4-42's fall over the moss, drawImageScreens 8.29 over 7.5
 * upright). Each tile is now cropped to the box: every drawImage's rows lie between the box's top and its foot. Read on a recording
 * context, a fall at several heights, widths and times. RED with the whole tiles (6fce0a655).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

test("a fall's bodies are drawn only between its box's top and foot (no tile part the clip would cut away)", async () => {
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
  const misses: string[] = [];
  try {
    const { drawFallBodies, fallsArtReady } = await import('./w4FallsArt.ts');
    for (let i = 0; i < 80 && !fallsArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(fallsArtReady(), 'the stubbed sheet loaded');
    for (const box of [{ x: 2000, width: 340, top: 300, bottom: 1500 }, { x: 600, width: 160, top: 900, bottom: 1240 }, { x: 0, width: 900, top: -200, bottom: 2600 }]) {
      for (const t of [0, 0.37, 1.9, 7.25]) {
        // (a recording context: each drawImage's rows in world y, under the translations it was drawn in)
        let ty = 0;
        const stack: number[] = [];
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => k === 'save' ? () => stack.push(ty) : k === 'restore' ? () => { ty = stack.pop() ?? 0; }
            : k === 'translate' ? (_x: number, y: number) => { ty += y; }
            : k === 'drawImage' ? (...a: number[]) => {
              const [y, h] = a.length >= 9 ? [a[6], a[8]] : [a[2], a[4]];
              const y0 = ty + y, y1 = ty + y + h;
              if (y0 < box.top - 0.01 || y1 > box.bottom + 0.01) misses.push(`fall at ${box.x} (${box.top}-${box.bottom}) t ${t}: a tile drawn ${y0.toFixed(1)}-${y1.toFixed(1)}`);
            } : () => {},
          set: () => true,
        });
        drawFallBodies(ctx as unknown as CanvasRenderingContext2D, box, 1, t);
      }
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.deepEqual(misses.slice(0, 6), [], `${misses.length} tile parts outside their box`);
});
