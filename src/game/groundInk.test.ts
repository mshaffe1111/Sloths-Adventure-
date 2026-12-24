/**
 * THE GROUND SQUARES' INK (ENG-PERF47, drawcheck's 4-42: drawImageScreens 7.46 of 7.5 upright). A painted ground square was stamped whole
 * every frame, though where a bank's end or top crosses it most of it is air: 4-42's basin drew a screen of ground squares a frame, two
 * thirds of it clear: 6 of its 15 squares held no paint at all. Each square now keeps the box its paint reaches (inkBox.ts: from the
 * calls, no readback) and is not stamped where its paint reached nothing; one with paint that is mostly air is stamped in its parts
 * (inkCells.ts, ENG-W6LEAF: 6-7's channels stamped a screen of squares, 0.2 of it paint), the same px of it at the same px of the world.
 * THE OLD RULE, and why it is out (the lead, 12-23): a square with any paint was stamped whole, because one cut to its box came out up to 6 of 255 different inside
 * the soil on a graphics chip. That was a cut wherever the paint ended, inside a pixel. These are cut on whole device pixels, and the picture is held by a number
 * instead: no colour of any pixel more than APART (9) of 255 from the whole square's, headlessStamps.ts; a planted bad cut is red.
 *   npx tsx --test src/game/groundInk.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { APART, mostApart, planted, type Grid } from './headlessStamps.ts';
import { inkContext } from './inkBox.ts';
import { isCleanCopy } from './groundPaint.ts';
import type { Platform } from './types.ts';

// (a 2D context that only keeps its transform: the tracker works the box out from the calls it is handed)
function fake(w: number, h: number): CanvasRenderingContext2D {
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const stack: Array<typeof m> = [];
  const g: Record<string, unknown> = {
    canvas: { width: w, height: h }, lineWidth: 1, lineJoin: 'round', miterLimit: 10, shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0, shadowColor: 'rgba(0,0,0,0)', filter: 'none',
    getTransform: () => ({ ...m }),
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void (m = { a, b, c, d, e, f }),
    translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
    scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
    save: () => void stack.push({ ...m }),
    restore: () => void (m = stack.pop() ?? m),
  };
  return new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : () => {}), set: (t, k, v) => ((t[k as string] = v), true) }) as unknown as CanvasRenderingContext2D;
}

test('inkContext: the box holds every paint under its transform, a stroke by its width, a clip narrows it, save/restore keep the clip; nothing painted is null', () => {
  const { ctx, box } = inkContext(fake(400, 400));
  assert.equal(box(), null, 'nothing painted');
  ctx.beginPath();
  ctx.rect(10, 10, 20, 20);
  assert.equal(box(), null, 'a path alone paints nothing');
  ctx.setTransform(2, 0, 0, 2, 5, 0);
  ctx.fillRect(10, 20, 10, 5);
  assert.deepEqual(box(), { x0: 25, y0: 40, x1: 45, y1: 50 }, 'fillRect under a scale and shift');
  // (a clip by a path's box: a big picture under it paints only the clip's box)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath();
  ctx.rect(100, 100, 50, 50);
  ctx.clip();
  ctx.drawImage({ width: 10, height: 10 } as unknown as CanvasImageSource, -1000, -1000, 5000, 5000);
  assert.deepEqual(box(), { x0: 25, y0: 40, x1: 150, y1: 150 }, 'a picture clipped to the box of its clip');
  ctx.restore();
  // (restored: the clip is gone; a stroke reaches past its path by its width)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath();
  ctx.moveTo(200, 200);
  ctx.lineTo(300, 200);
  ctx.lineWidth = 4;
  ctx.stroke();
  const b = box()!;
  assert.ok(b.x1 >= 304 && b.y0 <= 196 && b.y1 >= 204, `a stroke's width counted: ${JSON.stringify(b)}`);
  // (off the canvas: nothing; two paints off either side do not box the canvas between them)
  const t = inkContext(fake(100, 100));
  t.ctx.fillRect(-500, -500, 100, 100);
  t.ctx.fillRect(400, 400, 100, 100);
  assert.equal(t.box(), null, 'paint wholly off the canvas takes nothing');
  // (text: its reach is not worked out, the whole canvas)
  const u = inkContext(fake(100, 80));
  u.ctx.fillText('x', 10, 10);
  assert.deepEqual(u.box(), { x0: 0, y0: 0, x1: 100, y1: 80 });
  // (a margin, kept inside the canvas)
  const v = inkContext(fake(100, 100));
  v.ctx.fillRect(2, 50, 10, 10);
  assert.deepEqual(v.box(4), { x0: 0, y0: 46, x1: 16, y1: 64 });
});

// (pictures that load at once, and canvases whose 2D context records each picture drawn into it: groundSeams.test.ts's stubs)
type Rec = { into: string; src: unknown; a: number[] };
function stubArt() {
  const G = globalThis as unknown as Record<string, unknown>;
  const doc = G.document as { createElement: unknown };
  const wasImage = G.Image, wasCreate = doc.createElement;
  G.Image = class {
    onload: (() => void) | null = null;
    width = 2048;
    height = 2944;
    naturalWidth = 2048;
    naturalHeight = 2944;
    complete = true;
    set src(_u: string) { setTimeout(() => this.onload?.(), 0); }
    decode() { return Promise.resolve(); }
  };
  const recs: Rec[] = [];
  const ctx2d = (name: string, cv: object) => {
    let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const stack: Array<typeof m & { mode: unknown }> = [];
    const g: Record<string, unknown> = {
      canvas: cv, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '', strokeStyle: '', imageSmoothingEnabled: true, imageSmoothingQuality: 'high', lineWidth: 1,
      drawImage: (src: unknown, ...a: number[]) => void recs.push({ into: name, src, a }),
      getTransform: () => ({ ...m }),
      setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void (m = { a, b, c, d, e, f }),
      translate: (x: number, y: number) => void (m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y }),
      scale: (x: number, y: number) => void (m = { ...m, a: m.a * x, d: m.d * y }),
      // (the painting mode goes back too, as a real canvas does it: left at 'source-atop' the ink map took the next bank for no paint)
      save: () => void stack.push({ ...m, mode: g.globalCompositeOperation }),
      restore: () => { const was = stack.pop(); if (was) { const { mode, ...t } = was; m = t; g.globalCompositeOperation = mode; } },
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      createPattern: () => ({}),
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      measureText: () => ({ width: 10 }),
    };
    return new Proxy(g, { get: (t, k) => (k in t ? t[k as string] : () => {}), set: (t, k, v) => ((t[k as string] = v), true) });
  };
  let n = 0;
  doc.createElement = () => {
    const cv: Record<string, unknown> = { width: 0, height: 0, style: {} };
    const c = ctx2d(`square${n++}`, cv);
    cv.getContext = () => c;
    return cv;
  };
  return { recs, ctx2d, restore: () => { G.Image = wasImage; doc.createElement = wasCreate; } };
}
const P = (x: number, x1: number, y: number, extra: Partial<Platform> = {}): Platform => ({ id: x, x, y, width: x1 - x, height: 600, type: 'solid', ...extra }) as Platform;

test("a ground square its paint never reached is not stamped; one it reached is stamped where its paint is, all of it, px for px (4-42's basin: drawcheck's drawImageScreens; 6-7's channels)", async () => {
  const { recs, ctx2d, restore } = stubArt();
  try {
    const { drawProtoScene, protoArtReady, setKitWorld } = await import('./protoArt.ts');
    const { warmGround } = await import('./groundPaint.ts');
    setKitWorld(4);
    warmGround(4);
    protoArtReady();
    for (let i = 0; i < 20 && !(protoArtReady() && warmGround(4)); i++) await new Promise((r) => setTimeout(r, 5));
    assert.ok(protoArtReady() && warmGround(4), 'the stubbed sheets loaded');
    // (a bank ending at 10300, 60 into the square 10240..10496; the next square, 10496..10752, is inside the 300 a bank's end may
    //  reach, so it is painted, though nothing of the bank's reaches it)
    const plats = [P(9000, 10300, 1400)];
    const main = ctx2d('main', { width: 1100, height: 540 }) as unknown as CanvasRenderingContext2D;
    main.setTransform(2, 0, 0, 2, -9984 * 2, -1280 * 2);
    const view = { x0: 9984, x1: 10751, y0: 1280, y1: 1535 };
    const st = { brokeAt: new Map(), movedAt: new Map() };
    for (let i = 0; i < 6; i++) drawProtoScene(main, plats, [], [], 0, view, st);
    recs.length = 0;
    drawProtoScene(main, plats, [], [], 0, view, st);
    const square = (r: Rec) => r.into === 'main' && typeof r.src === 'object' && r.src !== null && 'getContext' in (r.src as object) && !isCleanCopy(r.src);
    const stamps = recs.filter(square).map((r) => ({ x: r.a[4], y: r.a[5], w: r.a[6], h: r.a[7] }));
    const at = (x: number) => stamps.find((q) => Math.abs(q.x - x) < 1);
    assert.ok(at(9984) && at(9984)!.w === 256, `the square under the bank is stamped whole: ${JSON.stringify(stamps)}`);
    // (the bank's end reaches 60 px into this one, from its top at 1400 down: that much of it is stamped, and not its air)
    const end = stamps.filter((q) => q.x >= 10240 - 1e-6 && q.x < 10496);
    assert.ok(end.length > 0 && Math.min(...end.map((q) => q.x)) === 10240 && Math.max(...end.map((q) => q.x + q.w)) >= 10300 && Math.min(...end.map((q) => q.y)) <= 1400 && Math.max(...end.map((q) => q.y + q.h)) === 1536, `the square holding the bank's end is stamped where its paint is: ${JSON.stringify(stamps)}`);
    assert.ok(end.reduce((s, q) => s + q.w * q.h, 0) < 256 * 256 * 0.8, `and not its air: ${JSON.stringify(stamps)}`);
    assert.equal(at(10496), undefined, `the square no paint of the bank reaches is not stamped: ${JSON.stringify(stamps)}`);
    // (and the px of the square lie where the whole one's do: source (2 s, 2 s, 256 s, 256 s) to the whole world square, or a part of it by the same rule, none over another)
    for (const r of recs.filter(square)) {
      const s = 2, X = Math.floor(r.a[4] / 256 + 1e-9) * 256, Y = Math.floor(r.a[5] / 256 + 1e-9) * 256;
      assert.ok(Math.abs(r.a[0] - (2 + r.a[4] - X) * s) < 1e-6 && Math.abs(r.a[1] - (2 + r.a[5] - Y) * s) < 1e-6 && Math.abs(r.a[2] - r.a[6] * s) < 1e-6 && Math.abs(r.a[3] - r.a[7] * s) < 1e-6, `px for px: ${r.a.join(',')}`);
      assert.ok(r.a[4] + r.a[6] <= X + 256 + 1e-6 && r.a[5] + r.a[7] <= Y + 256 + 1e-6, `inside its square: ${r.a.join(',')}`);
    }
    // (PICTURE AGAINST PICTURE: the bank drawn from these stamps and from whole squares, still and with the view inside a pixel; and four bad cuts, each seen)
    const bank = (x: number, y: number) => (x < 10300 && y > 1400 ? 1 : 0), put = recs.filter(square);
    for (const [e, f] of [[-9984 * 2, -1280 * 2], [-9984 * 2 - 0.37, -1280 * 2 - 0.71]]) {
      main.setTransform(2, 0, 0, 2, e, f);
      recs.length = 0;
      drawProtoScene(main, plats, [], [], 0, view, st);
      const now = recs.filter(square), t: Grid = { a: 2, e, f, x0: 360, y0: 180, x1: 700, y1: 510 }, most = mostApart(now, t, bank);
      assert.ok(most <= APART, `cut to its paint the ground is up to ${most.toFixed(1)} of 255 from the whole one (view at ${e}, ${f})`);
      for (const [name, bad] of Object.entries(planted)) assert.ok(mostApart(bad(now, 2), t, bank, now) > APART, `${name}: not seen (${mostApart(bad(now, 2), t, bank, now).toFixed(1)})`);
    }
    assert.ok(put.length > 0);
    stamps.forEach((p, i) => stamps.slice(i + 1).forEach((q) => assert.ok(p.x + p.w <= q.x + 1e-6 || q.x + q.w <= p.x + 1e-6 || p.y + p.h <= q.y + 1e-6 || q.y + q.h <= p.y + 1e-6, `one part over another: ${JSON.stringify([p, q])}`)));
  } finally {
    restore();
  }
});
