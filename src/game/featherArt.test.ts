/**
 * 4-2's DRIFTING FEATHER is drawn from the lead's painting (ENG-W4 job 2; featherArt.ts, catalog w4-42#feather): read from what the
 * piece DRAWS on toy 4-84 (direct/featherHarness.ts), through a canvas that records every drawImage and turn, with a stand-in image
 * loader (the node tests have none: every picture "loads" at once, so the old stand-in, the boss effects' gold dart, would draw too).
 * RED on the dart (bossFx 'feather', the boss sheet), GREEN on the painting: its own file, at its world size 64 x 16, turned to the
 * drift's tilt (both ways while it rocks), and lying still at the rest tilt on the far ledge.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';

// (the stand-in loader: every Image "loads" on the next tick, 256 x 64 like the painting; set before any piece starts)
class FakeImage {
  naturalWidth = 256; naturalHeight = 64; width = 256; height = 64; complete = false;
  onload: (() => void) | null = null; onerror: (() => void) | null = null;
  private ls: Array<() => void> = [];
  private s = '';
  set src(v: string) { this.s = v; setTimeout(() => { this.complete = true; this.onload?.(); for (const f of this.ls) f(); }, 0); }
  get src() { return this.s; }
  addEventListener(t: string, f: () => void) { if (t === 'load') this.ls.push(f); }
  removeEventListener() {}
  decode() { return Promise.resolve(); }
}
(globalThis as Record<string, unknown>).Image = FakeImage;
(globalThis as Record<string, unknown>).HTMLImageElement = FakeImage;
// (a baked canvas records the gradient stops drawn into it, so the halo's colour and alpha are read from what was baked)
const stops: Array<[number, string]> = [];
let bakes = 0;
const doc = (globalThis as unknown as { document: { createElement: (t: string) => unknown } }).document;
doc.createElement = () => {
  bakes++;
  const c: Record<string, unknown> = { width: 0, height: 0, style: {}, src: 'baked-canvas' };
  c.getContext = () => new Proxy({}, {
    get(_t, k) {
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => ({ addColorStop: (o: number, col: string) => stops.push([o, col]) });
      return () => undefined;
    },
    set() { return true; },
  });
  return c;
};

const { layDirect } = await import('./direct/lay.ts');
const { threadFixtureLevel } = await import('./threadFixtureStage.ts');
const { FEATHER_TOY, featherToyLayout } = await import('./direct/featherHarness.ts');
const { FEATHER, FEATHER_PIECE, featherAt } = await import('./pieces/featherPiece.ts');

type Call = { src: string; w: number; h: number; rot: number; x: number; y: number };
/** a canvas that records each drawImage's picture, its drawn size and the turn it was drawn at */
function recorder() {
  const calls: Call[] = [];
  const shapes: string[] = [];
  let rot = 0;
  const stack: number[] = [];
  const ctx = new Proxy({}, {
    get(_t, k) {
      if (k === 'save') return () => stack.push(rot);
      if (k === 'restore') return () => { rot = stack.pop() ?? 0; };
      if (k === 'rotate') return (a: number) => { rot += a; };
      if (k === 'drawImage') return (im: { src?: string }, ...a: number[]) => {
        const [x, y, w, h] = a.length >= 8 ? [a[4], a[5], a[6], a[7]] : [a[0], a[1], a[2], a[3]];
        calls.push({ src: String(im?.src ?? ''), w, h, rot, x, y });
      };
      if (k === 'ellipse' || k === 'arc' || k === 'fill' || k === 'fillRect') return () => { shapes.push(String(k)); };
      if (k === 'canvas') return { width: 390, height: 844 };
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return () => undefined;
    },
    set() { return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls, shapes };
}

test('the feather is drawn from its painting, 64 x 16, turned both ways as it drifts and still on the far ledge (never the boss dart)', async () => {
  const st = layDirect(threadFixtureLevel(FEATHER_TOY), featherToyLayout('normal'), 'normal');
  const row = st.feathers![0];
  const host = (t: number) => ({ t, player: { x: row.x + 1, y: 0 }, view: { x: row.from.x - 600, y: row.from.y - 600, w: 2400, h: 2400, zoom: 1 } }) as never;
  const piece = FEATHER_PIECE.start(st, host(0))!;
  await new Promise((r) => setTimeout(r, 20));
  piece.step!(1 / 30, host(0));
  await new Promise((r) => setTimeout(r, 20));
  const tilts: number[] = [];
  for (const t of [0.3, 0.6, 0.9, 1.2, 1.5, 2.0, 2.5, FEATHER.drift + 1]) {
    const { ctx, calls, shapes } = recorder();
    piece.draw!(ctx, 'world', host(t));
    assert.ok(calls.length >= 1, `at ${t} s: no picture drawn${shapes.length ? ` (a code shape instead: ${shapes.join(', ')})` : ''}`);
    const c = calls.find((q) => /feather\.webp$/.test(q.src)) ?? calls[calls.length - 1];
    assert.match(c.src, /w4-42\/feather\.webp$/, `at ${t} s: drawn from ${c.src || 'no picture'}, not the painting`);
    assert.deepEqual([c.w, c.h], [64, 16], `at ${t} s: drawn ${c.w} x ${c.h}`);
    const d = featherAt(row, t)!;
    assert.ok(Math.abs(c.rot - d.rot) < 1e-9, `at ${t} s: turned ${c.rot}, the drift says ${d.rot}`);
    tilts.push(c.rot);
  }
  assert.ok(tilts.some((r) => r > FEATHER.rest + 0.2) && tilts.some((r) => r < FEATHER.rest - 0.2), `it rocks both ways: ${tilts.map((r) => r.toFixed(2)).join(' ')}`);
  assert.equal(tilts[tilts.length - 1], FEATHER.rest, 'lying on the far ledge at its rest tilt');
});

test('a soft warm halo is drawn UNDER the feather, 1.6 x its box, turned with it, baked once: cream, alpha 0.45 at most, no hard edge (the lead 12-14)', async () => {
  const st = layDirect(threadFixtureLevel(FEATHER_TOY), featherToyLayout('normal'), 'normal');
  const row = st.feathers![0];
  const host = (t: number) => ({ t, player: { x: row.x + 1, y: 0 }, view: { x: row.from.x - 600, y: row.from.y - 600, w: 2400, h: 2400, zoom: 1 } }) as never;
  const piece = FEATHER_PIECE.start(st, host(0))!;
  await new Promise((r) => setTimeout(r, 20));
  piece.step!(1 / 30, host(0));
  for (const t of [0.6, 1.25, FEATHER.drift + 1]) {
    const { ctx, calls } = recorder();
    piece.draw!(ctx, 'world', host(t));
    const pic = calls.findIndex((q) => /feather\.webp$/.test(q.src));
    assert.ok(pic >= 1, `at ${t} s: nothing drawn under the feather (${calls.map((q) => q.src).join(', ')})`);
    const halo = calls[pic - 1], f = calls[pic];
    assert.equal(halo.src, 'baked-canvas', `at ${t} s: under the feather: ${halo.src}`);
    assert.deepEqual([halo.w, halo.h].map((v) => +v.toFixed(2)), [+(f.w * 1.6).toFixed(2), +(f.h * 1.6).toFixed(2)], `at ${t} s: the halo is 1.6 x the feather's box`);
    assert.ok(Math.abs(halo.x + halo.w / 2 - (f.x + f.w / 2)) < 1e-9 && Math.abs(halo.y + halo.h / 2 - (f.y + f.h / 2)) < 1e-9, `at ${t} s: centred on the feather`);
    assert.equal(halo.rot, f.rot, `at ${t} s: turned with it`);
  }
  assert.equal(bakes, 1, 'baked once');
  const rgba = stops.map(([o, c]) => [o, ...c.match(/[\d.]+/g)!.map(Number)]);
  assert.ok(rgba.length >= 2, `its gradient: ${JSON.stringify(stops)}`);
  for (const [, r, g, b, a] of rgba) {
    assert.ok(a <= 0.45, `alpha ${a} over 0.45`);
    assert.ok(r >= g && g >= b && r >= 240 && b >= 150, `warm cream: ${r},${g},${b}`);
  }
  assert.equal(rgba[rgba.length - 1][4], 0, 'it fades to nothing at its edge (no hard edge)');
  assert.equal(rgba[rgba.length - 1][0], 1, 'the last stop is the edge');
});
