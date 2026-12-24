/**
 * 8-5's MOTH PLAYED ON THE BUILT PAGE, by touch (ENG-W5F; the page's clock held, as crownsplay.mjs): python3 tools/testlink/build.py --toy w85, then
 *   node tools/testlink/mothplay.mjs <out dir> [--wide] [--react 300] [--seed 1] [--way bud|first|free] [--off] [--mash] [--limit 90] [--shots]
 * `--url http://127.0.0.1:5785/`: a dev server (`TOY=w85 npx vite -c tools/testlink/vite.testlink.config.ts --port 5785`), while no page can be built.
 * One thumb: it leans by dragging, flicks up to jump and to kick off, stays on the glass to hold the leaf, and lifts to flick again. It acts on what it saw `react` ms ago, and never aims truer than some px.
 * Prints every take, kick and miss. Exit 1: not over in time, or the page threw.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-w85'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), limit = Number(arg('limit', 90)) * 1000, [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(arg('url', '') || `http://127.0.0.1:${server.address().port}/index.html`, { timeout: 180000 });
for (let i = 0; i < 900 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); }
for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); }
const way = arg('way', 'bud'), NAME = { bud: 'The last gap, with buds', first: 'The first gap', free: 'The last gap, no buds: she comes back by herself' }[way];
if (way !== 'bud') { await page.evaluate(() => document.querySelector('.ft-chip').click()); await page.clock.runFor(200); if (!(await page.evaluate((w) => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent === w); b?.click(); return !!b; }, NAME))) throw new Error(`no button '${NAME}'`); for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); } }
const see = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, q = e.pieces.find((z) => z.kind === 'moth'), m = q.moths[0]; return { t: e.gameTime, x: p.x, y: p.y, vx: p.vx, g: !!p.grounded, on: !!q.on, hung: q.on ? m.t : 0, mx: m.x, my: m.y, mv: m.vx, mode: m.mode, buds: m.row.buds?.map((b, i) => ({ x: b.x, spent: m.spent[i] })) ?? null, wx: m.row.x, end: m.row.x1, log: q.log.map((l) => [l.what, +l.t.toFixed(1), Math.round(l.x), Math.round(l.y)]), done: !!document.querySelector('.ft-again') }; });
let r = Number(arg('seed', 1)) * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
const cdp = await ctx.newCDPSession(page), T = { x: W * 0.5, y: H * 0.74, home: W * 0.5, down: false };
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: T.x, y: T.y, id: 1 }] });
let played = 0, shot = 0; const seen = [];
const wait = async () => { await page.clock.runFor(STEP); played += STEP; const s = await see(); seen.push(s); if (has('shots') && !s.g && seen.length % 9 === 0 && shot < 60) await page.screenshot({ path: path.join(out, `${String(++shot).padStart(2, '0')}.png`) }); return s; };
const old = () => seen[Math.max(0, seen.length - 1 - Math.round(react / STEP))];
const lean = async (d) => { if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 36 * d; if (Math.abs(T.x - to) > 2) { T.x = to; } T.x += seen.length % 2 ? 0.5 : -0.5; await send('touchMove'); };
const lift = async () => { if (T.down) { T.down = false; await send('touchEnd'); await wait(); } };
/** a flick up, leaning that way, and the thumb stays where it ends */
const flick = async (d) => { await lift(); T.down = true; T.x = T.home; T.y = H * 0.76; await send('touchStart'); await wait(); if (d) { T.x += 30 * d; await send('touchMove'); await wait(); } for (let k = 0; k < 3; k++) { T.y -= 20; T.x += 2 * d; await send('touchMove'); await wait(); } };
let s = await see(), wish = 0.35 + rnd() * 0.5, err = (rnd() - 0.5) * 44, told = 0;
const edge = 620;
while (played < limit) {
  s = seen.at(-1) ?? s; const o = seen.length ? old() : s;
  for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
  if (s.g && s.x > s.end + 30) { await wait(); break; }
  if (s.g) { wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 44; if (o.mode !== 'wait' && s.x > edge - 70) { await lift(); await wait(); continue; } if (s.x > edge - 60 - rnd() * 14) { await flick(1); for (let k = 0; k < 8; k++) { await lean(1); await wait(); } } else { if (T.y < H * 0.72) await lift(); await lean(1); await wait(); } continue; }
  if (s.on) { const b = o.buds?.find((q) => !q.spent && q.x > o.mx - 60), ready = o.buds && !has('off') && !has('mash') ? s.hung > 0.12 && o.on && o.mx + o.mv * (react / 1000) * 0.6 > (b ? b.x - 30 : s.end - 80) + err * 0.8 : s.hung > Math.max(react / 1000, has('mash') ? 0 : wish); if (ready) { await flick(1); wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 44; } else { await lean(1); await wait(); } continue; }
  if (has('mash')) { await flick(1); continue; }
  const goes = o.mode === 'drop' || o.mode === 'bud' ? 110 : o.mode === 'thrown' ? o.mv * 0.25 : o.mv * (react / 1000 + 0.15), to = o.mx + goes + err - o.x - s.vx * 0.12;
  await lean((o.x > s.end - 150 || (way === 'first' && s.x > 850)) ? 1 : to > 14 ? 1 : to < -34 ? -1 : 0); await wait();
}
const L = s.log.map((l) => l[0]), over = s.g && s.x > s.end + 30;
console.log(`${has('mash') ? 'MASH' : `react ${react}`} ${has('wide') ? 'sideways' : 'upright'}: ${over ? 'OVER' : 'NOT over'} in ${(played / 1000).toFixed(1)} s, ${L.filter((q) => q === 'miss').length} misses${errors.length ? `, ERRORS ${errors[0]}` : ''}`);
await browser.close(); server.close(); process.exit(over && !errors.length ? 0 : 1);
