/** The menus' painted worlds take no line from a level that opens (DIRECT-63, 12-25; the lead: "the backdrop of the place he just left, asked for 3.6 to 5 s after he taps Play") */
import '../../game/headlessDom.ts';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { holdLine, lineAhead, lineTaken } from '../../audio/line.ts';

// (the bundler's list of strips: World 1's three)
registerHooks({ load: (url, ctx, next) => {
  const r = next(url, ctx), code = typeof r.source === 'string' ? r.source : r.source ? Buffer.from(r.source as Uint8Array).toString() : '';
  return /TitleScene\.tsx$/.test(url) ? { ...r, source: code.replace(/import\.meta\.glob\((['"])\.\.\/\.\.\/assets\/backdrops\/w\*-\*\.webp\1/, "((..._a) => Object.fromEntries(['far', 'mid', 'near'].map((p) => [`../../assets/backdrops/w1-${p}.webp`, `strip-${p}`])))('x'") } : r;
} });
const made: Array<{ url: string; cut: boolean; come: () => void }> = [];
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 0; naturalHeight = 0; complete = false; decoding = ''; row: (typeof made)[number] | null = null;
  set src(v: string) {
    if (!v) { if (this.row) this.row.cut = true; setTimeout(() => this.onerror?.(), 1); return; }
    this.row = { url: v, cut: false, come: () => { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 50; this.onload?.(); } };
    made.push(this.row);
  }
  get src() { return this.row?.url ?? ''; }
  decode() { return Promise.resolve(); }
}
const g = globalThis as Record<string, unknown>;
g.Image = FakeImage;
g.createImageBitmap = async () => ({ width: 10, height: 10, close() {} });
const { worldOf } = await import('./TitleScene.tsx');
const strips = () => made.filter((m) => m.url.startsWith('strip-')), sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

test('strips still on their way as a level opens stop, are asked for anew by the next menu, and once in are not asked for again', async () => {
  worldOf(1); assert.equal(strips().length, 3); strips()[0].come();
  holdLine()(); assert.deepEqual(strips().map((s) => s.cut), [false, true, true], 'the one that is in stays in the browser');
  await sleep(10); worldOf(1); assert.equal(strips().length, 6, 'back in a menu: its world from the start');
  for (const s of strips().slice(3)) s.come();
  await sleep(10); holdLine()(); assert.ok(strips().slice(3).every((s) => !s.cut)); worldOf(1); assert.equal(strips().length, 6);
});
test('and it asks for nothing new while a level has the line, before his tap or after it: it stands on under the card', () => {
  const of = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8'), pair = of('./pairLife.ts'), scene = of('./TitleScene.tsx');
  assert.equal(pair.match(/lineTaken\(\)/g)?.length, 2, 'the pair\'s moments; their own picture'); assert.match(pair, /afterPrologue\(\)\.then\(\(\) => lineIdle\(20000\)\.then\(\(\) => \{ may = true; \}\)/, 'and their idles after a new player\'s prologue, and everything a level or the story asks for');
  assert.match(of('../../main.tsx'), /const keep = \(\) => void afterPrologue\(\)\.then\(\(\) => navigator\.serviceWorker\?\.register\(/, 'the offline store too: it brings the whole game');
  assert.ok(!/lineAhead/.test(pair + scene)); assert.ok(!/worldOf\((?!world\)|n: number\))/.test(scene), 'a menu asks for its own world and no other');
  assert.equal(lineTaken(), false); const go = holdLine(); assert.equal(lineTaken(), true, 'he has tapped'); go(); assert.equal(lineTaken(), false); lineAhead(true); assert.equal(lineTaken(), true, 'fetched ahead'); lineAhead(false);
});
