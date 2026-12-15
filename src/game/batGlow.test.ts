/**
 * The flying bat's eye glow is BAKED ONCE (ENG-BAT): batArt.ts drawBatSweep built a new radial gradient for every flying bat every frame,
 * and 3-9's parade of bat runners took drawcheck's gradients a frame to 2.50 sideways (limit 2; PERFORMANCE-RULES §8). The glow is now
 * one small picture built on first use and stamped with the same 'lighter' blend, size and place. This test draws a bat many times
 * through the real drawBatSweep (its sheet "loaded" by a stand-in Image) and counts every gradient any context was asked for.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const counts = { gradients: 0, stamps: 0, lighter: 0 };
const g = globalThis as Record<string, unknown>;
/** a drawing context that counts gradients, glow stamps and 'lighter' blends, and draws nothing */
const fakeCtx = () => {
  let op = 'source-over';
  const c: Record<string, unknown> = {
    createRadialGradient: () => { counts.gradients++; return { addColorStop() {} }; },
    createLinearGradient: () => { counts.gradients++; return { addColorStop() {} }; },
    drawImage: (src: { glow?: boolean }) => { if (src && (src as { width?: number }).width === 72) counts.stamps++; },
    getTransform: () => ({ a: 1, b: 0 }),
    isContextLost: () => false,
    get globalCompositeOperation() { return op; },
    set globalCompositeOperation(v: string) { op = v; if (v === 'lighter') counts.lighter++; },
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'beginPath', 'arc', 'fill', 'fillRect']) c[k] = () => {};
  return c;
};
g.document ??= { createElement: () => { const ctx = fakeCtx(); return { width: 0, height: 0, getContext: () => ctx }; } };
g.Image = class {
  naturalWidth = 800;
  naturalHeight = 600;
  width = 800;
  height = 600;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_u: string) { queueMicrotask(() => this.onload?.()); }
};

test('the flying bat\'s eye glow costs no gradient a frame: 200 draws build at most one, and every draw still stamps it lighter', async () => {
  const { drawBatSweep } = await import('./batArt.ts');
  const ctx = fakeCtx() as unknown as CanvasRenderingContext2D;
  drawBatSweep(ctx, 0, 0, 1, 0); // (asks for the sheet)
  await new Promise((r) => setTimeout(r, 20));
  counts.gradients = counts.stamps = counts.lighter = 0;
  let drawn = 0;
  for (let i = 0; i < 200; i++) if (drawBatSweep(ctx, 100 + i, 50, i % 2 ? 1 : -1, i / 30)) drawn++;
  assert.equal(drawn, 200, 'the sheet stood in as loaded: every bat drawn');
  assert.ok(counts.gradients <= 1, `gradients built over 200 bat draws: ${counts.gradients} (baked once: at most 1)`);
  assert.equal(counts.lighter, 200, 'each bat\'s glow still drawn lighter');
  assert.equal(counts.stamps, 200, 'each bat stamps the baked glow (72 px: 18 world px at 4 device px each)');
});
