/** THE CRUST OF EARTH HE LEFT BETWEEN HIS TUNNELS (crustArt.ts; the lead's ruling, 12-23; ENG-W7DIG): how it looks is for eyes; that it says how long it still holds is asked here. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawCrust } from './pieces/crustArt.ts';

/** drawn on a canvas that keeps a book: how much light (area x strength), how far the top dips, and whether it is left as it was */
function look(u: number, under = 140) {
  let depth = 0, light = 0, dip = 0, path: Array<[number, number]> = [];
  const s: Record<string, unknown> = { globalAlpha: 1 }, ctx = new Proxy(s, {
    get: (t, k) => {
      if (k === 'save') return () => { depth++; }; if (k === 'restore') return () => { depth--; };
      if (k === 'beginPath') return () => { path = []; }; if (k === 'moveTo' || k === 'lineTo') return (x: number, y: number) => { assert.ok(Number.isFinite(x + y)); path.push([x, y]); };
      if (k === 'stroke') return () => { dip = Math.max(dip, ...path.map((q) => q[1])); };
      if (k === 'fill') return () => { if (t.fillStyle !== '#ffe6a3') return; let a = 0; path.forEach(([x, y], i) => { const [p, q] = path[(i + 1) % path.length]; a += x * q - p * y; }); light += Math.abs(a / 2) * (t.globalAlpha as number); };
      return k in t ? t[k as string] : (...q: unknown[]) => { for (const v of q) assert.ok(typeof v !== 'number' || Number.isFinite(v), String(k)); };
    },
    set: (t, k, v) => { t[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  drawCrust(ctx, 100, 50, 320, 141, u, u * 2, under);
  assert.deepEqual([depth, s.globalAlpha], [0, 1], 'the canvas is left as it was');
  return { light, dip };
}

test('before he comes a thread of light says it is thin; from his tread on there is more light, and it sags further, every moment till it goes', () => {
  let was = look(0);
  assert.ok(was.light > 200, `seen beforehand (${was.light.toFixed(0)})`);
  for (let u = 0.05; u <= 1.001; u += 0.05) { const q = look(Math.min(1, u)); assert.ok(q.light > was.light && q.dip > was.dip, `at ${u.toFixed(2)}`); was = q; }
  assert.ok(was.light > look(0).light * 12, 'and at the end it is mostly light');
  assert.ok(was.dip < 10, 'his feet are never seen off it');
});
