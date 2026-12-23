// back19.mjs <dist> <out>: the BUILT page, title -> 5-1 -> pause -> Start Screen -> Yes, both shapes: he is truly back on the title (its START ADVENTURE button is up and no stage), how long the way back took, a still as it opens and 3 s later, no error; then the same through World Map
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [dist, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json' };
const s = http.createServer((q, r) => { const p = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(p) || !fs.statSync(p).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise((k) => s.listen(0, '127.0.0.1', k)); const b = await chromium.launch(); let bad = 0;
for (const [n, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) for (const [tile, yes, there] of [['start screen', '^\\W*yes', 'start adventure'], ['world map', '^\\W*yes', '^worlds']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(), e = [];
  p.on('pageerror', (x) => e.push('page ' + x.message)); p.on('console', (m) => m.type() === 'error' && e.push('console ' + m.text())); p.on('response', (x) => x.status() >= 400 && e.push(x.status() + ' ' + x.url()));
  await p.addInitScript(() => { try { localStorage.setItem('sloth_story_w5', '1'); } catch {} });
  await p.goto(`http://127.0.0.1:${s.address().port}/index.html?autostart=1&level=5-1`); await p.waitForTimeout(9000);
  const find = (re) => p.evaluate((src) => { const r = new RegExp(src, 'i'); return [...document.querySelectorAll('button,[role=button]')].filter((q) => q.getBoundingClientRect().height > 0).some((q) => r.test(((q.getAttribute('aria-label') || '') + ' ' + q.textContent).trim())); }, re);
  const tap = (re) => p.evaluate((src) => { const r = new RegExp(src, 'i'), el = [...document.querySelectorAll('button,[role=button]')].filter((q) => q.getBoundingClientRect().height > 0).find((q) => r.test(((q.getAttribute('aria-label') || '') + ' ' + q.textContent).trim())); if (el) el.click(); return !!el; }, re);
  const steps = []; for (const re of ['pause|menu', tile, yes]) { steps.push(`${re}:${await tap(re)}`); if (re !== yes) await p.waitForTimeout(900); }
  const t0 = Date.now(); let ms = -1; while (Date.now() - t0 < 15000) { if (!(await find('^\\W*yes')) && (await find(there))) { ms = Date.now() - t0; break; } await p.waitForTimeout(50); }
  const N = tile.replace(' ', '-'); await p.screenshot({ path: `${out}/${N}-${n}-opens.png` }); await p.waitForTimeout(3000); await p.screenshot({ path: `${out}/${N}-${n}-3s.png` });
  if (ms < 0) e.push('NEVER ARRIVED'); console.log(tile, n, steps.join(' '), '| there after', ms, 'ms | problems', e.length, e.slice(0, 4)); bad += e.length; await c.close(); }
await b.close(); s.close(); process.exit(bad ? 1 : 0);
