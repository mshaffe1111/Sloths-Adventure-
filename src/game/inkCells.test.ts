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

/** a context that keeps its scale and shift, its mode and its saves as a real one does */
function plain(size: number) {
  let t = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const stack: Array<typeof t> = [];
  return new Proxy({ canvas: { width: size, height: size }, globalCompositeOperation: 'source-over', getTransform: () => ({ ...t }), setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void (t = { a, b, c, d, e, f }), save: () => void stack.push(t), restore: () => void (t = stack.pop() ?? t) } as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => {}), set: (o, k, v) => { o[k as string] = v; return true; } }) as never;
}
const inside = (p: ReadonlyArray<readonly [number, number]>, x: number, y: number) => p.reduce((s, [ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !s : s; }, false);

test('a shape is marked row by row, not by its box: no point of any shape, filled or as a clip, under any scale, lies in a cell left out', () => {
  const d = dice(11), S = 400;
  for (let n = 0; n < 200; n++) {
    const k = 0.5 + d() * 2, e = (d() - 0.5) * 200, f = (d() - 0.5) * 200, pts = Array.from({ length: 3 + (n % 6) }, () => [(d() * 1.4 - 0.2) * S / k, (d() * 1.4 - 0.2) * S / k] as const);
    const ink = inkContext(plain(S)), c = ink.ctx, clip = n % 3 === 0;
    c.setTransform(k, 0, 0, k, e, f);
    c.save(); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (n % 2) c.closePath();
    if (clip) { c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillRect(-9, -9, 900, 900); } else c.fill();
    c.restore();
    for (let y = 2; y < S; y += 5) for (let x = 2; x < S; x += 5) if (inside(pts, (x - e) / k, (y - f) / k)) assert.ok((ink.cells[Math.floor((y * GRID) / S)] >> Math.floor((x * GRID) / S)) & 1, `shape ${n}: paint at ${x},${y} in a cell left out`);
  }
  // (a curve as far as it bends, a disc all round)
  const q = inkContext(plain(S)); q.ctx.beginPath(); q.ctx.moveTo(20, 20); q.ctx.bezierCurveTo(500, 60, 500, 300, 20, 380); q.ctx.fill();
  for (let u = 0; u <= 1; u += 0.02) { const v = 1 - u, x = v ** 3 * 20 + 3 * v * v * u * 500 + 3 * v * u * u * 500 + u ** 3 * 20, y = v ** 3 * 20 + 3 * v * v * u * 60 + 3 * v * u * u * 300 + u ** 3 * 380; assert.ok((q.cells[Math.floor((y * GRID) / S)] >> Math.floor((x * GRID) / S)) & 1, `the curve at ${x},${y}`); }
  const h = inkContext(plain(S)); h.ctx.beginPath(); h.ctx.moveTo(20, 20); h.ctx.quadraticCurveTo(700, 200, 20, 380); h.ctx.fill();
  for (let u = 0; u <= 1; u += 0.02) { const v = 1 - u, x = v * v * 20 + 2 * v * u * 700 + u * u * 20, y = v * v * 20 + 2 * v * u * 200 + u * u * 380; assert.ok((h.cells[Math.floor((y * GRID) / S)] >> Math.floor((x * GRID) / S)) & 1, `the plain curve at ${x},${y}`); }
  const o = inkContext(plain(S)); o.ctx.beginPath(); o.ctx.arc(200, 200, 90, 0, Math.PI * 2); o.ctx.fill();
  for (let a = 0; a < 6.3; a += 0.1) assert.ok((o.cells[Math.floor(((200 + 89 * Math.sin(a)) * GRID) / S)] >> Math.floor(((200 + 89 * Math.cos(a)) * GRID) / S)) & 1, `the disc at ${a}`);
});

test('a tree\'s foot, narrow above and wide below, with its grain drawn inside it, is stamped as one: the air beside the trunk is left out, and a clip is gone after its restore', () => {
  const ink = inkContext(plain(320)), c = ink.ctx, foot = [[130, 0], [130, 200], [20, 300], [300, 300], [190, 200], [190, 0]] as const;
  c.save(); c.beginPath(); foot.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); c.fillRect(0, 0, 320, 320); c.lineWidth = 2; c.beginPath(); c.moveTo(150, 0); c.lineTo(30, 300); c.stroke(); c.restore();
  const part = size(inkParts(ink.cells)!), box = (280 * 300) / (320 * 320);
  assert.ok(part < box * 0.62, `${part.toFixed(2)} of the picture, its box is ${box.toFixed(2)}`);
  c.fillRect(300, 0, 15, 15);
  assert.ok((ink.cells[0] >> 15) & 1, 'after restore the clip no longer holds');
});
