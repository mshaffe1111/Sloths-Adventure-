/** herShade.ts: the Monarch's outline is one, both wings the same, and no hole where they lie over her */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { HER, herWings, herWrapped } from './herShade.ts';

type Pt = readonly [number, number];
/** the path as lines, each closed one by itself */
function drawn(f: (c: CanvasRenderingContext2D) => void): Pt[][] {
  const out: Pt[][] = []; const add = (x: number, y: number) => { out.at(-1)!.push([x, y]); };
  f({ beginPath() { out.length = 0; }, moveTo(x: number, y: number) { out.push([[x, y]]); }, quadraticCurveTo(_a: number, _b: number, x: number, y: number) { add(x, y); }, closePath() {} } as unknown as CanvasRenderingContext2D); return out;
}
const area = (q: Pt[]) => q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const box = (q: Pt[][]) => { const x = q.flat().map((p) => p[0]), y = q.flat().map((p) => p[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };

test('her size is what HER says, her wings are each other\'s mirror, and all of it goes round the same way (or a wing cuts a hole into her)', () => {
  const q = drawn((c) => herWings(c, 1)), b = box(q); assert.equal(q.length, 3);
  assert.ok(Math.abs(b.x1 - b.x0 - HER.wide) < 40 && Math.abs(b.x0 + b.x1) < 2, JSON.stringify(b)); assert.ok(b.y1 - b.y0 < HER.high + 40 && b.y1 - b.y0 > HER.high - 40, JSON.stringify(b));
  const s = q.map((l) => Math.sign(area(l))); assert.ok(s.every((k) => k === s[0]), `${s}`);
});
test('drawn in she is narrower than half as wide; wrapped she is one line, and slim', () => {
  const b = box(drawn((c) => herWings(c, 0))); assert.ok(b.x1 - b.x0 < HER.wide / 2, JSON.stringify(b));
  const q = drawn(herWrapped), w = box(q); assert.equal(q.length, 1); assert.ok(w.x1 - w.x0 < 180 && w.y1 - w.y0 > 330, JSON.stringify(w));
});
