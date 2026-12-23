/**
 * THE GOLEM'S MINUTE BY A FINGER (7-10's first toy): node tools/testlink/golemshoot.mjs <out dir> [every ms]
 * On the built page (build.py --toy golem), both ways up, real touch events: he walks, hops, punches, climbs, stands where he was. A sheet of stills, and what the page wrote down.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-golem'), out = process.argv[2], every = Number(process.argv[3] ?? 500);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log(`${name}: ${e.message.slice(0, 200)}`); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  await page.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(page), f = { x: width * 0.5, y: height * 0.75 };
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: f.x, y: f.y, id: 1 }] });
  const down = () => { f.x = width * 0.5; f.y = height * 0.75; return send('touchStart'); }, move = async (dx, dy, n = 4) => { for (let i = 0; i < n; i++) { f.x += dx / n; f.y += dy / n; await send('touchMove'); await page.waitForTimeout(12); } }, up = () => send('touchEnd'), wait = (ms) => page.waitForTimeout(ms);
  const tap = async () => { await down(); await wait(50); await up(); }, hop = async (dx = 0) => { await down(); await move(dx, -80); await up(); }, walk = async (dx, ms) => { await down(); await move(dx, 0); await wait(ms); await up(); };
  const t0 = Date.now(), stills = []; let on = true;
  const film = (async () => { for (let k = 0; on; k++) { await wait(Math.max(0, k * every - (Date.now() - t0))); if (on) stills.push({ t: Date.now() - t0, b: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }); } })();
  // (he looks about; hops; goes off; watches; hops twice; punches one way and the other; stands where he was; up the vine)
  await wait(700); await hop(); await wait(900); await walk(-60, 450); await wait(1900); await hop(); await wait(700); await hop(40); await wait(500); await walk(60, 500); await wait(2300);
  await tap(); await wait(500); await walk(-60, 250); await tap(); await wait(300); await walk(60, 400); await wait(2400); await hop(); await wait(3000);
  await walk(70, 1300); await down(); await move(0, -60); await wait(1700); await up(); await wait(1500); await walk(-70, 500); await wait(2500);
  on = false; await film;
  const told = await page.evaluate(() => { const q = window.__toy.engine().pieces.find((k) => k.kind === 'copyHand'); return { count: q.it.count, told: q.told.map((w) => `${w.t.toFixed(1)} ${w.what}`).join(', ') }; });
  console.log(`${name}: ${JSON.stringify(told.count)}\n  ${told.told}`);
  const w = name === 'upright' ? 195 : 422, h = name === 'upright' ? 422 : 195, cols = name === 'upright' ? 9 : 4, sheet = await browser.newPage({ viewport: { width: cols * (w + 6), height: Math.ceil(stills.length / cols) * (h + 24) } });
  await sheet.setContent(`<body style="margin:0;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:6px 6px">${stills.map((s) => `<div style="width:${w}px"><img width=${w} height=${h} src="data:image/jpeg;base64,${s.b}"><br>${(s.t / 1000).toFixed(1)} s</div>`).join('')}</body>`);
  await sheet.waitForTimeout(200);
  await sheet.screenshot({ path: path.join(out, `golem-${name}.jpg`), type: 'jpeg', quality: 85 });
}));
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
