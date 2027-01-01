// npx tsx --test src/game/sparkGlow.test.ts
/**
 * The hit spark's glow is painted once and stamped (bossFx.ts sparkGlow): it made a round gradient every frame for every spark alive, and
 * ten hits at once in 10-10's third round went over the draw check's limit (12-31, ENG-W6LEAF).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sparkGlow } from './bossFx.ts';

/** a canvas that writes down what is stamped on it, and throws at a gradient */
function page() {
  const seen: { w: number; x: number; y: number; dw: number; a: number; op: string }[] = [], kept: [number, string][] = [];
  const c = {
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    save() { kept.push([c.globalAlpha, c.globalCompositeOperation]); }, restore() { [c.globalAlpha, c.globalCompositeOperation] = kept.pop()!; },
    getTransform: () => ({ a: 1.5, b: 0, c: 0, d: 1.5, e: 0, f: 0 }),
    createRadialGradient() { throw new Error('a gradient on a frame of play'); },
    drawImage(im: { width: number }, x: number, y: number, dw: number) { seen.push({ w: im.width, x, y, dw, a: c.globalAlpha, op: c.globalCompositeOperation }); },
  };
  return { c, seen };
}

test('twelve sparks alive at once make no gradient: each is one stamp, as big and as bright as the glow that was painted fresh, and the canvas is left as it was', () => {
  const { c, seen } = page();
  for (let i = 0; i < 12; i++) sparkGlow(c as never, 100, 80, 50, i * 0.03);
  assert.equal(seen.length, 12);
  seen.forEach((s, i) => { const u = i * 0.03, r = 50 * (0.5 + u);
    assert.ok(Math.abs(s.dw - 2 * r) < 1e-9 && Math.abs(s.x - (100 - r)) < 1e-9 && Math.abs(s.y - (80 - r)) < 1e-9, `spark ${i}: its place`);
    assert.ok(Math.abs(s.a - 0.55 * (1 - u / 0.45)) < 1e-9 && s.op === 'lighter', `spark ${i}: its light`);
    assert.ok(s.w / (s.dw * 1.5) <= 2.5, `spark ${i}: not squeezed from a big copy (${s.w} px)`); });
  assert.deepEqual([c.globalAlpha, c.globalCompositeOperation], [1, 'source-over']);
});
test('the glow is gone by 0.45 of the spark\'s life', () => { const { c, seen } = page(); for (const u of [0.45, 0.6, 1]) sparkGlow(c as never, 0, 0, 50, u); assert.equal(seen.length, 0); });
test('the engine paints no particle with a fresh gradient', () => {
  const s = readFileSync(new URL('./engine.ts', import.meta.url), 'utf8'), at = s.indexOf('function drawFxParticle('), body = s.slice(at, s.indexOf('\n}\n', at));
  assert.ok(at > 0 && /sparkGlow\(/.test(body)); assert.ok(!/create(Radial|Linear|Conic)Gradient/.test(body));
});
