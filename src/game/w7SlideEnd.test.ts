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
const { drawSlide, newPace, prewarmSlide, RUSH, rushSize } = await import('./w7SlideArt.ts');
const { buildCourse, SLIDE, SlideSim } = await import('./w7Slide.ts');
const { setLean } = await import('./lean.ts');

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

test('drawn lean (lean.ts, ENG-LIGHT) the slide takes far fewer stamps, and a level that does not ask is drawn as ever', async () => {
  const count = (lean: boolean): number => {
    setLean(lean);
    const sim = new SlideSim(buildCourse(1, false));
    sim.z = 60; sim.clock = 5;
    // (twice: what it makes once is made in the first)
    for (let i = 0; i < 2; i++) { const { ctx, stamps } = page(); drawSlide(ctx, sim, 844, 390, 2, null); if (i) return stamps.length; }
    return 0;
  };
  try {
    const plain = count(false), lean = count(true), again = count(false);
    assert.equal(again, plain, 'not lean again: every stamp as before');
    assert.ok(lean < plain * 0.8, `${lean} stamps for ${plain}`);
  } finally { setLean(false); }
});

test('the build takes along only the sheets the slide draws: each is asked for by its whole name (by a pattern the whole folder went out in the app, two sheets with holy figures among them; the lead, 12-24)', async () => {
  const { readFileSync } = await import('node:fs'), src = readFileSync(new URL('./w7SlideArt.ts', import.meta.url), 'utf8');
  assert.ok(!/w7slide\/\$\{/.test(src)); assert.deepEqual([...src.matchAll(/w7slide\/([\w-]+)\.webp'/g)].map((m) => m[1]).sort(), ['chute-ceiling', 'chute-end-light', 'chute-wall-roots', 'flume-cave', 'flume-pokey', 'flume-props']);
});

test('drawn lean the dark scene is smaller only while it rushes at him: whole at the start, at once under a pause, and at the end; never by more than a step from frame to frame but at a pause', () => {
  const p = newPace(), sim = { z: 0, outT: -1 }, step = (1 - RUSH.small) / RUSH.steps + 1e-9, go = () => { sim.z += 0.28; return rushSize(p, sim, false); };
  assert.equal(rushSize(p, sim, false), 1, 'its first frame');
  let was = 1;
  for (let i = 0; i < 60; i++) { const s = go(); assert.ok(s <= was && was - s <= step, `frame ${i}: ${was} to ${s}`); was = s; }
  assert.equal(was, RUSH.small, 'on his way');
  for (let i = 0; i < RUSH.hold; i++) assert.equal(rushSize(p, sim, false), RUSH.small, 'a blow that holds him still for some frames changes nothing');
  go();
  assert.equal(rushSize(p, sim, true), 1, 'the one frame drawn under a pause');
  assert.ok(go() >= 1 - step, 'and on again from there, step by step');
  for (let i = 0; i < 60; i++) was = go();
  for (let i = 0; i < 40; i++) { const s = rushSize(p, sim, false); assert.ok(s >= was && s - was <= step); was = s; }
  assert.equal(was, 1, 'standing for long: whole');
  for (let i = 0; i < 60; i++) was = go();
  sim.outT = 0; for (let t = 0; t < SLIDE.outro * 30 - 1; t++) { const s = go(); assert.ok(s >= was && s - was <= step); was = s; }
  assert.equal(was, 1, 'whole again before he is out');
  assert.equal(rushSize(p, { z: 5, outT: -1 }, false), 1, 'and another slide begins whole');
});

test('all that the flume draws from is made under the title card, not in his first second on the floor (ENG-LIGHT, 12-24: eight frames of 65 to 180 ms); a picture that comes later is made then', async () => {
  const { RealPlay } = await import('./realPlay.ts');
  type Run = { warmed: number; overlay: (...a: unknown[]) => void };
  const r = new RealPlay('7-4', 1), e = r.e as unknown as { slideRun: Run; settleNext(): boolean };
  assert.equal(e.slideRun.warmed, 0);
  // (as stageReady.ts does it, after the last picture is in)
  let was8 = 0, goes = 0;
  for (let i = 0; i < 60 && e.slideRun.warmed < 8; i++) { const more = e.settleNext(); assert.ok(e.slideRun.warmed - was8 <= 1, 'one at a time'); if (e.slideRun.warmed > was8) { goes++; assert.equal(more, e.slideRun.warmed < 8, 'and it says whether there is more'); } was8 = e.slideRun.warmed; await new Promise((ok) => setTimeout(ok, 1)); }
  assert.equal(goes, 8); assert.equal(e.settleNext(), false);
  const { readFileSync } = await import('node:fs'); assert.match(readFileSync(new URL('./stageReady.ts', import.meta.url), 'utf8'), /while \(!live\(\) && engine\.settleNext\?\.\(\)\) await sleep\(0\);/, 'with a breath between two');
  assert.equal(e.slideRun.warmed, 8, 'all eight points of it');
  // (and nothing of it is left for play)
  let made = 0;
  const doc = document as unknown as { createElement: () => unknown }, was = doc.createElement;
  doc.createElement = () => { made++; return was(); };
  try { for (let i = 0; i < 40; i++) e.slideRun.overlay(page().ctx, 1, 844, 390, (x: number, y: number) => [x, y], [100, 100]); } finally { doc.createElement = was; }
  assert.deepEqual([e.slideRun.warmed, made], [8, 0]);
  // (a picture not in as the card opens: play makes the rest, one every fourth frame, as ever)
  e.slideRun.warmed = 6;
  for (let i = 0; i < 8; i++) e.slideRun.overlay(page().ctx, 1, 844, 390, (x: number, y: number) => [x, y], [100, 100]);
  assert.equal(e.slideRun.warmed, 8);
});
