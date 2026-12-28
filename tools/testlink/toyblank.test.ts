/** toyblank.mjs on a page of its own, IN A BROWSER: so it stands apart from build.test.ts and runs in gates.yml's job that has one (12-27, run 52177662744: the rolled job has none, and it ended there with "Cannot find module 'playwright'"). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// 12-25 (ENG-W6BASKET): 8-9's three little ones went out invisible. The toy build swaps every picture not on the toy's list for a clear pixel, and nothing said so (DIRECT-58 found it on the page)
test('a toy page that asks for a swapped picture fails with its name, and one that is gray on purpose does not', async () => {
  const { askedFor, unlisted } = (await import(new URL('./toyblank.mjs', import.meta.url).href)) as { askedFor(d: string): Promise<{ asked: Array<{ f: string; drawn: boolean }>; faults: string[]; walked: number }>; unlisted(a: Array<{ f: string }>, l: unknown, t: string): Array<{ f: string }> };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'toyblank-')), px = (f: string) => `data:image/png;f=${encodeURIComponent(f)};base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==`;
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><canvas id=c width=50 height=50></canvas><img src="${px('ui/leaf.webp')}"><script>const c = document.getElementById('c').getContext('2d'), a = new Image(), b = new Image(); a.src = '${px('w8/cubs.webp')}'; b.src = '${px('kits/w7.webp')}';
    const p = { x: 0, y: 0 }; let late = null; setInterval(() => { c.drawImage(a, 0, 0); if (p.x > 700 && !late) { late = document.createElement('img'); late.setAttribute('src', '${px('w8/door.webp')}'); } }, 30); window.__toy = { engine: () => ({ player: p, currentStage: { width: 1000, platforms: [{ x: 0, y: 9, width: 1000 }] } }) };</script>`);
  const got = await askedFor(dir); assert.deepEqual(got.asked, [{ f: 'kits/w7.webp', drawn: false }, { f: 'ui/leaf.webp', drawn: false }, { f: 'w8/cubs.webp', drawn: true }, { f: 'w8/door.webp', drawn: false }]); assert.deepEqual(got.faults, []); assert.ok(got.walked >= 6, 'walked through it, both ways up');
  assert.deepEqual(unlisted(got.asked, { every: {}, toys: { t: { 'gray there': ['kits/w7.webp', 'ui/leaf.webp', 'w8/door.webp'] }, other: { x: ['w8/cubs.webp'] } } }, 't').map((q) => q.f), ['w8/cubs.webp']);
});
