/** 7-4's house as it is read off the level's own floors and walls (houseStone.ts): what is drawn is what is stood on */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_74, level74Layout } from './direct/level74.ts';
import { HOUSE_PARTS, houseOf } from './houseStone.ts';
import type { Platform } from './types.ts';
import type { HeadPiece } from './pieces/headPiece.ts';

test("every storey lies between two walls of the level, its floor inside it, one right under the other; and every part has its place in the picture", () => {
  for (const s of ['normal', 'easy'] as const) {
    const sim = chairToy(LEVEL_74, (q) => level74Layout(q, true), s), row = (sim.e.pieces.find((q: { kind: string }) => q.kind === 'head') as unknown as HeadPiece).row, solid = sim.e.platforms.filter((p: Platform) => p.art === 'kit'), h = houseOf(row.house!, row.path, row.end, sim.e.platforms);
    assert.equal(h.rooms.length, row.path.length + 1);
    h.rooms.forEach((r, k) => {
      const y = r.y1 - 170, wall = (x: number) => solid.some((p: Platform) => p.width === row.house!.wall && (p.x === x || p.x + p.width === x) && p.y <= y && p.y + p.height >= y);
      assert.ok(wall(r.x0) && wall(r.x1), `${s}, storey ${k + 1}: a wall to each side`);
      assert.ok(r.x1 - r.x0 > 400 && r.x1 - r.x0 < 1300, `${s}, storey ${k + 1}: ${r.x1 - r.x0} wide`);
      if (k) { const o = h.rooms[k - 1]; assert.equal(r.y0, o.y1 + h.thick); assert.ok(Math.min(r.x1, o.x1) - Math.max(r.x0, o.x0) > 128, `${s}, storey ${k + 1}: room for a head to come down`); }
    });
    // (a lamp hangs from a nail in the wall, never in the open air of a window: headRoundArt.ts drawLamps)
    h.rooms.forEach((r, k) => { for (const w of r.windows) { assert.ok(w - 54 > r.x0 && w + 54 < r.x1, `${s}, storey ${k + 1}: a window in its wall`); for (let i = 0; i < 4; i++) assert.ok(Math.abs(row.path[k].x + row.path[k].way * (30 + i * 76) - w) > 54 + 9, `${s}, storey ${k + 1}: lamp ${i + 1} clear of the window`); } });
    for (const p of solid) if ([26, 50, 300].includes(p.height) && !p.broken) assert.equal(h.floors.filter((f) => f.x0 === p.x && f.y === p.y).length, 1, `${s}: the floor at (${p.x}, ${p.y}) is drawn once`);
  }
  for (const [n, q] of Object.entries(HOUSE_PARTS)) assert.ok(q[0] + q[2] <= 1024 && q[2] > 0 && q[3] > 0, n);
});
