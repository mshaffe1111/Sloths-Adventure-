/**
 * A stage's flags are drawn over its scenery pictures (ENG-CAM39 job 24): on 3-7 the river door (riverDoorPiece.ts, its tunnel wall on the
 * pieces' 'under' layer) was drawn AFTER the flags, which went first, right after the backdrop, so its last two flags were hidden behind the
 * wall, both ways. Read on the real engine's own frame: render() into a recording context, with the river door's draw and the flag pass
 * marked, at 3-7's last flag. Every piece layer behind the ground ('under', 'back') must come before the flags.
 * (Marks the flag pass under either name: drawWaterAndFlags on the build before, drawFlags after, so it runs and is red there.)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';

function recorder(cssW: number, cssH: number) {
  const canvas = { width: cssW * 2, height: cssH * 2, clientWidth: cssW, clientHeight: cssH, style: {} };
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const stack: Array<typeof m> = [];
  const known: Record<string, unknown> = {
    canvas,
    globalAlpha: 1, globalCompositeOperation: 'source-over', lineWidth: 1, font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000',
    textAlign: 'start', textBaseline: 'alphabetic', filter: 'none', imageSmoothingEnabled: true, shadowBlur: 0, shadowColor: 'transparent',
    shadowOffsetX: 0, shadowOffsetY: 0, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, lineDashOffset: 0, direction: 'ltr',
    save: () => void stack.push({ ...m }),
    restore: () => void (m = stack.pop() ?? m),
    translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
    scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
    setTransform: (a?: number | DOMMatrix, b?: number, c?: number, d?: number, e?: number, f?: number) => void (m = typeof a === 'number' ? { a, b: b!, c: c!, d: d!, e: e!, f: f! } : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    getTransform: () => ({ ...m, inverse: () => ({ ...m }) }),
    measureText: (t: string) => ({ width: t.length * 8, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createPattern: () => ({ setTransform: () => {} }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    isPointInPath: () => false,
  };
  return new Proxy(known, { get: (o, k: string | symbol) => (typeof k === 'symbol' ? undefined : k in o ? o[k] : () => {}), set: (o, k: string | symbol, v) => (typeof k === 'string' && (o[k] = v), true) }) as unknown as CanvasRenderingContext2D;
}

test('3-7, at its last flag (the river door\'s wall behind it): the flags are drawn after every scenery piece behind the ground, both ways', async () => {
  const problems: string[] = [];
  for (const [w, h] of [[844, 390], [390, 844]] as const) {
    const r = new RealPlay('3-7', 1);
    const e = r.e as unknown as Record<string, unknown> & { currentStage: { checkpoints?: Array<{ x: number; y: number }> }; pieces: Array<{ constructor: { name: string }; layers: readonly string[]; draw?: (...a: unknown[]) => void }>; render(): void; applyZoom(): void };
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99, ctx: recorder(w, h) });
    e.applyZoom();
    const cps = e.currentStage.checkpoints ?? [];
    const last = cps.reduce((a, b) => (b.x > a.x ? b : a));
    for (let i = 0; i < 90; i++) {
      r.stand(last.x - 120, last.y);
      r.frame();
    }
    const order: string[] = [];
    for (const p of e.pieces) {
      if (!p.draw || !p.layers.some((l) => l === 'under' || l === 'back')) continue;
      const d = p.draw.bind(p);
      p.draw = (...a: unknown[]) => { order.push(`${p.constructor.name}:${a[1]}`); return d(...a); };
    }
    for (const name of ['drawWaterAndFlags', 'drawFlags']) {
      const f = e[name] as ((...a: unknown[]) => void) | undefined;
      if (typeof f === 'function') e[name] = (...a: unknown[]) => { order.push('flags'); return f.apply(e, a); };
    }
    // (the frame's own off-screen canvases, the scenery's tiles among them, draw into recorders too: headlessDom.ts's surface takes calls,
    //  not arithmetic on its properties)
    const doc = (globalThis as unknown as { document: { createElement: unknown } }).document;
    const made = doc.createElement;
    const G = globalThis as unknown as Record<string, unknown>;
    class FakeCanvas { width = 256; height = 256; style = {}; getContext() { return recorder(256, 256); } }
    const had = { canvas: G.HTMLCanvasElement, image: G.HTMLImageElement };
    G.HTMLCanvasElement ??= FakeCanvas;
    G.HTMLImageElement ??= class {};
    const hadM = G.DOMMatrix;
    G.DOMMatrix ??= class { a = 1; b = 0; c = 0; d = 1; e = 0; f = 0; scale() { return this; } translate() { return this; } multiply() { return this; } inverse() { return this; } };
    doc.createElement = () => new FakeCanvas();
    // (left in place for this file's own process: a sheet that arrives after the frame draws through them too)
    void made; void had; void hadM;
    e.render();
    await new Promise((res) => setTimeout(res, 50));
    // (every shape played before any assert: a failure thrown mid-loop left this file's process waiting, never exiting)
    if (!order.includes('flags')) problems.push(`${w}x${h}: the flag pass never ran`);
    if (!order.some((o) => o.startsWith('RiverDoorPiece'))) problems.push(`${w}x${h}: the river door was not drawn (${order.join(', ')})`);
    const f = order.indexOf('flags');
    const later = order.filter((o, i) => o !== 'flags' && i > f);
    if (later.length) problems.push(`${w}x${h}: drawn over the flags: ${later.join(', ')} (order: ${order.join(', ')})`);
  }
  assert.deepEqual(problems, []);
});
