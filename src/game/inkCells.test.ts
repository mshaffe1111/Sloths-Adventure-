/** Where a baked picture has paint, and only that stamped (inkCells.ts, ENG-W6LEAF): nothing lost, nothing laid twice, no hair between two parts.  npx tsx --test src/game/inkCells.test.ts */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inkContext } from './inkBox.ts';
import { GRID, inkParts, stampParts, type InkCells, type InkPart } from './inkCells.ts';

const map = (at: (x: number, y: number) => boolean): InkCells => { const m = new Uint16Array(GRID); for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (at(x, y)) m[y] |= 1 << x; return m; };
const size = (p: readonly InkPart[]) => p.reduce((s, b) => s + (b.x1 - b.x0) * (b.y1 - b.y0), 0);
/** how many parts lie over each cell */
const over = (p: readonly InkPart[], x: number, y: number) => p.filter((b) => x + 0.5 > b.x0 * GRID && x + 0.5 < b.x1 * GRID && y + 0.5 > b.y0 * GRID && y + 0.5 < b.y1 * GRID).length;
/** the same thumb of chance every run */
const dice = (n: number) => () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };

test('every cell with paint is in one part, no cell in two; whatever the picture', () => {
  const d = dice(7);
  for (let n = 0; n < 300; n++) {
    const m = new Uint16Array(GRID);
    for (let k = 0; k < 1 + n % 6; k++) { const x = Math.floor(d() * 15), y = Math.floor(d() * 15), w = 1 + Math.floor(d() * (k % 2 ? 3 : 12)), h = 1 + Math.floor(d() * (k % 2 ? 12 : 3)); for (let j = y; j < Math.min(GRID, y + h); j++) for (let i = x; i < Math.min(GRID, x + w); i++) m[j] |= 1 << i; }
    const p = inkParts(m);
    if (!p) continue;
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const o = over(p, x, y); assert.ok(o <= 1 && (o === 1 || !(m[y] >> x & 1)), `map ${n}, cell ${x},${y}: in ${o} parts`); }
    assert.ok(size(p) <= 0.8 + 1e-9 && p.length <= 16, `map ${n}: ${p.length} parts, ${size(p)}`);
  }
});

test('a bar on two legs is a bar and two legs, a frame four sides; a full one, and one that says nothing, is stamped whole', () => {
  const legs = inkParts(map((x, y) => y < 3 || x < 2 || x > 13))!, ink = (3 * 16 + 13 * 4) / 256;
  assert.equal(legs.length, 3);
  assert.ok(Math.abs(size(legs) - ink) < 1e-9);
  const frame = inkParts(map((x, y) => y < 2 || y > 13 || x < 2 || x > 13))!;
  assert.ok(frame.length === 4 && size(frame) < 0.45, `${frame.length} parts, ${size(frame)}`);
  assert.equal(inkParts(map(() => true)), null);
  assert.equal(inkParts(map((x) => x < 14)), null, 'an eighth of air is not worth a cut');
  assert.equal(inkParts(new Uint16Array(GRID)), null);
});

test('stamped: each cut on a whole device pixel, two parts that meet share it, the picture\'s own sides and its scale stay', () => {
  const parts = inkParts(map((x, y) => y < 3 || x < 2 || x > 13))!, cv = { width: 461, height: 461 } as HTMLCanvasElement;
  for (const [a, e, f] of [[1.77, -3312.4, 118.73], [0.886, 77.31, -9.2], [2, 0.5, 0.25]]) for (const [sx, dx] of [[3.5, 512], [0, 100.3]]) {
    const put: number[][] = [], sw = 461 - 2 * sx, dw = sw / a * 0.99, ctx = { drawImage: (_c: unknown, ...q: number[]) => put.push(q) } as never;
    stampParts(ctx, cv, parts, { a, e, d: a, f }, sx, sx, sw, sw, dx, dx, dw, dw);
    assert.equal(put.length, 3);
    for (const [s0, t0, s1, t1, x, y, w, h] of put) {
      for (const [lo, hi, o] of [[x, x + w, e], [y, y + h, f]]) for (const v of [lo, hi]) {
        const side = Math.abs(v - dx) < 1e-6 || Math.abs(v - dx - dw) < 1e-6, px = v * a + o;
        assert.ok(side || Math.abs(px - Math.round(px)) < 1e-6, `a cut at device px ${px}`);
      }
      // (each px of the world shows the very px of the picture it shows when it is stamped whole)
      for (const [s, l, v, n] of [[s0, s1, x, w], [t0, t1, y, h]]) { assert.ok(Math.abs(s - (sx + ((v - dx) * sw) / dw)) < 1e-6); assert.ok(Math.abs(l / n - sw / dw) < 1e-6); }
    }
    const xs = put.flatMap((q) => [q[4], q[4] + q[6]]), ys = put.flatMap((q) => [q[5], q[5] + q[7]]);
    for (const v of [Math.min(...xs), Math.min(...ys)]) assert.ok(Math.abs(v - dx) < 1e-6);
    for (const v of [Math.max(...xs), Math.max(...ys)]) assert.ok(Math.abs(v - dx - dw) < 1e-6);
    const bar = put.find((q) => Math.abs(q[6] - dw) < 1e-6)!;
    assert.ok(put.filter((q) => q !== bar).every((q) => Math.abs(q[5] - bar[5] - bar[7]) < 1e-9), 'no hair between the bar and its legs');
  }
});

test('the map is kept as it is painted: the cells a call reaches and no others; rubbing out marks none; a part of the picture alone stays inside it', () => {
  let gco = 'source-over';
  const t = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, g = new Proxy({ canvas: { width: 160, height: 160 }, getTransform: () => t } as Record<string, unknown>, { get: (o, k) => (k === 'globalCompositeOperation' ? gco : k in o ? o[k as string] : () => {}), set: (_o, k, v) => { if (k === 'globalCompositeOperation') gco = v as string; return true; } });
  const ink = inkContext(g as never);
  ink.ctx.fillRect(3, 3, 14, 4);
  assert.deepEqual([...ink.cells].map((r) => r.toString(2)), ['11', ...Array(15).fill('0')]);
  ink.ctx.fillRect(100, 143, 5, 12);
  assert.deepEqual([13, 14, 15].map((y) => ink.cells[y]), [0, 1 << 10, 1 << 10].map((v, i) => (i === 0 ? 0 : v | (1 << 9))));
  const was = [...ink.cells];
  ink.ctx.globalCompositeOperation = 'destination-out';
  ink.ctx.fillRect(0, 0, 160, 160);
  assert.deepEqual([...ink.cells], was);
  const put: number[][] = [], cv = { width: 160, height: 160 } as HTMLCanvasElement;
  stampParts({ drawImage: (_c: unknown, ...q: number[]) => put.push(q) } as never, cv, inkParts(ink.cells), { a: 1, d: 1, e: 0, f: 0 }, 0, 100, 160, 60, 0, 0, 160, 60);
  assert.equal(put.length, 1, 'the part with no paint in it is left out');
  assert.deepEqual(put[0].slice(4), [90, 40, 20, 20]);
});
