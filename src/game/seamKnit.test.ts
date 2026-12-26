/**
 * THE SEAMSTRESS KNITS FROM A SMALL SHEET (w5Creatures.ts seamKnit, tools/art/w5/seamknit.py): her 25 knitting frames, cut out of her clip
 * sheet. With the whole sheet and its copy at the screen's size, 5-4 held 92 MB for one small figure.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEAMSTRESS_ANIM, SEAMSTRESS_SEQ } from './seamstressAnimData.ts';
import { SEAMSTRESS_KNIT, SEAMSTRESS_KNIT_SIZE } from './seamstressKnitData.ts';

test('every knitting frame is there at its own size, with its own anchor, and none overlaps another', () => {
  const names = [...new Set(SEAMSTRESS_SEQ.idle)];
  assert.deepEqual(Object.keys(SEAMSTRESS_KNIT).sort(), [...names].sort());
  for (const n of names) {
    const a = SEAMSTRESS_ANIM[n], b = SEAMSTRESS_KNIT[n];
    assert.deepEqual([b.w, b.h, b.ax, b.ay, b.x % 8, b.y % 8], [a.w, a.h, a.ax, a.ay, a.x % 8, a.y % 8], n);
    assert.ok(b.x >= 8 && b.y >= 8 && b.x + b.w + 8 <= SEAMSTRESS_KNIT_SIZE.w && b.y + b.h + 8 <= SEAMSTRESS_KNIT_SIZE.h, `${n} inside the sheet`);
    for (const m of names) {
      if (m === n) continue;
      const c = SEAMSTRESS_KNIT[m];
      assert.ok(b.x + b.w + 8 <= c.x || c.x + c.w + 8 <= b.x || b.y + b.h + 8 <= c.y || c.y + c.h + 8 <= b.y, `${n} and ${m} are 8 px apart`);
    }
  }
  assert.ok((SEAMSTRESS_KNIT_SIZE.w * SEAMSTRESS_KNIT_SIZE.h * 4) / 1048576 < 12);
});

test('a stage where she knits asks for the small sheet and her stills, never the whole one; any other pose asks for it', async () => {
  const asked: string[] = [];
  class FakeImage {
    onload: (() => void) | null = null;
    naturalWidth = 64;
    naturalHeight = 64;
    set src(v: string) { asked.push(v.split('/').pop()!); queueMicrotask(() => this.onload?.()); }
    decode() { return Promise.resolve(); }
  }
  (globalThis as Record<string, unknown>).Image = FakeImage;
  const { drawSeamstress, warmW5Seamstress } = await import('./w5Creatures.ts');
  const ctx = new Proxy({} as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : k === 'getTransform' ? () => ({ a: 2, b: 0 }) : () => undefined), set: (o, k: string, v) => { o[k] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  (document as unknown as { createElement: () => unknown }).createElement = () => ({ width: 0, height: 0, getContext: () => ctx, addEventListener() {} });
  warmW5Seamstress();
  for (let i = 0; i < 40; i++) {
    drawSeamstress(ctx, 0, 0, 1, 'idle', i / 8);
    await new Promise((r) => setTimeout(r, 0));
  }
  assert.deepEqual([...new Set(asked)].sort(), ['seamstress-knit.webp', 'seamstress-poses.webp']);
  drawSeamstress(ctx, 0, 0, 1, 'tell', 1, 0.5);
  assert.ok(asked.includes('seamstress-anim.webp'));
});
