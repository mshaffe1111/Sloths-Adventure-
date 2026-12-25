// running time: the page runs by itself; a written hand touches it at the page's own milliseconds; the picture is filmed.
// node live.mjs <dist> <out> <w> <h> <normal|easy> <seconds> "<ms> down id x y; <ms> move id x y; <ms> up id; ..." 
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [,, dist, out, vw, vh, set, secs, script] = process.argv; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: [`--window-size=${vw},${vh}`] }), ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.addInitScript(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForSelector('canvas'); const t0 = Date.now(), n0 = await page.evaluate(() => window.__n);
let last = 0; cdp.on('Page.screencastFrame', (e) => { const t = Date.now() - t0; if (t - last >= 95) { last = t; fs.writeFileSync(`${out}/${String(t).padStart(6, '0')}.jpg`, Buffer.from(e.data, 'base64')); } cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, everyNthFrame: 2 });
const pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] }); let late = 0;
const acts = (script ?? '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => { const [ms, c, ...a] = s.split(/\s+/); return { ms: +ms, c, a: a.map(Number) }; }).sort((p, q) => p.ms - q.ms);
for (const { ms, c, a } of acts) { const w = ms - (Date.now() - t0); if (w > 0) await new Promise((r) => setTimeout(r, w)); else late = Math.max(late, -w);
  if (c === 'down') { pts.set(a[0], { x: a[1], y: a[2], id: a[0] }); await send('touchStart'); } else if (c === 'move') { pts.set(a[0], { x: a[1], y: a[2], id: a[0] }); await send('touchMove'); } else { const q = pts.get(a[0]); pts.delete(a[0]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); } }
const w = +secs * 1000 - (Date.now() - t0); if (w > 0) await new Promise((r) => setTimeout(r, w));
const n = await page.evaluate(() => window.__n); console.log(`fps ${((n - n0) / ((Date.now() - t0) / 1000)).toFixed(1)} latest touch ${late} ms, pictures ${fs.readdirSync(out).length}`); await b.close(); srv.close();
