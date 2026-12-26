/** THE EVEN DARK IS LAID PLAIN (veilEven.ts; ENG-LIGHT 12-23): every run it names is clear of every light's hole and inside the edge shade's clear circle, and the veil still covers all of the view once. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVEN, evenRuns, type Oval } from './veilEven.ts';
import { drawDarkness } from './zoneArt.ts';

const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

test('no run touches a light or the edge shade, at any row of its band', () => {
  let runs = 0;
  for (let t = 0; t < 400; t++) {
    const vw = 390 + rnd() * 500, vh = 390 + rnd() * 500, n = Math.floor(rnd() * 9), ring = t % 2 ? { x: vw / 2, y: vh / 2, r: vh * 0.38 } : null;
    const o: Oval[] = Array.from({ length: n }, () => ({ x: rnd() * vw, y: rnd() * vh, rx: 20 + rnd() * 160, ry: 20 + rnd() * 160 }));
    const y0 = rnd() * vh * 0.9, y1 = y0 + vh / EVEN.bands, l = evenRuns(o, n, ring, vw, y0, y1, []);
    for (let i = 0; i < l.length; i += 2) {
      runs++;
      assert.ok(l[i] >= 0 && l[i + 1] <= vw && l[i + 1] - l[i] >= EVEN.least && (i === 0 || l[i] > l[i - 1]));
      for (let a = 0; a <= 8; a++) for (let b = 0; b <= 4; b++) {
        const x = l[i] + ((l[i + 1] - l[i]) * a) / 8, y = y0 + ((y1 - y0) * b) / 4;
        for (const q of o) assert.ok(((x - q.x) / q.rx) ** 2 + ((y - q.y) / q.ry) ** 2 >= 1, 'in a light');
        if (ring) assert.ok(Math.hypot(x - ring.x, y - ring.y) <= ring.r, 'in the shade');
      }
    }
  }
  assert.ok(runs > 200, `${runs} runs`);
});
test('with no light and no shade a band is one run, side to side', () => assert.deepEqual(evenRuns([], 0, null, 400, 0, 40, []), [0, 400]));

test('the stretched parts and the plain ones cover the view once, on whole px of the screen; asked nothing, the veil is one stretch as ever', () => {
  const vw = 446, vh = 965, k = 780 / 446;
  const lay = (even?: { x: number; y: number; r: number }) => {
    const l: Array<[number, number, number, number]> = [];
    let whole = 0;
    const ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
      get: (o, p) => (p === 'getTransform' ? () => ({ a: k, b: 0, c: 0, d: k, e: 0, f: 0 }) : p === 'drawImage' ? (...a: number[]) => { whole++; l.push([a[5], a[6], a[7], a[8]]); } : p === 'fillRect' ? (...a: number[]) => l.push([a[0], a[1], a[2], a[3]]) : p in o ? o[p as string] : () => undefined),
      set: (o, p, v) => { o[p as string] = v; return true; },
    }) as unknown as CanvasRenderingContext2D;
    drawDarkness(ctx, vw, vh, 1, { x: 200, y: 480 }, [{ x: 380, y: 300, r: 120 }], 0, { fireflies: false, even, under: even ? ({} as CanvasImageSource) : null });
    return { l, whole };
  };
  assert.deepEqual(lay().l, [[0, 0, vw, vh]]);
  const { l } = lay({ x: vw / 2, y: vh / 2, r: vh * 0.38 });
  assert.ok(l.length > 8);
  assert.ok(Math.abs(l.reduce((a, q) => a + q[2] * q[3], 0) - vw * vh) < 0.01, 'all of it, once');
  for (const [x, y, w, h] of l) for (const v of [x * k, y * k, ...(x + w < vw ? [(x + w) * k] : []), ...(y + h < vh ? [(y + h) * k] : [])]) assert.ok(Math.abs(v - Math.round(v)) < 1e-6, `a cut at ${v}`);
});
