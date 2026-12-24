/** THE VIEW AT REST (restView.ts; ENG-LIGHT 12-23): what is painted for it, and noon's beams cut to where they are. The ground's squares: groundSeams.test.ts */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setRestView, standOff } from './restView.ts';
import { drawDarkness } from './zoneArt.ts';
import { beamLeft, beamRight, paintRoof, ROOF_FRAMES } from './roofLeafArt.ts';

test('a view stands off only when it shows more than at rest, and not more than twice as far', () => {
  for (const [usual, now, k] of [[1, 1, 1], [1, 1.3, 1], [1, 0.8, 1.25], [0.9, 0.45, 2], [1, 0.4, 1]] as const) { setRestView(usual, now); assert.equal(standOff(), k, `${usual} to ${now}`); }
  setRestView(1, 1);
});

test('the veil of an hour of its own keeps one canvas however far the view stands off, stretched to the last px of the screen', () => {
  // (the veil as it is painted, small; and as it is laid, at half the screen's px and doubled: zoneArt.ts halfStretch, DIRECT-69)
  const sizes = new Set<string>(), painted = new Set<string>(), real = document.createElement;
  const page: unknown = new Proxy({} as Record<string, unknown>, { get: (o, p) => (p === 'drawImage' ? (pic: { width: number; height: number }, ...q: number[]) => { if (q.length === 4 && q[2] === 390 && q[3] === 844) painted.add(`${pic.width}x${pic.height}`); } : p in o ? o[p as string] : () => ({ addColorStop() {} })), set: (o, p, v) => { o[p as string] = v; return true; } });
  document.createElement = (() => ({ getContext: () => page, style: {}, width: 0, height: 0 })) as unknown as typeof real;
  for (const k of [1, 1.02, 1.13, 1.27, 1.4, 1.48]) {
    const vw = 440 * k, vh = 952.2 * k, a = 780 / vw;
    setRestView(1, 1 / k);
    let right = 0, foot = 0;
    const ctx = new Proxy({ globalAlpha: 1, canvas: { width: 780, height: 1688 } } as Record<string, unknown>, {
      get: (o, p) => (p === 'getTransform' ? () => ({ a, b: 0, c: 0, d: a, e: 0, f: 0 }) : p === 'drawImage' ? (pic: { width: number; height: number }, ...q: number[]) => { sizes.add(`${pic.width}x${pic.height}`); right = Math.max(right, q[4] + q[6]); foot = Math.max(foot, q[5] + q[7]); assert.ok(q[0] + q[2] <= pic.width + 1e-6 && q[1] + q[3] <= pic.height + 1e-6); } : p === 'fillRect' ? (x: number, y: number, w: number, h: number) => { right = Math.max(right, x + w); foot = Math.max(foot, y + h); } : p in o ? o[p as string] : () => undefined),
      set: (o, p, v) => { o[p as string] = v; return true; },
    }) as unknown as CanvasRenderingContext2D;
    drawDarkness(ctx, vw, vh, 1, { x: 200, y: 480 }, [{ x: 380, y: 300, r: 120 }], 0, { fireflies: false, even: { x: vw / 2, y: vh / 2, r: vh * 0.38 }, under: {} as CanvasImageSource });
    assert.ok(Math.abs(right - vw) < 1e-6 && Math.abs(foot - vh) < 1e-6, `at ${k} it reaches ${right}, ${foot} of ${vw}, ${vh}`);
  }
  setRestView(1, 1);
  document.createElement = real;
  assert.deepEqual([...painted], ['220x476'], 'painted for the view at rest');
  assert.deepEqual([...sizes], ['390x844'], 'laid at half the screen, never remade');
});

test("noon's beam is drawn wherever its picture has paint: every row of it lies between the sides its cuts are taken by", () => {
  const { w, h } = ROOF_FRAMES.beam;
  let rows = 0;
  const g = new Proxy({} as Record<string, unknown>, { get: (o, p) => (p === 'fillRect' ? (x: number, y: number, ww: number) => { rows++; const u = y / h; assert.ok(x >= w * beamLeft(u) - 0.01 && x + ww <= w * beamRight(u) + 0.01, `row ${y}`); } : p === 'createLinearGradient' ? () => ({ addColorStop() {} }) : p in o ? o[p as string] : () => undefined), set: (o, p, v) => { o[p as string] = v; return true; } });
  paintRoof('beam', 0, g as unknown as CanvasRenderingContext2D);
  assert.ok(rows > 100);
  for (let u = 0; u < 1; u += 0.05) assert.ok(beamLeft(u + 0.05) >= beamLeft(u) && beamRight(u + 0.05) >= beamRight(u), 'a cut is as wide as its widest row: its left side at its top, its right side at its foot');
});
