/**
 * A FALL'S FADED BODIES are drawn from whole pictures, never a cut source (ENG-FALLFRAME, the lead's ruling 12-19 8:44 PM): under the
 * bodies' 'low' smoothing, a body drawn from a source rect cut at its clear columns (ENG-FALLDRAW fadedCols) sampled the cut edge
 * differently from the whole picture (the within-run uncut A/B at 4-5's fall foot: largest 2 upright, 3 sideways; its bar is 1). Now
 * each faded body's visible columns are copied 1:1 into their own canvas once, and that canvas is drawn across its whole width: the
 * same area drawn as the cut, no clip, and the edge sampled as a whole picture's. Read on a recording context: every body draw's
 * source starts at column 0 and spans its image's width. RED on 5298df281 (the faded bodies cut from column c0).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';

test("a fall's faded bodies are drawn from whole pictures (column 0, the image's full width), the same columns as the cut", async () => {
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
  // (a canvas keeps the size it is given: the copies' widths are read back)
  doc.createElement = () => {
    const c2 = new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'isContextLost' ? undefined : k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}), set: () => true });
    return { width: 300, height: 150, style: {}, getContext: () => c2 };
  };
  const cut: string[] = [];
  let faded = 0;
  try {
    const { drawFallBodies, fallsArtReady, fadedCols } = await import('./w4FallsArt.ts');
    for (let i = 0; i < 80 && !fallsArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(fallsArtReady(), 'the stubbed sheet loaded');
    for (const box of [{ x: 2000, width: 900, top: 300, bottom: 1500 }, { x: 0, width: 1800, top: -200, bottom: 2600 }]) {
      const ctx = new Proxy({} as Record<string, unknown>, {
        get: (_t, k) => k === 'drawImage' ? (img: { width: number; fallWhole?: { width: number }; fallC0?: number }, ...a: number[]) => {
          if (img.width === 4096) return; // the sheet itself (an edge body, not faded)
          faded++;
          const [sx, , sw] = a;
          if (sx !== 0 || Math.abs(sw - img.width) > 1e-9) cut.push(`a body drawn from columns ${sx}..${sx + sw} of ${img.width}`);
          // the copy holds the same columns the cut drew (fadedCols of the whole faded picture)
          if (img.fallWhole) {
            const c = fadedCols(img.fallWhole.width, true, true), l = fadedCols(img.fallWhole.width, true, false), r = fadedCols(img.fallWhole.width, false, true);
            assert.ok([c, l, r].some((q) => q.c0 === img.fallC0 && q.c1 - q.c0 === img.width), `the copy is a cut's columns (c0 ${img.fallC0}, ${img.width} wide of ${img.fallWhole.width})`);
          } else cut.push(`a faded body drawn from a picture that is not its columns' copy (${img.width} wide)`);
        } : () => {},
        set: () => true,
      });
      drawFallBodies(ctx as unknown as CanvasRenderingContext2D, box, 1, 1.3);
    }
  } finally {
    G.Image = wasImage;
    doc.createElement = wasCreate;
  }
  assert.ok(faded > 10, `faded bodies drawn (${faded})`);
  assert.deepEqual(cut.slice(0, 4), [], `${cut.length} cut draws`);
});
