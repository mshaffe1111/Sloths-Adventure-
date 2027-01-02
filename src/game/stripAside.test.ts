/**
 * A strip unpacked off the main thread draws the <img>'s own px (stripAside.ts, REL-51). The px themselves are compared in a browser
 * (tools/perf/asidecheck.mjs); here: the road each size takes, that a copy is used, let go and never left behind.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ASIDE_WAIT_MS, asideIn, asidesHeld, drawAside, hasAside, letAsideGo, letAsidesGo, roadOf, spentCopies, unpackAside } from './stripAside.ts';

test('the road: plain over a half, from the half at or under it, the <img> itself for an odd side or a quarter', () => {
  assert.equal(roadOf(3520, 1736, 2654, 1309), 'whole');
  assert.equal(roadOf(3520, 1736, 1761, 868), 'whole');
  assert.equal(roadOf(3520, 1736, 1760, 868), 'half');
  assert.equal(roadOf(3520, 1736, 1654, 816), 'half');
  assert.equal(roadOf(2113, 1302, 993, 612), 'half', 'an odd side: its half rounds up');
  assert.equal(roadOf(3520, 1736, 880, 434), 'img');
  assert.equal(roadOf(2113, 1302, 2747, 1693), 'whole');
});

const g = globalThis as Record<string, unknown>;
/** a stand-in browser: bitmaps of the picture's size, canvases that note what is drawn on them */
function browser(t: { after(fn: () => void): void }) {
  const log: string[] = [], was = { c: g.createImageBitmap, f: g.fetch, d: g.document };
  const ctx = (who: string) => ({ imageSmoothingQuality: 'high', imageSmoothingEnabled: true, getTransform: () => ({ a: 1, d: 1 }), drawImage(this: { imageSmoothingQuality: string }, src: { is: string }) { log.push(`${who}<${src.is}:${this.imageSmoothingQuality}`); } });
  let open = 0;
  g.fetch = async () => ({ ok: true, blob: async () => ({}) });
  g.createImageBitmap = async () => { open++; return { is: 'bitmap', width: 3520, height: 1736, close() { open--; } }; };
  g.document = { createElement: () => { const c = ctx('half'); return { is: 'half', width: 0, height: 0, getContext: () => c }; } };
  t.after(() => { letAsidesGo(); Object.assign(g, { createImageBitmap: was.c, fetch: was.f, document: was.d }); });
  return { log, ctx, open: () => open };
}
const picture = () => ({ is: 'img', naturalWidth: 3520, naturalHeight: 1736 }) as unknown as HTMLImageElement;

test('a copy is drawn plain in place of the <img>, from its half where that is asked, and the smoothing asked for is put back', async (t) => {
  const b = browser(t), im = picture(), c = b.ctx('fit');
  await unpackAside(im, 'u');
  assert.ok(hasAside(im));
  drawAside(c as never, im, 3520, 1736, 0, 0, 2654, 1309);
  drawAside(c as never, im, 3520, 1736, 0, 0, 1654, 816);
  assert.deepEqual(b.log, ['fit<bitmap:low', 'half<bitmap:low', 'fit<half:low']);
  assert.equal(c.imageSmoothingQuality, 'high');
  // (its half counts too: a quarter as much again)
  assert.equal(Math.round(asidesHeld().mb), 31);
  letAsideGo(im);
  assert.deepEqual([hasAside(im), b.open(), asidesHeld().n], [false, 0, 0]);
  drawAside(c as never, im, 3520, 1736, 0, 0, 1654, 816);
  assert.equal(b.log.at(-1), 'fit<img:high', 'let go: the picture itself, as before');
});

test('no copy where the file does not come, or is another size: the picture itself', async (t) => {
  const b = browser(t), im = picture();
  g.fetch = async () => ({ ok: false });
  await unpackAside(im, 'u');
  assert.ok(!hasAside(im));
  g.fetch = async () => { throw new Error('offline'); };
  await unpackAside(im, 'u');
  assert.ok(!hasAside(im));
  g.fetch = async () => ({ ok: true, blob: async () => ({}) });
  const small = { ...picture(), naturalWidth: 100 } as HTMLImageElement;
  await unpackAside(small, 'u');
  assert.deepEqual([hasAside(small), b.open()], [false, 0]);
});

test('one that hangs is given up in time, and what comes of it later is let go: the picture itself is drawn, as before', async (t) => {
  const b = browser(t), im = picture(), make = g.createImageBitmap as () => Promise<unknown>;
  let come = () => {};
  g.createImageBitmap = () => new Promise((r) => { come = () => { void make().then(r); }; });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let done = false;
  const w = unpackAside(im, 'u').then(() => { done = true; });
  for (let i = 0; i < 9; i++) await Promise.resolve();
  t.mock.timers.tick(ASIDE_WAIT_MS - 1);
  for (let i = 0; i < 9; i++) await Promise.resolve();
  assert.equal(done, false, 'waited for');
  t.mock.timers.tick(1);
  await w;
  assert.ok(ASIDE_WAIT_MS <= 5000 && !hasAside(im));
  come();
  for (let i = 0; i < 9; i++) await Promise.resolve();
  assert.deepEqual([hasAside(im), b.open()], [false, 0], 'late: closed, never kept');
});

test('cut again in play: the copy is sent for once and waited for; one that will not come is not waited for twice', async (t) => {
  const b = browser(t), im = Object.assign(picture(), { src: 'u' }), wait = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
  let asks = 0;
  const f = g.fetch as () => Promise<unknown>;
  g.fetch = () => { asks++; return f(); };
  assert.deepEqual([asideIn(im), asideIn(im), asks], [false, false, 1]);
  await wait();
  assert.deepEqual([asideIn(im), asks], [true, 1]);
  letAsideGo(im);
  assert.deepEqual([asideIn(im), asks], [false, 2], 'gone since: sent for again');
  await wait();
  letAsideGo(im);
  g.fetch = async () => { asks++; return { ok: false }; };
  assert.equal(asideIn(im), false);
  await wait();
  assert.deepEqual([asideIn(im), asideIn(im), asks, b.open()], [true, true, 3, 0], 'it will not come: the picture itself, as before');
});

test('the copies go: once a stage is ready, once a set in play has every fit, and with a set let go', () => {
  const src = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  const ready = src('./stageReady.ts'), scene = src('./scenery.ts');
  assert.ok(ready.indexOf('fitScenery(cfg.worldIndex, engine);') < ready.indexOf('letAsidesGo();'), 'after the stage\'s fits are cut');
  assert.match(scene, /if \(!going\) for \(const \[q, m, other, mo\] of \[\[ltA, mA, ltB, mB\], \[ltB, mB, ltA, mA\]\] as const\) if \(q && m === 'fit'\) letSetGo\(q, mo === 'fit' \? null : other\);/);
  assert.match(scene, /onSetGone\(\(set\) => \{[^\n]*letSetGo\(set\); \}\);/);
});

test("one set in two lights (5-7's dusk and evening): the finished light lets go of no copy the other has still to cut from", () => {
  const p = (n: string) => ({ n }), far = p('far'), mid = p('mid'), near = p('near'), sky = p('sky'), own = p('own');
  assert.deepEqual(spentCopies([far, mid, near, sky, null], [far, mid, near, sky, null]), [], 'the very same set: every one is still needed');
  assert.deepEqual(spentCopies([far, mid, near, sky, null], [own, mid, null, null, null]), [far, near, sky], 'one shared strip stays, the rest go');
  assert.deepEqual(spentCopies([far, null, near, undefined], null), [far, near], 'the other light is all cut, or there is none: all go');
});
