// running time: the page runs by itself; a written hand touches it at the page's own milliseconds; the picture is filmed.
// node live.mjs <dist> <out> <w> <h> <normal|easy> <seconds> "<ms> down id x y; <ms> move id x y; <ms> up id; ..." 
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [,, dist, out, vw, vh, set, which, flickAt, holdS] = process.argv; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: [`--window-size=${vw},${vh}`] }), ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.addInitScript(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForSelector('canvas'); const t0 = Date.now(), n0 = await page.evaluate(() => window.__n);
let last = 0; cdp.on('Page.screencastFrame', (e) => { const t = Date.now() - t0; if (t - last >= 95) { last = t; fs.writeFileSync(`${out}/${String(t).padStart(6, '0')}.jpg`, Buffer.from(e.data, 'base64')); } cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, everyNthFrame: 2 });

const pts = new Map(), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints }), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const side = +vw > +vh, X0 = side ? 150 : 110, Y0 = side ? 300 : 700, JX = side ? 700 : 310, JY = side ? 260 : 620;
const put = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchStart', [...pts.values()]); }, slide = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchMove', [...pts.values()]); }, lift = async (id) => { const q = pts.get(id); pts.delete(id); await send('touchEnd', [q]); };
const flick = async () => { await put(2, JX, JY); await slide(2, JX, JY - 75); await wait(180); await lift(2); };
const see = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, o = e.pieces.find((q) => Array.isArray(q.legs)) ?? e.pieces.find((q) => q.kind === 'moth'), m = o.her ? o.her() : o.moths[0]; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded, mode: m.mode, hp: p.hp, lives: e.lives, W: e.level?.width ?? e.stage?.width ?? null }; });
const ready = () => page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded); await ready();
if (which !== 'whole') { await page.touchscreen.tap(32, 32); await wait(300); await page.getByText(which).tap(); await wait(1200); await ready(); }
await put(1, X0, Y0); await slide(1, X0 + 55, Y0); let old = null, held = 0, t1 = 0, said = 0;
for (;;) { const s = await see(), t = now(); if (!held) { if (s.x > 845 && s.g && s.x < 905) await flick(); if (old && old.x === s.x && s.g && t - (t1 || (t1 = t)) > 700) { await lift(1); await wait(120); await put(1, X0, Y0); await slide(1, X0 + 55, Y0); t1 = 0; } if (!(old && old.x === s.x)) t1 = 0;
    if (s.mode === 'held') { held = t; if (holdS !== 'right') await lift(1); console.log('hangs from her at', s.x, s.y); } }
  else { if (t - said > 2000) { said = t; console.log(((t - held) / 1000).toFixed(0) + ' s', JSON.stringify(s)); } if (t - held > +flickAt * 1000) { console.log('FLICK'); await flick(); for (let k = 0; k < 8; k++) { await wait(500); console.log('  after', ((k + 1) / 2).toFixed(1), JSON.stringify(await see())); } break; } if (s.g && s.mode !== 'held') { console.log('out of it by itself', ((t - held) / 1000).toFixed(1), JSON.stringify(s)); break; } }
  old = s; await wait(30); if (now() > 100000) break; }
await b.close(); srv.close(); function now() { return Date.now() - t0; }
