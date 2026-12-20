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
 * A fall's INNER body sides are not drawn where their picture is clear (ENG-FALLDRAW, the lead 12-19: 4-42 upright 7.99 > 7.5 at x 2350):
 * where two bodies meet, each is drawn wider by INNER_SPREAD with its picture faded to clear over its spray edge (fallFade e0), and those
 * clear columns were drawn (drawcheck counts their area; they change no pixel). Every faded body's drawImage now starts past its inner
 * side's clear columns (two clear columns kept at the cut). Read on a recording context, falls of several widths, at several times. RED
 * with the whole pictures (50a044d00: every inner side from column 0).
 */
test("a fall's bodies leave out their inner sides' clear columns", async () => {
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
    const { drawFallBodies, fallsArtReady, fallBodies, fallBodyRect, fallFade } = await import('./w4FallsArt.ts');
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
            const mid = dx + dw / 2;
            const hit = rects.find(({ r }) => mid > r.x0 && mid < r.x1);
            if (!hit) return void misses.push(`fall at ${box.x}: a faded body drawn at ${dx.toFixed(1)} in no body's rect`);
            faded++;
            const inL = hit.b.k > 0, inR = hit.b.k < all.length - 1;
            const e0 = fallFade(inL && inR ? 2 : 1).e0 * W;
            if (inL && sx < e0 - 2.5) misses.push(`fall at ${box.x} body ${hit.b.k} t ${t}: drawn from column ${sx} of ${W}, its first ${e0.toFixed(1)} clear`);
            if (inR && sx + sw > W - e0 + 2.5) misses.push(`fall at ${box.x} body ${hit.b.k} t ${t}: drawn to column ${sx + sw} of ${W}, its last ${e0.toFixed(1)} clear`);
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
  assert.deepEqual(misses.slice(0, 6), [], `${misses.length} faded body draws over their clear columns`);
});
