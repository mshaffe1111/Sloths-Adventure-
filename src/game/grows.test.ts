/** WHAT GROWS ON A LEVEL'S FLOORS (grows.ts, ENG-W6BASKET): not said, a level is drawn as ever; [] nothing; a list, only that; and the game's own drawing of the floors keeps to it */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENV, releaseDecorPics } from './envKit.ts';
import { GROWS, growsFaults, growsNow, mayGrow, setGrows } from './grows.ts';
import { renderWorldObjects } from './terrain.ts';
import type { Platform } from './types.ts';

(globalThis as { DOMMatrix?: unknown }).DOMMatrix ??= class { translate() { return this; } scale() { return this; } rotate() { return this; } };
/** a context that notes every call, its numbers and what it was painted with */
function pen() {
  const log: string[] = []; const state: Record<string, unknown> = {}; const grad = { addColorStop: () => {}, setTransform: () => {} };
  const ctx = new Proxy({}, { get: (_t, k) => (k === 'canvas' ? { width: 800, height: 400 } : k in state ? state[k as string] : String(k).startsWith('create') ? () => grad : k === 'measureText' ? () => ({ width: 10 }) : k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : (...a: unknown[]) => { log.push(`${String(k)} ${a.map((q) => (typeof q === 'number' ? q.toFixed(2) : typeof q)).join(',')}`); }), set: (_t, k, v) => { state[k as string] = v; log.push(`${String(k)}=${typeof v === 'object' ? 'o' : String(v)}`); return true; } });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, log };
}
const floors = (): Platform[] => [{ id: 1, x: 0, y: 500, width: 1500, height: 300, type: 'solid', style: 'moss_stone' } as Platform];
const cam = { x: 0, y: 200, viewportWidth: 1500, viewportHeight: 500 } as Parameters<typeof renderWorldObjects>[5];
const drawn = (world: number, list?: readonly string[]) => { setGrows(list); const p = pen(); try { renderWorldObjects(p.ctx, world, floors(), [], [], cam, 1); } finally { setGrows(null); releaseDecorPics(); /* (none is painted after the test) */ } return p.log; };

test('the names are the worlds\' own: every world, every plant', () => { for (let w = 1; w <= 10; w++) assert.deepEqual([...GROWS[w]].sort(), ENV[w]!.decor.map(([n]) => n).sort(), `world ${w}`); });
test('a level that says nothing is drawn as ever; [] draws no plant, log or stone on the floor; a list draws only that', () => {
  for (const w of [3, 8]) {
    const all = drawn(w), none = drawn(w, []), one = drawn(w, [GROWS[w][0]]); assert.deepEqual(drawn(w), all, `world ${w}`); assert.ok(none.length < all.length * 0.8, `world ${w}: ${none.length} of ${all.length}`); assert.ok(one.length > none.length, `world ${w}: ${one.length} ${none.length}`); assert.deepEqual(drawn(w, [...GROWS[w]]).length > none.length, true);
  }
  assert.equal(growsNow(), null);
});
test('of the world\'s choice only what the level lets grow; a name nobody knows is told', () => {
  setGrows(['ferncrown', 'w8stones']); assert.deepEqual(mayGrow(ENV[8]!.decor).map(([n]) => n).sort(), ['ferncrown', 'w8stones']); setGrows([]); assert.equal(mayGrow(ENV[8]!.decor).length, 0); setGrows(null); assert.equal(mayGrow(ENV[8]!.decor), ENV[8]!.decor);
  assert.deepEqual(growsFaults([]), []); assert.deepEqual(growsFaults(['ferncrown', 'fern']), ['grows: nobody knows "fern"']);
});
