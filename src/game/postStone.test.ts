import test from 'node:test';
import assert from 'node:assert/strict';
import { POST, postsOf } from './postStone.ts';
import { layout72 } from './direct/level72.ts';

const slab = (id: number, x: number, y: number, width: number, height: number) => ({ id, x, y, width, height, type: 'solid' }) as never;
test('a small sill over the ground has a post from its underside down to it; a broad floor, a sill with nothing under it and one too high have none', () => {
  const ground = slab(1, 0, 500, 2000, 80), sill = slab(2, 300, 260, 80, 26), broad = slab(3, 600, 260, 300, 26), high = slab(4, 1000, 60, 80, 26), off = slab(5, 2400, 260, 80, 26);
  assert.deepEqual(postsOf([[300, 380, 260], [600, 900, 260], [1000, 1080, 60], [2400, 2480, 260]].map(([x0, x1, y]) => ({ x0, x1, y })), [ground, sill, broad, high, off]), [{ x: 340, y: 286, ground: 500 }]);
  assert.ok(500 - 286 <= POST.most);
});
for (const s of ['normal', 'easy'] as const) test(`7-2, ${s}: every sill over the garden has its post`, () => {
  const beats = layout72(s).beats, floors = beats.flatMap((b) => b.floors ?? []), birds = beats.flatMap((b) => b.birds ?? []);
  const solid = floors.map((f, i) => slab(i, f.x0, f.y, f.x1 - f.x0, (f as { thin?: number }).thin ?? 400)), sills = birds.filter((b) => b.on.x1 - b.on.x0 <= POST.small && floors.some((f) => f.x0 === b.on.x0 && f.y === b.on.y));
  assert.ok(sills.length >= 6, `${sills.length} sills`); assert.equal(postsOf(sills.map((b) => b.on), solid).length, sills.length);
});
