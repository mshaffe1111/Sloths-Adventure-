/**
 * The nets at the device's scale (ENG-FALLFRAME, the lead's ruling 12-19 6:48 PM): a net was baked once at WORLD size and stretched to
 * the screen (dpr x zoom, ~1.8x upright) under smoothing 'high' every frame: 6.6 ms upright, 8.8 sideways at 4-5's fall foot. Now each
 * net is baked at the device's scale, in tiles, and stamped 1:1 (no resample); re-baked on the zoom's step as the backdrop strips' fits
 * are (one tile a frame once the zoom holds, the old bake drawn scaled meanwhile); only the tiles in view (and a ring, once seen) are kept.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import * as NA from './netArt.ts';
import type { Net } from './net.ts';

const g = globalThis as unknown as { document: { createElement: (t: string) => unknown } };
let made = 0;
// a canvas the bake draws into (nothing drawn: its size is what is checked)
// (its context never says it was lost: canvasLost.ts asks isContextLost)
const sink: unknown = new Proxy(function () {}, { get: (_t, k) => (k === 'isContextLost' ? undefined : k === 'measureText' ? () => ({ width: 10 }) : sink), apply: () => sink, set: () => true });
g.document.createElement = () => {
  made++;
  return { width: 300, height: 150, style: {}, getContext: () => sink };
};
const pic = (w: number, h: number) => ({ width: w, height: h, naturalWidth: w, naturalHeight: h }) as unknown as HTMLImageElement;
NA.setNetArtForTest(Object.fromEntries((Object.keys(NA.NET_ART) as NA.NetPiece[]).map((k) => [k, pic(NA.NET_ART[k].w * 2, NA.NET_ART[k].h * 2)])));

type Tf = { a: number; b: number; c: number; d: number; e: number; f: number };
/** the game's canvas: its transform kept as the engine sets it, every drawImage recorded with the transform it was made under */
function screen(k: number, camX: number, camY: number) {
  let tf: Tf = { a: k, b: 0, c: 0, d: k, e: -Math.round(camX * k), f: -Math.round(camY * k) };
  const stack: Tf[] = [];
  const draws: Array<{ tf: Tf; args: unknown[] }> = [];
  const ctx = {
    getTransform: () => ({ ...tf }),
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => { tf = { a, b, c, d, e, f }; },
    save: () => stack.push({ ...tf }),
    restore: () => { tf = stack.pop() ?? tf; },
    drawImage: (...args: unknown[]) => draws.push({ tf: { ...tf }, args }),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, draws };
}
// a net the size of 4-5's largest (800 x 1670 world), the view upright (440 x 968 world) over its middle
const NET = { id: 1, x0: 1000, x1: 1800, top: 2000, bottom: 3670 } as Net;
const VIEW = { x0: 1200, x1: 1640, y0: 2400, y1: 3368 };
const K = 1.82;

test('a net is stamped 1:1 on the device pixels: no draw of it is resized', () => {
  NA.resetNetBakesForTest?.();
  const s = screen(K, VIEW.x0, VIEW.y0);
  NA.drawNets(s.ctx, [NET], VIEW);
  assert.ok(s.draws.length > 0, 'the net is drawn');
  for (const d of s.draws) {
    assert.deepEqual([d.tf.a, d.tf.b, d.tf.c, d.tf.d], [1, 0, 0, 1], `drawn under no scale (was ${JSON.stringify(d.tf)})`);
    assert.equal(d.args.length, 3, 'drawn at its own size (no width and height given)');
    assert.ok(Number.isInteger(d.args[1]) && Number.isInteger(d.args[2]), `at whole device pixels: ${d.args[1]}, ${d.args[2]}`);
  }
});

test('the tiles drawn cover the net\'s part of the view, edge to edge, and land where the net is', () => {
  NA.resetNetBakesForTest?.();
  const s = screen(K, VIEW.x0, VIEW.y0);
  NA.drawNets(s.ctx, [NET], VIEW);
  const T = NA.NET_TILE;
  assert.ok(T > 0, 'a tile size');
  const xs = new Set(s.draws.map((d) => d.args[1] as number)), ys = new Set(s.draws.map((d) => d.args[2] as number));
  const ox = Math.floor((NET.x0 - NA.NET_BAKE_PAD) * K) - Math.round(VIEW.x0 * K), oy = Math.floor((NET.top - NA.NET_BAKE_PAD) * K) - Math.round(VIEW.y0 * K);
  for (const x of xs) assert.equal((x - ox) % T, 0, 'each tile on the net\'s own grid of device pixels');
  for (const y of ys) assert.equal((y - oy) % T, 0, 'each tile on the net\'s own grid of device pixels');
  // the view's device rect (0..440K, 0..968K) is covered: the first tile starts at or before 0 and the last ends at or past the edge
  const W = Math.round((VIEW.x1 - VIEW.x0) * K), H = Math.round((VIEW.y1 - VIEW.y0) * K);
  assert.ok(Math.min(...xs) <= 0 && Math.max(...xs) + T >= W, `across: tiles ${[...xs].sort((a, b) => a - b)} for ${W}`);
  assert.ok(Math.min(...ys) <= 0 && Math.max(...ys) + T >= H, `down: tiles ${[...ys].sort((a, b) => a - b)} for ${H}`);
});

test('memory: only the tiles in and next to the view are held, none bigger than a tile; a net far off is let go', () => {
  NA.resetNetBakesForTest?.();
  const s = screen(K, VIEW.x0, VIEW.y0);
  for (let i = 0; i < 30; i++) NA.drawNets(s.ctx, [NET], VIEW);
  const m = NA.netBakeBytes?.();
  assert.ok(m, 'the bytes held can be read');
  const T = NA.NET_TILE;
  // the view (801 x 1762 device px) touches 3 x 4 of this net's tiles; none is baked ahead (ahead, a ring of them held 29.7 MiB at 4-5's
  // two widest nets upright)
  assert.equal(m.tiles, 12, `tiles held ${m.tiles}`);
  assert.ok(m.largest <= T * T * 4, `largest ${m.largest}`);
  const whole = Math.ceil((NET.x1 - NET.x0 + 40) * K) * Math.ceil((NET.bottom - NET.top + 40) * K) * 4;
  assert.ok(m.bytes < whole, `held ${m.bytes} under the whole net at this scale ${whole}`);
  // the view moved just past the net (out of view, still within a view of it): its tiles go too (they were kept: 19.0 MiB at 4-5's x 5240)
  NA.drawNets(screen(K, 2150, VIEW.y0).ctx, [NET], { x0: 2150, x1: 2590, y0: VIEW.y0, y1: VIEW.y1 });
  assert.equal(NA.netBakeBytes().bytes, 0, 'a net just out of view holds no tiles');
  NA.drawNets(s.ctx, [NET], VIEW);
  NA.drawNets(s.ctx, [NET], { x0: 9000, x1: 9440, y0: 2400, y1: 3368 });
  assert.equal(NA.netBakeBytes().bytes, 0, 'out of view by more than a view: nothing held');
});

test('a zoom step: while the scale moves the old bake is drawn and nothing is baked; once it holds, one tile a frame, then 1:1', () => {
  NA.resetNetBakesForTest?.();
  const a = screen(K, VIEW.x0, VIEW.y0);
  for (let i = 0; i < 30; i++) NA.drawNets(a.ctx, [NET], VIEW);
  // the zoom moves three frames running
  for (const k of [K * 1.02, K * 1.04, K * 1.06]) {
    made = 0;
    const s = screen(k, VIEW.x0, VIEW.y0);
    NA.drawNets(s.ctx, [NET], VIEW);
    assert.equal(made, 0, `k ${k.toFixed(3)}: no tile baked while the zoom moves`);
    assert.ok(s.draws.length > 0 && s.draws.every((d) => d.args.length === 7 || d.args.length === 5), 'the old bake drawn, scaled');
  }
  // it holds: one tile a frame until the view is whole, then stamped 1:1
  const k = K * 1.06;
  let frames = 0;
  for (;;) {
    made = 0;
    const s = screen(k, VIEW.x0, VIEW.y0);
    NA.drawNets(s.ctx, [NET], VIEW);
    assert.ok(made <= 1, `frame ${frames}: ${made} tiles baked (one at most)`);
    frames++;
    if (s.draws.every((d) => d.args.length === 3)) break;
    assert.ok(frames < 40, 'the new bake is whole within 40 frames');
  }
  assert.ok(frames > 1, 'the re-bake is spread over frames');
});
