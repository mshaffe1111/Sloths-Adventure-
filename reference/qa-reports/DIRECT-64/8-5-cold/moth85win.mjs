// running time: the page runs by itself; a written hand touches it at the page's own milliseconds; the picture is filmed.
// (moth85: a hand on 8-5 that sees everything 0.2 to 0.3 s late, dice per look; node moth85.mjs <dist> <out> <w> <h> <normal|easy> <most s> <seed> [petals])
// from: node live.mjs <dist> <out> <w> <h> <normal|easy> <seconds> "<ms> down id x y; <ms> move id x y; <ms> up id; ..." 
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/')('playwright');
const [,, dist, out, vw, vh, set, secs, seedS, plan] = process.argv; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[f.split('.').pop()] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: [`--window-size=${vw},${vh}`] }), ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200))); await page.route(/script\.google\.com/, (r) => r.abort());
if (set === 'easy') await page.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch {} });
await page.addInitScript(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForSelector('canvas'); const t0 = Date.now(), n0 = await page.evaluate(() => window.__n);
let last = 0; cdp.on('Page.screencastFrame', (e) => { const t = Date.now() - t0; if (t - last >= 95) { last = t; fs.writeFileSync(`${out}/${String(t).padStart(6, '0')}.jpg`, Buffer.from(e.data, 'base64')); } cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 55, everyNthFrame: 2 });

let z = +(seedS ?? 1) * 7919 + 1; const rnd = () => (z = (z * 48271) % 2147483647) / 2147483647, now = () => Date.now() - t0;
const pts = new Map(), send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
const side = +vw > +vh, X0 = side ? 150 : 110, Y0 = side ? 300 : 700, JX = side ? 700 : 310, JY = side ? 260 : 620; let dir = 9;
const lift = async (id) => { const q = pts.get(id); if (!q) return; pts.delete(id); await send('touchEnd', [q]); }, put = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchStart', [...pts.values()]); }, slide = async (id, x, y) => { pts.set(id, { x, y, id }); await send('touchMove', [...pts.values()]); };
const go = async (d) => { if (d === dir) return; if (d === 0) { await lift(1); dir = 0; return; } if (!pts.has(1)) await put(1, X0, Y0); await slide(1, X0 + d * 55, Y0); dir = d; };
let up2 = 0, lastFlick = -1e9; const flick = async (ms = 180) => { if (pts.has(2)) return; lastFlick = now(); await put(2, JX, JY); await slide(2, JX, JY - 75); up2 = now() + ms; };
const see = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, o = e.pieces.find((q) => Array.isArray(q.legs)) ?? (() => { const q = e.pieces.find((k) => k.kind === 'moth'); return { at: 0, her: () => q.moths[0], holdsHim: () => q.holdsHim(), carries: () => q.carries(), ending: () => q.ending() }; })(), i = o.at, m = o.her(), r = m.row, b = r.buds.findIndex((q, k) => !m.spent[k] && q.y > m.y && q.x > p.x - 60);
  const on = r.buds.findIndex((q, k) => !m.spent[k] && q.y > m.y && Math.abs(q.x - m.x) < (q.near ?? 42)); return { x: p.x, y: p.y, g: p.grounded, vy: p.vy, hp: p.hp, lives: e.lives, i, mode: m.mode, mx: m.x, my: m.y, b, on, left: r.buds.length - m.spent.filter(Boolean).length, old: o.holdsHim(), holds: m.mode === 'held' || o.carries(), ends: o.ending(), score: e.score }; });
const NO = +(process.env.NO ?? -1); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded); await page.touchscreen.tap(32, 32); await new Promise((r) => setTimeout(r, 300)); await page.getByText('The last gap, and the moon').tap(); await new Promise((r) => setTimeout(r, 1200));
const past = [], EDGE = [[900, 2100]]; let line = '', hops = 0, tries = 0, dead = false, late = 250, t9 = 0, w9 = 0;
await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded); const T0 = now(); let endAt = 0, prevX = 0;
while (now() - T0 < +secs * 1000) {
  const s = await see(), t = now(); past.push({ t, s }); while (past.length > 2 && past[1].t <= t - late) past.shift(); const o = past[0].s, sec = ((t - T0) / 1000).toFixed(1);
  if (pts.has(2) && t > up2) await lift(2);
  if (s.x < prevX - 150) { tries++; console.log(sec, `PUT BACK from ${prevX.toFixed(0)} to ${s.x.toFixed(0)} (try ${tries})`); await go(0); past.length = 0; hops = 0; t9 = t + 900; } prevX = s.x;
  const say = `leg ${s.i} ${s.mode}${s.holds ? ' HOLDS' : ''}${s.on >= 0 && s.mode === 'held' ? ' over bud ' + s.on : ''} L${s.left}`; if (say !== line) { line = say; console.log(sec, say, `x ${s.x.toFixed(0)} buds left ${s.left}`); }
  if (s.ends && !endAt) { endAt = t; console.log(sec, 'the moon has him'); } if (endAt) { await go(0); if (t - endAt > 9000) break; await new Promise((r) => setTimeout(r, 30)); continue; }
  if (t < t9) { await new Promise((r) => setTimeout(r, 15)); continue; }
  if (s.old) { if (!w9) { w9 = t; console.log(sec, 'the old thumb is not heard'); } if (t - w9 > 500) { console.log(sec, 'lifts it, and down again'); await go(0); await new Promise((r) => setTimeout(r, 120)); w9 = 0; await go(1); } await new Promise((r) => setTimeout(r, 15)); continue; } w9 = 0;
  const gap = EDGE.find(([a, b]) => o.x < b), act = async (what) => { if (what === 'PUSH over bud ' + NO) return; if (t - lastFlick < 330) return; late = 200 + rnd() * 100; console.log(sec, what, `late ${late.toFixed(0)}`); await flick(what.startsWith('PUSH') ? 230 : 180); };
  if (o.g) hops = 0;
  if (!gap) await go(1);
  else if (o.mode === 'shut' && o.g) { await go(0); await act('BURST'); }
  else if (o.mode === 'lifts' || o.mode === 'bursts') await go(0);
  else if (o.holds && !o.g) { // he hangs from her
    const [a, b] = gap; if (o.i === 1) { await go(1); if (o.x > 3500 && o.x > b - 300) await act('PUSH to the ledge'); }
    else if (o.left > 0) { await go(0); if (o.on >= 0) await act('PUSH over bud ' + o.on); } else { await go(1); if (o.x > b - 190) await act('PUSH to the ledge'); } }
  else if (!o.g && (o.mode === 'drop' || o.mode === 'bud' || o.mode === 'thrown') && o.left > 0 && o.i !== 1) await go(Math.abs(o.mx - o.x) < 26 ? 0 : Math.sign(o.mx - o.x));
  else { await go(1); const [a] = gap; if (o.i !== 1 || !o.holds) { if (o.g && a - o.x < 60 && a - o.x > -5) await act('hop'); else if (!o.g && o.x > a - 40 && hops === 0 && !o.holds && o.vy > -260 && o.mode === 'wait') { hops = 1; await act('second hop'); } } }
  await new Promise((r) => setTimeout(r, 12));
}
console.log(`tries lost ${tries}, fps ${((await page.evaluate(() => window.__n) - n0) / (now() / 1000)).toFixed(1)}`); await b.close(); srv.close();
