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

// 12-28 (ENG-W9FIRE; the lead): 9-3 and 9-4 went out without the shells in their rock. Each was painted into a square of rock first and the square onto the screen, and blanks.mjs let that pass
test('blanks.mjs: a missing picture painted into a square that goes onto the screen is red with its name; one shown only late in a play is found by the toy\'s tour; gray on purpose, or in a square nobody sees, is not', async () => {
  const { spawnSync } = await import('node:child_process'), here = path.dirname(new URL(import.meta.url).pathname), px = (f: string) => `data:image/png;f=${encodeURIComponent(f)};base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==#${f}`;
  const run = (toy: string, body: string) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blanks-')); fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><canvas id=c width=50 height=50></canvas><button aria-label="Switch"></button><script>const c = document.getElementById('c').getContext('2d'), im = (u) => { const i = new Image(); i.src = u; return i; }, sq = () => { const q = document.createElement('canvas'); q.width = q.height = 9; return q; }; ${body}</script>`); const r = spawnSync('node', [path.join(here, 'blanks.mjs'), dir, toy], { encoding: 'utf8' }); return { code: r.status, said: r.stdout }; };
  const engine = 'let e = { pieces: [1] }; window.__toy = { engine: () => e };', shell = `const s = im('${px('w9/shell.webp')}'), a = sq(), b = sq(); setInterval(() => { a.getContext('2d').drawImage(s, 0, 0); b.getContext('2d').drawImage(a, 0, 0); SHOWN }, 50);`;
  const seen = run('nobody', engine + shell.replace('SHOWN', 'c.drawImage(b, 0, 0);')); assert.equal(seen.code, 1, seen.said); assert.match(seen.said, /FAIL[\s\S]*w9\/shell\.webp/); assert.match(seen.said, /NOT PLAYED TO ITS END/);
  const never = run('nobody', engine + shell.replace('SHOWN', '')); assert.equal(never.code, 0, never.said); assert.match(never.said, /never seen on the screen, 1: w9\/shell\.webp/);
  const gray = run('w89', `${engine} const g = im('${px('kits/w7.webp')}'); setInterval(() => c.drawImage(g, 0, 0), 50);`); assert.equal(gray.code, 0, gray.said); assert.match(gray.said, /gray on purpose \(1\)/);
  // (late: only as he stands at the door, 100 steps on, which seven seconds of a page never show; the toy's own tour takes him there)
  const late = run('w94', `let n = 0; const s = im('${px('w9/door.webp')}'); const e = { pieces: [{ kind: 'lampRoad', row: { stands: [], meets: [] }, runs: [], fires: { list: [], log: [] } }], player: { x: 0, hp: 5, grounded: true }, exitOn: false, platforms: [], gameTime: 0, camera: {}, input: new Proxy({}, { get: () => () => {} }), render() {}, update() { n++; if (n > 1000) { e.exitOn = true; c.drawImage(s, 0, 0); } } }; window.__toy = { engine: () => e };`); assert.equal(late.code, 1, late.said); assert.match(late.said, /tour, 390x844[\s\S]*FAIL[\s\S]*w9\/door\.webp[\s\S]*/); assert.match(late.said, /played to its end, both ways up/);
});
