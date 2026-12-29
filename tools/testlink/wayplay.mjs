/**
 * 8-5's WAY IN PLAYED ON THE BUILT PAGE, by touch (ENG-W5F; as lightplay.mjs): python3 tools/testlink/build.py --toy w85, then
 *   node tools/testlink/wayplay.mjs <out dir> [--as sees|holds|hops] [--straight] [--wide] [--paint (the page w85p)] [--react 300] [--seed 1] [--limit 60] [--shots --every 9 [--dpr 2]]
 * `sees`: up the boughs, on to her, and a push 0.2 to 1.2 s after he has seen that he hangs; `--straight`: the push goes straight up, no thumb to the side. `holds`: never pushes. `hops`: does not take the hint and only hops at the bank, till he hangs.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, process.argv.includes('--paint') ? 'dist-toy-w85p' : 'dist-toy-w85'), argv = process.argv.slice(2), has = (k) => argv.includes(`--${k}`), arg = (k, d) => (has(k) ? argv[argv.indexOf(`--${k}`) + 1] : d);
const out = argv[0], react = Number(arg('react', 300)), limit = Number(arg('limit', 60)) * 1000, [W, H] = has('wide') ? [844, 390] : [390, 844], STEP = 17;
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
await page.evaluate((w) => { window.__way = w; document.querySelector('.ft-chip').click(); }, 'New: the way in'); await page.clock.runFor(200);
if (!(await page.evaluate(() => { const b = [...document.querySelectorAll('.ft-pick button')].find((q) => q.textContent.startsWith(window.__way)); b?.click(); return !!b; }))) throw new Error('no such button');
for (let i = 0; i < 30; i++) { await page.clock.runFor(100); await sleep(20); }
const see = () => page.evaluate(() => {
  const e = window.__toy.engine(), p = e.player, q = e.pieces.find((z) => z.kind === 'mothMeet');
  return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, g: !!p.grounded, has: q.carries(), waits: !!q.holdsHim?.(), sx: q.row.x, wall: q.row.x1, roof: q.row.meets.roof, tall: (72 * innerWidth) / e.camera.viewportWidth, seesHer: q.m.x > e.camera.x + 10 && q.m.x < e.camera.x + e.camera.viewportWidth - 10, line: !!document.querySelector('.ft-line'), f: e.platforms.map((z) => [z.x, z.x + z.width, z.y]), log: q.log.map((l) => [l.what, Math.round(l.x), Math.round(l.y)]), done: !!document.querySelector('.ft-again') };
});
let r = Number(arg('seed', 1)) * 7919; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) rnd();
const cdp = await ctx.newCDPSession(page), T = { x: W * 0.5, y: H * 0.74, home: W * 0.5, down: false }, as = arg('as', 'sees');
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: T.x, y: T.y, id: 1 }] });
let played = 0, shot = 0; const seen = [];
const wait = async () => { await page.clock.runFor(STEP); played += STEP; const s = await see(); seen.push(s); if (has('shots') && seen.length % Number(arg('every', 9)) === 0 && shot < 170) await page.screenshot({ path: path.join(out, `${String(++shot).padStart(3, '0')}.png`) }); return s; };
const lift = async () => { if (T.down) { T.down = false; await send('touchEnd'); await wait(); } };
let wrong = 0;
const lean = async (d) => { const v = seen.at(-1)?.vx ?? 0; wrong = d && Math.abs(v) < 5 ? wrong + STEP : 0; if (wrong > react + 400) { wrong = 0; await lift(); return; } if (!T.down) { T.down = true; T.x = T.home; T.y = H * 0.74; await send('touchStart'); await wait(); } const by = T.home + 40 * d - T.x; if (Math.abs(by) > 2) T.x += Math.sign(by) * Math.min(14, Math.abs(by)); T.x += seen.length % 2 ? 0.5 : -0.5; await send('touchMove'); };
const flick = async (d) => { await lift(); T.down = true; T.x = T.home; T.y = H * 0.76; await send('touchStart'); await wait(); if (d) { T.x += 30 * d; await send('touchMove'); await wait(); } for (let k = 0; k < 3; k++) { T.y -= 20; T.x += 2 * d; await send('touchMove'); await wait(); } for (let ms = 90; ms < 100 + rnd() * 150; ms += STEP) await wait(); await lift(); await wait(); };
let s = await see(), told = 0, since = -1, when = 0, second = -1, tries = 0;
while (played < limit && !s.done) {
  s = seen.at(-1) ?? s; const o = seen[Math.max(0, seen.length - 1 - Math.round(react / STEP))] ?? s;
  for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
  if (s.has) { if (!o.has) { since = -1; await lift(); await wait(); continue; } if (since < 0) { since = played; when = 200 + rnd() * 1000; } if (as !== 'holds' && played - since > when) { since = -1; tries++; await flick(has('straight') ? 0 : 1); } else await wait(); continue; }
  since = -1;
  if (s.g && s.waits) { await lift(); await wait(); continue; }
  if (s.g) {
    second = -1;
    // (the next floor over him: a hop from under its near end; the roof from anywhere under it; the bank, for who only hops)
    const up = s.y > s.roof + 20 ? s.f.filter((q) => q[2] < s.y - 20 && q[1] > s.x + 20).sort((a, b) => b[2] - a[2])[0] : as === 'hops' && s.x > s.wall - 40 ? [s.wall, 9e9, s.y - 236] : null;
    if (up && s.x > up[0] - (as === 'hops' ? 90 : 50) + rnd() * 30) { if (s.y - up[2] > 96) second = played + 330; await flick(1); continue; }
  } else if (second > 0 && played > second) { second = -1; await flick(1); continue; }
  await lean(1); await wait();
}
s = await see();
for (; told < s.log.length; told++) console.log(`${(played / 1000).toFixed(1).padStart(5)} s  ${s.log[told].join(' ')}`);
const on = seen.filter((z) => z.y <= z.roof + 4);
console.log(`way in, ${as}, react ${react} ${has('wide') ? 'sideways' : 'upright'}: ${s.done ? 'OVER' : 'NOT over'} in ${(played / 1000).toFixed(1)} s, taken ${s.log.filter((l) => l[0] === 'take').length}, pushed ${s.log.filter((l) => l[0] === 'push').length}, he is at least ${Math.round(Math.min(...seen.map((z) => z.tall)))} px tall, on the roof ${Math.round(Math.min(...on.map((z) => z.tall)))}${errors.length ? `, ERRORS ${errors[0]}` : ''}`);
await browser.close(); server.close(); process.exit(s.done && !errors.length ? 0 : 1);
