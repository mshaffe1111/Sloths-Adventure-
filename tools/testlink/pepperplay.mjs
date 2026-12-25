/**
 * PEPPER AIR'S PAGE, PLAYED ON THE BUILT PAGE by one thumb of real touch events in real time (ENG-W6LEAF; direct/stickHarness.ts), both ways up:
 *   node tools/testlink/pepperplay.mjs <out dir> [--only upright] [--who late,child,steady,holds] [--shots 1] [--page w91p, the painted one]
 * late: knows the way, sees everything 0.3 s late. child: holds on, lifts its flicks, pulls now and then where it gets no further. holds: once on it, it only holds on to the right, and never pulls. steady: never stops: right all the way, up and down again and again.
 * Red if one of them does not get out, or the page throws.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, dist = path.join(here, `dist-toy-${arg('page', 'w91')}`);
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
const BEDS = [[3800, 3940], [4500, 4640], [5230, 5500]], WALL = 5500, FLOOR = 1700, TOP = 1350, HIGH = [5930, 6180, 6790, 7060, 7395, 7770], BASIN = 8290;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !arg('only', '') || q[0] === arg('only', ''))) for (const who of arg('who', 'late,child,steady,holds').split(',')) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
  const cdp = await ctx.newCDPSession(page), wait = (ms) => page.waitForTimeout(ms); let at = null, dir = 0;
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x: at[0], y: at[1] }] });
  const X0 = width * (name === 'upright' ? 0.6 : 0.8), Y0 = height * 0.8;
  const up = async () => { if (at) { at = null; dir = 0; await send('touchEnd'); } }, down = async () => { if (!at) { at = [X0, Y0]; dir = 0; await send('touchStart'); } };
  const go = async (dx, dy, ms) => { if (!at) return; const n = Math.max(2, Math.round(ms / 16)), [x, y] = at; for (let i = 1; i <= n; i++) { at = [x + (dx * i) / n, y + (dy * i) / n]; await send('touchMove'); await wait(12); } };
  const steer = async (d) => { await down(); if (d !== dir) { await go((d - dir) * 42, 0, 50); dir = d; } }, pull = async () => { await go(0, 44, 55); await go(0, -44, 100); }, flick = async () => { await down(); await go(4, -76, 80); };
  const look = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'stick'), p = e.player, r = k.run, t = k.trees.filter((q) => q.x < 5500).at(-1); return { t: e.gameTime, x: p.x, y: p.y, vy: p.vy, g: p.grounded, on: r.on, has: r.has, air: r.air, tree: t && t.x > 5215 ? { x: t.x, h: t.h } : null, sticks: [...(k.row.stands ?? []).map((q) => q.x), ...k.trees.map((q) => q.x)], end: k.splash >= 0, won: !!e.exitTotemReached, n: k.log.length, last: k.log.at(-1)?.what }; });
  const shots = arg('shots', '') ? new Set() : null, snap = async (n) => { if (shots && !shots.has(n)) { shots.add(n); await page.screenshot({ path: path.join(out, `${who}-${n}-${name}.jpg`), type: 'jpeg', quality: 86 }); } };
  await wait(700); const t0 = Date.now(), seen = []; let s = await look(), far = 0, farAt = Date.now(), beat = Date.now(), seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  while (!s.won && Date.now() - t0 < +arg('cap', '200') * 1000) {
    seen.push([Date.now(), await look()]);
    while (seen.length > 1 && Date.now() - seen[1][0] >= (who === 'late' ? 300 : 40)) seen.shift();
    s = seen[0][1]; const now = seen.at(-1)[1];
    if (now.last && now.last !== 'lands' && now.last !== 'throws') await snap(`${now.last}-${Math.round(now.x / 500)}`);
    if (s.won || now.won) break;
    if (now.x > far + 30) { far = now.x; farAt = Date.now(); }
    const falls = s.vy > 60 && !s.g, stuck = Date.now() - farAt > 2500;
    if (s.end) { await steer(1); await wait(30); continue; }
    if (who === 'holds') { if (s.g && !s.on && !now.on && s.has) { await up(); await wait(40); await steer(1); await flick(); await wait(250); } else await steer(1); await wait(16); continue; }
    if (who === 'steady') {
      await steer(1);
      if (Date.now() - beat > 1100) { beat = Date.now(); if (now.on) await pull(); else { await up(); await flick(); await steer(1); } }
      await wait(16); continue;
    }
    if (!s.has) {
      const to = s.sticks.sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0], d = to - s.x;
      if (Math.abs(d) < 26) await up(); else await steer(Math.sign(d));
      await wait(16); continue;
    }
    if (!s.on) { if (s.g && !now.on) { await up(); await wait(40); await steer(1); await flick(); if (who === 'child') { await wait(100 + 150 * rnd()); await up(); await wait(120 + 150 * rnd()); await steer(1); } else await wait(200); } await wait(16); continue; }
    if (who === 'child') {
      if (stuck && s.tree && Math.abs(s.tree.x - s.x) > 30 && s.y > FLOOR - s.tree.h) await steer(Math.sign(s.tree.x - s.x)); else await steer(1);
      if (falls && rnd() < (stuck ? 0.12 : 0.012)) await pull();
      if (rnd() < 0.004) { await up(); await wait(200); }
      await wait(16); continue;
    }
    // (belly to belly: he steers to the next one, the thumb back to the middle over it)
    if (s.x > WALL) { const to = HIGH.find((q) => q > s.x + (s.vy < 0 && Math.abs(q - s.x) < 90 ? 90 : -40)) ?? BASIN, d = to - s.x; await steer(d > 45 ? 1 : d < -45 ? -1 : 0); await wait(16); continue; }
    const bed = BEDS.some(([a, b]) => s.x > a - 90 && s.x < (b === WALL ? b : b - 150));
    if (s.x > 1300 && s.x < 1580 && s.y > 1505) { await steer(1); if (falls) { await pull(); await wait(250); } }
    else if (s.x > 5215 && s.x < WALL && s.tree) { const over = s.y < TOP - 4, above = s.y < FLOOR - s.tree.h + 6, d = s.tree.x - s.x; await steer(over || (above && s.vy > -300) ? 1 : above ? 0 : Math.abs(d) > 24 ? Math.sign(d) : 0); if (falls && !over) { await pull(); await wait(250); } }
    else { await steer(1); if (bed && falls) { await pull(); await wait(200); } }
    await wait(16);
  }
  await up(); await snap('end');
  const log = await page.evaluate(() => window.__toy.engine().pieces.find((q) => q.kind === 'stick').log.map((l) => l.what)), n = (w) => log.filter((q) => q === w).length;
  console.log(`${name} ${who}: ${s.won || (await look()).won ? 'OUT' : 'NOT OUT'} in ${((Date.now() - t0) / 1000).toFixed(0)} s, x ${Math.round(s.x)}; ${n('on')} times on it, ${n('lands')} landings, ${n('pull')} pulls, ${n('plants')} planted, ${n('gone')} burnt out, ${n('red')} red${errs.length ? `, PAGE ERRORS ${errs}` : ''}`);
  if (arg('log', '')) console.log(await page.evaluate(() => JSON.stringify([window.__toy.engine().pieces.find((q) => q.kind === 'stick').log.slice(0, 30), window.__toy.engine().player.y, window.__toy.engine().input.state])));
  if (errs.length || !(s.won || (await look()).won)) bad++;
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
