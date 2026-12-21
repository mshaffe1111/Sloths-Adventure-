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

/**
 * A fall's faded bodies are drawn WHOLE, no column cut (the lead's ruling (A), 12-20 2:09 PM). ENG-FALLDRAW cut each faded body's clear
 * inner columns out of its source rect (4-42 upright 7.99 > 7.5 screens). Under the bodies' 'low' smoothing (ENG-FALLFRAME) a cut body no
 * longer drew exactly as the whole picture: the within-run uncut A/B at 4-5's fall foot read largest 2 upright / 3 sideways over its bar
 * of 1, and copies, snapped sides or exactly clear columns did not bring it back (logs/1220). Drawn whole it reads 0, and 4-42's
 * drawImageScreens is 7.46 of 7.5 (the margin is an engine-queue item: won back in 4-42's own draws, never by raising the limit).
 * Read on a recording context: every faded body draw takes its picture's full width onto its body's whole rect. RED on 5298df281.
 */
test("a fall's faded bodies are drawn whole: the picture's full width onto the body's whole rect", async () => {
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
  const made = new Set<unknown>();
  doc.createElement = () => {
    const c2 = new Proxy({} as Record<string, unknown>, { get: (_t, k) => (k === 'createLinearGradient' ? () => ({ addColorStop: () => {} }) : () => {}), set: () => true });
    const cv = { width: 256, height: 512, style: {}, getContext: () => c2 };
    made.add(cv);
    return cv;
  };
  const misses: string[] = [];
  let faded = 0;
  try {
    const { drawFallBodies, fallsArtReady, fallBodies, fallBodyRect } = await import('./w4FallsArt.ts');
    for (let i = 0; i < 80 && !fallsArtReady(); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(fallsArtReady(), 'the stubbed sheet loaded');
    for (const box of [{ x: 2080, width: 520, top: 0, bottom: 1400 }, { x: 600, width: 340, top: 900, bottom: 1240 }, { x: 0, width: 900, top: -200, bottom: 2600 }]) {
      const all = fallBodies(box.x, box.width);
      const rects = all.map((b) => ({ b, r: fallBodyRect(b, b.w, all.length) }));
      for (const t of [0, 0.37, 1.9]) {
        const ctx = new Proxy({} as Record<string, unknown>, {
          get: (_t, k) => k === 'drawImage' ? (...a: unknown[]) => {
            if (!made.has(a[0]) || a.length < 9) return;
            const W = (a[0] as { width: number }).width;
            const [sx, sw, dx, dw] = [a[1], a[3], a[5], a[7]] as number[];
            // (whole bodies overlap their neighbours by their spread: each draw is matched to the body whose rect it covers exactly)
            const hit = rects.find(({ r }) => Math.abs(dx - r.x0) < 1e-6 && Math.abs(dx + dw - r.x1) < 1e-6);
            if (!hit) return void misses.push(`fall at ${box.x}: a faded body drawn over ${dx.toFixed(1)}..${(dx + dw).toFixed(1)}, no body's whole rect`);
            faded++;
            if (sx !== 0 || Math.abs(sw - W) > 1e-9) misses.push(`fall at ${box.x} body ${hit.b.k} t ${t}: drawn from columns ${sx}..${sx + sw} of ${W}`);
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
  assert.ok(faded > 20, `faded bodies were drawn (${faded})`);
  assert.deepEqual(misses.slice(0, 6), [], `${misses.length} faded body draws not whole`);
});
