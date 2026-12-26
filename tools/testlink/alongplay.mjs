/**
 * 8-5's "BRING HER ALONG" PLAYED ON THE BUILT PAGE, by touch (ENG-W5F; as mothplay.mjs): python3 tools/testlink/build.py --toy w85, then
 *   node tools/testlink/alongplay.mjs <out dir> [--as knows|hops|leaves] [--take none|there|back] [--wide] [--paint (the page w85p)] [--react 300] [--stays] [--seed 1] [--limit 60] [--shots --every 9]
 * `--take`: the petal over the first gap: `there`: and lets himself down on the far side (then he has to go back for her); `back`: he glides back to her side. (The one over the last gap comes with a good push.)
 * `knows`: walks, and pushes her off only far out over the last gap. `hops`: a child who flicks at every edge and every step, goes back for her, and learns nothing. `leaves`: pushes her off once and goes on without her; after his first fall he goes back for her.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, process.argv.includes('--paint') ? 'dist-toy-w85p' : 'dist-toy-w85'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), limit = Number(arg('limit', 90)) * 1000, [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', TYPE[path.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: Number(arg('dpr', 1)) }), page = await ctx.newPage(), errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const T0 = Date.UTC(2026, 0, 1, 12), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
await page.clock.install({ time: T0 }); await page.clock.pauseAt(T0 + 1000);
await page.goto(arg('url', '') || `http://127.0.0.1:${server.address().port}/index.html`, { timeout: 180000 });
for (let i = 0; i < 900 && !(await page.evaluate(() => !!window.__toy?.engine?.()?.pieces?.length)); i++) { await page.clock.runFor(100); await sleep(50); }
for (let i = 0; i < 25; i++) { await page.clock.runFor(100); await sleep(20); }
await page.evaluate(() => document.querySelector('.ft-chip').click()); await page.clock.runFor(200);
if (!(await page.evaluate(() => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent.startsWith('New: bring')); b?.click(); return !!b; }))) throw new Error('no such button');
for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); }
const see = () => page.evaluate(() => {
  const e = window.__toy.engine(), p = e.player, q = e.pieces.find((z) => z.kind === 'along'), f = e.platforms.map((z) => [z.x, z.x + z.width, z.y, z.height]);
  return { x: p.x, y: p.y, vx: p.vx, g: !!p.grounded, has: q.has, t: q.m.t, mx: q.m.x, my: q.m.y, mode: q.m.mode, sits: q.sits, f, petals: (q.m.row.petals ?? []).map((z, k) => ({ ...z, got: q.got[k] > 0 })), log: q.log.map((l) => [l.what, +l.t.toFixed(1), Math.round(l.x), Math.round(l.y)]), done: !!document.querySelector('.ft-again') };
});
let r = Number(arg('seed', 1)) * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
let r2 = Number(arg('seed', 1)) * 104729 + 7; const dice = () => (r2 = (Math.imul(r2, 1664525) + 1013904223) >>> 0) / 4294967296; // (the finger's own dice)
const cdp = await ctx.newCDPSession(page), T = { x: W * 0.5, y: H * 0.74, home: W * 0.5, down: false }, as = arg('as', 'knows');
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: T.x, y: T.y, id: 1 }] });
let played = 0, shot = 0; const seen = [];
const wait = async () => { await page.clock.runFor(STEP); played += STEP; const s = await see(); seen.push(s); if (has('shots') && seen.length % Number(arg('every', 9)) === 0 && shot < 170) await page.screenshot({ path: path.join(out, `${String(++shot).padStart(3, '0')}.png`) }); return s; };
let wrong = 0;
const lean = async (d) => { /* (deaf after a quick flick, W8-PITCH-1's README: who sees himself go the wrong way lifts his thumb) */ const v = seen.at(-1)?.vx ?? 0; wrong = d && (v * d < -30 || Math.abs(v) < 5) ? wrong + STEP : 0; if (wrong > react + 400) { wrong = 0; await lift(); return; } if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 40 * d; const by = to - T.x; if (Math.abs(by) > 2) T.x += Math.sign(by) * Math.min(14, Math.abs(by)); T.x += seen.length % 2 ? 0.5 : -0.5; await send('touchMove'); };
const lift = async () => { if (T.down) { T.down = false; await send('touchEnd'); await wait(); } };
const flick = async (d) => { await lift(); T.down = true; T.x = T.home; T.y = H * 0.76; await send('touchStart'); await wait(); if (d) { T.x += 30 * d; await send('touchMove'); await wait(); } for (let k = 0; k < 3; k++) { T.y -= 20; T.x += 2 * d; await send('touchMove'); await wait(); }
  // (an ordinary flick: the finger is off again 0.1 to 0.25 s after it began, and his leaf stays shut; DIRECT-64. `--stays`: it stays down, and he glides)
  if (!has('stays')) { for (let ms = 90; ms < 100 + dice() * 150; ms += STEP) await wait(); await lift(); await wait(); await wait(); } };
const slide = async (d) => { if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const to = T.home + 64 * d, by = to - T.x; T.x += Math.sign(by) * Math.min(9, Math.abs(by)); await send('touchMove'); };
const take = arg('take', 'none'), wants = as === 'knows' && take !== 'none', glide = async (d) => { await slide(d); await wait(); };
let s = await see(), told = 0, home = false, back = false, still = 0, flicked = 0; const late = react / 1000, when = 1.35 + (rnd() - 0.5) * 0.3;
while (played < limit && !s.done) {
  s = seen.at(-1) ?? s; const o = seen[Math.max(0, seen.length - 1 - Math.round(react / STEP))] ?? s;
  for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
  const big = s.f.filter((q) => q[3] > 120).sort((a, b) => a[0] - b[0]), last = big.at(-1), on = big.find((q) => s.x > q[0] - 12 && s.x < q[1] + 12) ?? null, edge = on ? on[1] - s.x : 0, step = s.f.find((q) => q[3] <= 120), near = step ? step[0] - s.x : 1e9, over = s.has === 'hangs' && s.x > (big.at(-2)?.[1] ?? 0) - 20;
  still = s.g && Math.abs(s.vx) < 8 ? still + STEP : 0;
  // (the petal over the firefly's rounds: he sees himself swing up past it, and pushes off toward it; then back to her)
  const P = s.petals;
  if (s.has === 'tows') { const C = P[0]; if (wants && !C.got && o.has === 'tows' && s.y < C.y + 330 && o.y < C.y + 380 && Math.abs(s.x - C.x) < 130 && Math.abs(s.x - C.x) > 40 && s.vx * (C.x - s.x) < 0) { await flick(Math.sign(C.x - s.x)); for (let k = 0; k < 28; k++) await wait(); continue; } await wait(); continue; }
  const e0 = big[0][1];
  if (home && !s.g) { await glide(s.x > e0 - 90 ? -1 : 0); continue; }
  if (home && s.g) { home = false; await lift(); await wait(); continue; }
  if (over && o.has === 'hangs' && o.t > when - late * 0.5) { await flick(1); continue; }
  if (s.g && as === 'leaves' && s.has === 'walks' && s.x > big[0][1] - 200 && !flicked) { flicked = 1; await flick(1); as === 'leaves' && await lean(1); continue; }
  if (s.g && as === 'hops' && s.has === 'walks' && flicked < 3 && ((edge > 0 && edge < 60) || (near > 0 && near < 70))) { flicked++; await flick(1); continue; }
  // (she is not with him: he goes back to where she hovers, unless he is the one who leaves her; and by himself he hops)
  if (s.has === 'no' && s.g && !(as === 'leaves' && s.mx < s.x - 30 && !s.log.some((l) => l[0] === 'fell')) && !(on === last)) { if (o.mode !== 'wait') { await lift(); await wait(); continue; } const d = s.mx - s.x; if (Math.abs(d) > 20) { if (d > 0 && ((edge > 0 && edge < 34) || (near > 0 && near < 50))) await flick(1); else if (d < 0 && (still > 250 || (on && s.x - on[0] < 40))) { await flick(-1); back = true; continue; } else { await lean(Math.sign(d)); await wait(); } continue; } await lift(); await wait(); continue; }
  if (s.has === 'no' && s.g && ((edge > 0 && edge < 34) || (near > 0 && near < 50))) { await flick(1); continue; }
  if (s.has === 'no' && !s.g && s.mx < s.x - 40 && take === 'there' && s.x < big[1][0] + 60 && s.log.some((l) => l[0] === 'push' && l[2] > e0) && on !== last) { await lean(s.vx < -40 || s.x > e0 + 330 ? -1 : 1); await wait(); continue; }
  // (in the air on the way back to her: on that way, not the other)
  if (s.g) back = false;
  if (back && s.has === 'no') { await lean(-1); await wait(); continue; }
  if (still > 900) { still = 0; await lift(); await wait(); continue; }
  await lean(1); await wait();
}
s = await see();
for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
const n = (w) => s.log.filter((l) => l[0] === w).length;
console.log(`along, ${as}, react ${react} ${has('wide') ? 'sideways' : 'upright'}: ${s.done ? 'OVER' : 'NOT over'} in ${(played / 1000).toFixed(1)} s, pushed her off ${n('push')}, fell ${n('fell')}, petals ${s.petals.filter((z) => z.got).length} of ${s.petals.length}${errors.length ? `, ERRORS ${errors[0]}` : ''}`);
await browser.close(); server.close(); process.exit(s.done && !errors.length ? 0 : 1);
