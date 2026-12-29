// running time: the page runs by itself; a written hand touches it at the page's own milliseconds; the picture is filmed.
// the hand SEES the round (window.__toy) and answers it LATE s later, with real touches: node hand.mjs <dist> <out> <w> <h> <normal|easy> <most seconds> <safe|dare> [late s]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [,, dist, out, vw, vh, set, secs, how, lateS] = process.argv; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: [`--window-size=${vw},${vh}`] }), ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.addInitScript(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForSelector('canvas'); const t0 = Date.now(), n0 = await page.evaluate(() => window.__n);
let last = 0; cdp.on('Page.screencastFrame', (e) => { const t = Date.now() - t0; if (t - last >= 95) { last = t; fs.writeFileSync(`${out}/${String(t).padStart(6, '0')}.jpg`, Buffer.from(e.data, 'base64')); } cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, everyNthFrame: 2 });

const pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts.values()] }), LATE = +(lateS ?? 0.3) * 1000, now = () => Date.now() - t0;
const side = +vw > +vh, X0 = side ? 150 : 110, Y0 = side ? 300 : 650, JX = side ? 700 : 310, JY = side ? 260 : 610; let dir = 9;
const down = async () => { if (!pts.has(1)) { pts.set(1, { x: X0, y: Y0, id: 1 }); dir = 0; await send('touchStart'); } }, lift = async (id) => { const q = pts.get(id); pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [q] }); }, up = async () => { if (pts.has(1)) { dir = 9; await lift(1); } };
// (to go is a slide of the thumb; to stop is to lift it and put it down again at once)
const go = async (d) => { await down(); if (d === dir) return; if (d === 0) { await up(); await new Promise((r) => setTimeout(r, 90)); await down(); return; } pts.set(1, { x: X0 + d * 55, y: Y0, id: 1 }); dir = d; await send('touchMove'); };
let liftAt = 0; const hop = async (ms = 230) => { if (pts.has(2)) return; pts.set(2, { x: JX, y: JY, id: 2 }); await send('touchStart'); pts.set(2, { x: JX, y: JY - 80, id: 2 }); await send('touchMove'); liftAt = now() + ms; };
const see = () => page.evaluate(() => { const e = window.__toy.engine(), m = e.pieces.find((k) => k.kind === 'monarch').m, p = e.player; return { x: p.x, y: p.y, g: p.grounded, hp: p.hp, mode: m.mode, up: m.up, dares: m.dares(p), seen: m.seen, px: m.perch?.x ?? null, pages: m.pages, gives: m.gives, need: m.need }; });
const F = 1400, past = []; let back = false, shut = 0, open = 0, mode = '', lastHop = 0, line = '';
await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded); 
while (now() < +secs * 1000) {
  const s = await see(), t = now(); past.push({ t, s }); while (past.length > 2 && past[1].t <= t - LATE) past.shift(); const o = past[0].s; // (what he answers is what he saw LATE ago)
  const say = `${s.mode} feathers ${s.up}${s.dares ? ' TWO' : ''} hp ${s.hp} pages ${s.pages}`; if (say !== line) { line = say; console.log((t / 1000).toFixed(1), say, `x ${s.x.toFixed(0)} up ${(F - s.y).toFixed(0)}`); }
  if (pts.has(2) && t > liftAt) await lift(2);
  if (s.mode === 'won') { await up(); await new Promise((r) => setTimeout(r, 4500)); break; }
  if (o.mode === 'comes' && s.mode === 'comes' && (how === 'dare' && o.need - o.pages > 1 ? o.dares : o.up >= 3)) { if (!shut) { shut = t; console.log((t / 1000).toFixed(1), 'THUMB UP'); } await up(); }
  else if (shut && !open) { if (o.seen && s.mode !== 'comes') { open = t + 450; } else if (s.mode === 'waits' || s.mode === 'carries' || t - shut > 6000) { shut = 0; await down(); } }
  else if (open && t < open) { /* he looks at her a moment with his eyes shut */ }
  else if (open && (s.mode === 'hangs' || s.mode === 'settles' || s.mode === 'breath') && s.px !== null) { if (dir === 9) console.log((t / 1000).toFixed(1), 'THUMB DOWN, to', (s.px - s.x).toFixed(0)); const d = s.px - s.x; await go(Math.abs(d) < 30 ? 0 : Math.sign(d)); if (Math.abs(d) < 75 && s.g && t - lastHop > 500) { lastHop = t; await hop(); } }
  else { open = 0; shut = 0; const left = s.x < 1480, at = Math.abs(s.x - 1480), rise = F - s.y;
    if (s.pages >= 2 && s.y > F - 236 + 2 && s.mode !== 'reads' && s.mode !== 'carries') { if (s.g && rise < 20) { if (at > 420) back = true; else if (at < 290) back = false; } else if (s.g) back = false; const inside = back; await go((left !== inside) ? -1 : 1); if (!inside && s.g && at > [330, 500, 700, 890][Math.round(rise / 59)] && t - lastHop > 350) { lastHop = t; console.log((t / 1000).toFixed(1), 'HOP at', at.toFixed(0), 'up', rise.toFixed(0)); await hop(270); } }
    else await go(0); }
  await new Promise((r) => setTimeout(r, 12));
}
console.log(`fps ${((await page.evaluate(() => window.__n) - n0) / (now() / 1000)).toFixed(1)}, pictures ${fs.readdirSync(out).length}`); await b.close(); srv.close();
