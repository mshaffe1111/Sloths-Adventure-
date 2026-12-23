/**
 * NO EARTH IS PAINTED ON A FRAME OF PLAY (terrain.ts warmGroundKinds; ENG-STEPFOOT, 12-22). A block's earth is filled from a picture painted
 * whole the first time its kind is drawn: 5-2 stopped for 100 to 169 ms as its first block came into view. The stage's getting ready makes
 * every kind its blocks will want.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Platform } from './types.ts';

let painted = 0;
const g = globalThis as unknown as Record<string, unknown>;
function canvas() {
  const state: Record<string, unknown> = { globalAlpha: 1 };
  const ctx: unknown = new Proxy(state, {
    get: (o, k: string) => (k in o ? o[k] : k === 'createPattern' ? () => (painted++, { setTransform() {} }) : k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k === 'isContextLost' ? () => false : k.startsWith('create') ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}),
    set: (o, k: string, v) => { o[k] = v; return true; },
  });
  return { width: 300, height: 150, getContext: () => ctx };
}
g.document = { createElement: canvas, addEventListener() {} };
g.DOMMatrix ??= class { translate() { return this; } scale() { return this; } };
const { renderWorldObjects, warmGroundKinds } = await import('./terrain.ts');
const { setPolishEnabled } = await import('./polish.ts');

const block = (id: number, x: number, width: number): Platform => ({ id, x, y: 500, width, height: 200, type: 'solid' }) as Platform;

test('every kind of earth the stage will show is painted by its warming, and none by the walk that follows', () => {
  setPolishEnabled(false);
  // (long floors, each split into stretches of its own kinds; the view opens on nothing but air)
  const plats = Array.from({ length: 14 }, (_, i) => block(i + 1, 4000 + i * 2400, 1900)), ctx = canvas().getContext() as CanvasRenderingContext2D;
  const at = (x: number) => renderWorldObjects(ctx, 2, plats, [], [], { x, y: 0, viewportWidth: 900, viewportHeight: 900 } as Parameters<typeof renderWorldObjects>[5], 1);
  at(0);
  assert.equal(painted, 0, 'nothing in view, nothing painted');
  const steps = warmGroundKinds(ctx);
  assert.ok(steps.length >= 2, `${steps.length} kinds`);
  for (const s of steps) s();
  const made = painted;
  assert.ok(made > 0);
  for (let x = 0; x < 40000; x += 300) at(x);
  assert.equal(painted, made, 'a block came into view and its earth was painted there and then');
});
