/** THE SLIDE'S END IS NEVER DARK (w7SlideArt.ts CAM_END; DIRECT-58, 12-23, in the live game too): the camera went on through the painted daylight, and the last half second threw an error a frame
 *  and showed black. Every frame from the last metres until he is out, both settings, both ways up, with the pictures loaded: it draws, the daylight fills the view, and the white over it only grows. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

class Loaded { onload: (() => void) | null = null; width = 1024; height = 1024; naturalWidth = 1024; naturalHeight = 1024; complete = true; #src = ''; get src() { return this.#src; } set src(v: string) { this.#src = v; queueMicrotask(() => this.onload?.()); } addEventListener() {} decode() { return Promise.resolve(); } }
(globalThis as { Image?: unknown }).Image = Loaded;
/** a canvas over a page with no real one: it keeps numbers and strings as a real one does, each stamp (which file's picture, where) and each fill; a copy remembers its picture's file */
const page = () => {
  const stamps: Array<{ src: string; x: number; y: number; w: number; h: number }> = [], fills: string[] = [], cv = { width: 1, height: 1, src: '', style: {}, getContext: () => ctx }, grad = { addColorStop() {} };
  const ctx = new Proxy({ globalAlpha: 1, fillStyle: '', canvas: cv } as Record<string, unknown>, {
    get: (o, p) => (p === 'drawImage' ? (im: { src?: unknown }, ...a: number[]) => { const q = a.length > 4 ? a.slice(4) : a, src = typeof im.src === 'string' ? im.src : ''; cv.src ||= src; stamps.push({ src, x: q[0], y: q[1], w: q[2], h: q[3] }); }
      : p === 'fillRect' ? () => fills.push(typeof o.fillStyle === 'string' ? o.fillStyle : '') : p === 'measureText' ? () => ({ width: 100 }) : p === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) })
      : String(p).startsWith('create') ? () => grad : p in o ? o[p as string] : () => undefined),
    set: (o, p, v) => { o[p as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, stamps, fills, cv };
};
(globalThis as unknown as { document: { createElement: () => unknown } }).document.createElement = () => page().cv;
const { drawSlide, prewarmSlide } = await import('./w7SlideArt.ts');
const { buildCourse, SLIDE, SlideSim } = await import('./w7Slide.ts');

const IDLE = { left: false, right: false, jumpPressed: false, down: false };
test('every frame of the end draws, both settings and both ways up, and the white only grows', async () => {
  for (const [W, H] of [[390, 844], [844, 390], [360, 640], [1024, 768]]) for (const easy of [false, true]) {
    const sim = new SlideSim(buildCourse(1, easy)), where = `${W}x${H} ${easy ? 'Easy' : 'Normal'}`;
    // (it asks for its pictures one after the other)
    let ready = false;
    for (let i = 0; i < 60 && !(ready = prewarmSlide(sim, W, H, 1, 0)); i++) await new Promise((r) => setTimeout(r, 1));
    assert.ok(ready, 'the pictures are in');
    sim.z = sim.c.length - sim.c.speed * 0.5;
    let white = -1, frames = 0;
    for (; !sim.done; frames++) {
      sim.safeT = 9;
      sim.step(1 / 30, IDLE);
      const { ctx, stamps, fills } = page(), at = `${where}, ${sim.outT.toFixed(2)} s out`;
      assert.doesNotThrow(() => drawSlide(ctx, sim, W, H, 1, null), at);
      if (sim.outT < 0) continue;
      const a = Number(/^rgba\(240, 248, 255, ([\d.]+)\)$/.exec(fills.at(-1)!)?.[1] ?? NaN);
      assert.ok(a >= white, `${at}: the white ${white} to ${a}`);
      white = a;
      const day = stamps.find((q) => q.src.includes('chute-end-light'));
      assert.ok(day, `${at}: no daylight in the picture`);
      if (sim.outT > 0.8) assert.ok(day.x <= 0 && day.x + day.w >= W && day.y <= 0 && day.y + day.h >= H, `${at}: the daylight does not fill the view`);
    }
    assert.ok(white > 0.97 && frames > SLIDE.outro * 30, `${where}: ${white} after ${frames} frames`);
  }
});

test('the chamber opens out of that same daylight, thinning away, and a life lost after it opens out of the dark circle as ever', async () => {
  const { RealPlay } = await import('./realPlay.ts');
  const e = new RealPlay('7-4', 1).e as unknown as { slideRun: { phase: string; sim: InstanceType<typeof SlideSim> }; irisOpen: number; update(dt: number): void; drawIris(c: CanvasRenderingContext2D): void; respawnAtCheckpoint(why: string, say: boolean): void };
  const { sim } = e.slideRun;
  e.slideRun.phase = 'slide';
  sim.z = sim.c.length;
  for (let i = 0; i < 90 && e.slideRun.phase === 'slide'; i++) e.update(1 / 30);
  assert.equal(e.slideRun.phase, 'out');
  const seen: number[] = [], iris = () => { const { ctx, fills } = page(); e.drawIris(ctx); return { fills, ctx }; };
  while (e.irisOpen > 0) {
    const [f] = iris().fills;
    seen.push(Number(/^rgba\(240, 248, 255, ([\d.]+)\)$/.exec(f ?? '')?.[1] ?? NaN));
    e.update(1 / 30);
  }
  assert.ok(seen[0] > 0.97, `the first is all light: ${seen[0]}`);
  assert.ok(seen.length >= 20 && seen.every((a, i) => i === 0 || a <= seen[i - 1]) && seen.at(-1)! < 0.05, seen.join(' '));
  e.respawnAtCheckpoint('hurt', false);
  const { fills, ctx } = iris();
  assert.equal(fills.length, 0, 'no light');
  assert.match(String((ctx as unknown as { fillStyle: string }).fillStyle), /5, 12, 9/);
});
