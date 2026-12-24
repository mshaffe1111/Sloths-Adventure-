// page49.mjs <dist> <out>: 4-9 on the BUILT test page, both shapes: boots, no failed request, no page or console error, a still at 2x
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [dist, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.json': 'application/json' };
const s = http.createServer((q, r) => { const p = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(p) || !fs.statSync(p).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise((k) => s.listen(0, '127.0.0.1', k)); const b = await chromium.launch(); let bad = 0;
for (const [n, w, h] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await c.newPage(); const e = [];
  p.on('pageerror', (x) => e.push('page ' + x.message)); p.on('console', (m) => m.type() === 'error' && e.push('console ' + m.text())); p.on('response', (x) => x.status() >= 400 && e.push(x.status() + ' ' + x.url()));
  await p.goto(`http://127.0.0.1:${s.address().port}/index.html?autostart=1&level=4-9`); await p.waitForTimeout(9000); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(2500); await p.keyboard.up('ArrowRight');
  await p.screenshot({ path: `${out}/${n}.png` }); console.log(n, 'problems', e.length, e.slice(0, 4)); bad += e.length; await c.close(); }
await b.close(); s.close(); process.exit(bad ? 1 : 0);
