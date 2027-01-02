import test from 'node:test';
import assert from 'node:assert/strict';
import fs, { existsSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// (the bundler's import.meta.glob, answered from the folder itself, as tools/inspect/waitedFor.ts does)
const g = globalThis as Record<string, unknown>;
g.__glob = (from: string, pattern: string) => {
  const cut = pattern.lastIndexOf('/'), dir = new URL(`${pattern.slice(0, cut)}/`, from), like = new RegExp(`^${pattern.slice(cut + 1).replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*')}$`), at = fileURLToPath(dir);
  return Object.fromEntries((existsSync(at) ? readdirSync(at) : []).filter((f) => like.test(f)).map((f) => [`${pattern.slice(0, cut)}/${f}`, new URL(f, dir).href]));
};
registerHooks({ load(url, context, next) { const q = next(url, context); if (!url.includes('/src/') || q.source === undefined || q.source === null) return q; const text = typeof q.source === 'string' ? q.source : Buffer.from(q.source as Uint8Array).toString('utf8'); return text.includes('import.meta.glob(') ? { ...q, source: text.replaceAll('import.meta.glob(', 'globalThis.__glob(import.meta.url, ') } : q; } });
const { pendingSheets, putOff, sheetReady } = await import('./atlasLoader.ts'), { rankOf } = await import('./fileRank.ts'), { everyLevelAsks, everyLevelAsksDot } = await import('./everyLevelAsks.ts'), { INTRO_PANELS } = await import('./story.ts'), { openStory } = await import('./storyOpening.ts');

/** a picture on a slow line: asked for, and on its way till the test says it is in */
const made: Slow[] = [];
class Slow {
  onload: (() => void) | null = null; onerror: (() => void) | null = null; complete = true; naturalWidth = 0; url = '';
  constructor() { made.push(this); }
  get src() { return this.url; }
  set src(v: string) { this.url = v; this.complete = !v; }
  comes() { this.complete = true; this.naturalWidth = 100; this.onload?.(); }
  addEventListener() {} removeEventListener() {}
}
const HIS = ['hero-standard.webp', 'plants-atlas.webp', 'flowers-atlas.webp'], DOT = 'dot-atlas.webp', ALL = [...HIS, DOT];
const LISTS = JSON.parse(fs.readFileSync(new URL('./stageFiles.json', import.meta.url), 'utf8')) as { files: string[] };
const onTheirWay = () => pendingSheets().map((u) => u.slice(u.lastIndexOf('/') + 1)).filter((n) => ALL.includes(n));
const ofHis = (n: string) => made.filter((i) => i.url.endsWith(`/${n}`));
/** what openFirst (nextFiles.ts) does before anything else: the scenery the lists know, still on its way, steps back */
const openFirstStops = () => putOff((u) => { const f = LISTS.files.find((q) => u.endsWith(`/${q}`)); return !!f && rankOf(f) >= 3; });

test('a story stops Pokey, the plants, the flowers and Dot on their way: each is asked for again at the tap, Pokey first, nothing stops them there, and the card waits for them', () => {
  (globalThis as unknown as { Image: unknown }).Image = Slow;
  everyLevelAsks(); everyLevelAsksDot(); // (the page asks for them as it opens)
  assert.deepEqual(onTheirWay(), ALL);
  const end = openStory(INTRO_PANELS.slice(0, 2), () => {});
  assert.deepEqual(onTheirWay(), [], 'the prologue has the line for itself');
  end();
  assert.deepEqual(onTheirWay(), [], 'nobody asks again by himself: a level on a slow line opened with the code-drawn Pokey');
  everyLevelAsks(); openFirstStops();
  assert.deepEqual(onTheirWay(), HIS, 'openFirst leaves them on their way');
  everyLevelAsksDot();
  assert.deepEqual(onTheirWay(), ALL);
  const n = made.length; for (const f of ALL) { assert.equal(ofHis(f).length, 1); ofHis(f)[0].comes(); }
  everyLevelAsks(); everyLevelAsksDot();
  assert.equal(made.length, n, 'what is in is not asked for again');
  assert.ok(ALL.every((f) => sheetReady(ofHis(f)[0].url)));
});

test('App asks at the tap: once the watch on the pictures has begun (the card waits), before the level\'s own files (his come first), and for Dot after openFirst, before the level is built', () => {
  const app = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8'), order = ['const unwatch = watchPictures();', '    everyLevelAsks();\n', 'first = openFirst(lvl.id', '.then(() => { everyLevelAsksDot(); waited(', 'first.then(() => (seq === launchSeq.current ? readyToStart('];
  for (const s of order) assert.equal(app.split(s).length, 2, s);
  assert.deepEqual([...order].sort((a, b) => app.indexOf(a) - app.indexOf(b)), order);
});
