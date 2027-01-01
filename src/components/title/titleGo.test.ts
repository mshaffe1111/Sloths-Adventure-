/**
 * THE MENUS' PICTURES GO AS A STAGE STARTS (TitleScene.tsx letTitleGo, fetchTitle; the pair: pairLife.ts letPairGo; the front page's ground: src/front/front.ts rest): the pair's animation sheets (31 MB of idles, up to 36
 * more of a moment) and the painting's strips stayed decoded behind every stage. They come back behind the pause card's leave question.
 * (No bundler here, so no strips: what they do is measured on the page, reference/qa-reports/ENG-LAIRDRAW/REPORT.md.)
 */
import '../../game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const open = new Set<string>();
let made = 0;
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 100;
  naturalHeight = 50;
  decoding = '';
  url = '';
  static stuck = false;
  set src(v: string) { this.url = v; if (!FakeImage.stuck) setTimeout(() => this.onload?.(), 1); }
  get src() { return this.url; }
  decode() { return Promise.resolve(); }
}
const g = globalThis as Record<string, unknown>;
g.Image = FakeImage;
/** what was made a bitmap of: an <img> is unpacked on the main thread by that, a file's bytes are not */
const madeOf = new Set<string>();
g.fetch = async (url: string) => ({ ok: true, blob: async () => ({ url: String(url) }) });
g.createImageBitmap = async (im: { url: string }) => {
  madeOf.add(im instanceof FakeImage ? 'an <img>' : 'its file');
  const name = `${im.url.split('/').pop()}#${++made}`;
  open.add(name);
  return { width: 10, height: 10, close: () => open.delete(name) };
};
const { fetchTitle, letTitleGo } = await import('./TitleScene.tsx');
const names = () => [...open].map((q) => q.split('#')[0]).sort();
const IDLES = ['clip-meeca-idle.webp', 'clip-pokey-idle.webp'];

test('the pair\'s sheets are closed as a stage starts, and asked for again when he is asked whether to leave', async () => {
  await fetchTitle(60);
  assert.deepEqual(names(), IDLES);
  letTitleGo();
  assert.deepEqual(names(), [], 'none held behind a stage');
  assert.deepEqual([...madeOf], ['its file'], 'each unpacked away from the main thread');
  await fetchTitle(60);
  assert.deepEqual(names(), IDLES);
  letTitleGo();
});

test('he stays after all while they are still on their way: they are closed as they land', async () => {
  void fetchTitle(60);
  letTitleGo();
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(names(), []);
});

test('the title never waits for ever: the question is answered after its time even when a picture will not come', async () => {
  letTitleGo(); FakeImage.stuck = true;
  const t0 = performance.now();
  await Promise.race([fetchTitle(120), new Promise((r) => setTimeout(r, 2000))]);
  const took = performance.now() - t0;
  assert.ok(took >= 100 && took < 1000, `${Math.round(took)} ms`);
  FakeImage.stuck = false;
  letTitleGo();
});

test('it is wired: every start of a stage lets them go; the pause card, for the title, stays until they are back', () => {
  const src = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(src('../../App.tsx'), /if \(screen === 'playing'\) letTitleGo\(\);\n\s*else if \(screen !== 'paused'\) void front\(\)\?\.wake\(\);\n\s*\}, \[screen\]\);/);
  const pause = src('../PauseMenu.tsx');
  assert.match(pause, /void fetchTitle\(\)\.then\(go\)/);
  for (const to of ['map', 'title']) assert.match(pause, new RegExp(`leaveFor\\('${to}'\\)`));
  assert.match(src('../BossCards.tsx'), /void fetchTitle\(\)/);
});

test('the page asks for neither idle ahead (its own picture comes first), and a sheet of the two is made from its file, off the main thread, not from a picture', () => {
  const page = fs.readFileSync(new URL('../../../index.html', import.meta.url), 'utf8'), life = fs.readFileSync(new URL('./pairLife.ts', import.meta.url), 'utf8');
  for (const n of IDLES) assert.ok(!page.includes(n), n);
  assert.match(life, /function loadSheet\([^)]*\)[^{]*\{[^}]*holdSheet\(url/s);
});
