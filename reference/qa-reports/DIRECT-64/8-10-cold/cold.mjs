// a held clock: the game runs only while I let it. GET /run?ms=600&every=200 (shots), /down?id=1&x=&y=, /move, /up, /tap?x=&y=, /shot
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [,, dist, out, port, vw, vh, easy] = process.argv; fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', ogg: 'audio/ogg', m4a: 'audio/mp4' };
http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(+port + 1);
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 300))); await page.route(/script\.google\.com/, (r) => r.abort());
if (easy === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.clock.install({ time: 1e12 }); await page.clock.pauseAt(1e12 + 10); await page.goto(`http://127.0.0.1:${+port + 1}/`); await new Promise((r) => setTimeout(r, 1500));
let held = true, t = 0, n = 0; const pts = new Map();
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] });
// (a lifted finger is NAMED in the touchEnd: left out of a move, the page never hears it go)
const lift = async (id) => { const q = pts.get(id); if (!q) return; pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); };
const shot = async () => { const f = `${out}/${String(++n).padStart(4, '0')}.png`; await page.screenshot({ path: f }); return `${f} t=${(t / 1000).toFixed(1)}`; };
const run = async (ms) => { if (!held) { await page.waitForTimeout(ms); } else { for (let k = 0; k < ms; k += 100) await page.clock.runFor(Math.min(100, ms - k)); await new Promise((r) => setTimeout(r, 25)); } t += ms; };
http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x'), g = (k, d = 0) => Number(u.searchParams.get(k) ?? d), lines = [];
  try { switch (u.pathname) {
    case '/hold': await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 50)); held = true; t = 0; break;
    case '/free': await page.clock.resume(); held = false; break;
    case '/run': { const ms = g('ms', 500), ev = g('every', 0); if (!ev) await run(ms); else for (let k = 0; k < ms; k += ev) { await run(Math.min(ev, ms - k)); lines.push(await shot()); } break; }
    case '/down': pts.set(g('id', 1), { x: g('x'), y: g('y'), id: g('id', 1) }); await send('touchStart'); break;
    case '/move': pts.set(g('id', 1), { x: g('x'), y: g('y'), id: g('id', 1) }); await send('touchMove'); break;
    case '/up': await lift(g('id', 1)); break;
    case '/tap': pts.set(9, { x: g('x'), y: g('y'), id: 9 }); await send('touchStart'); await run(g('ms', 80)); await lift(9); break;
    case '/shot': lines.push(await shot()); break; } } catch (e) { lines.push(`ERR ${e.message.slice(0, 200)}`); }
  r.end(lines.join('\n') + `\nok t=${(t / 1000).toFixed(1)}\n`); }).listen(+port);
console.log('ready');
