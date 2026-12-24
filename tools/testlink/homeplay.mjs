/**
 * HOME BY THE FLOWERS (8-4's toy; toy/HomeFlowersToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up (DIRECT-68):
 *   node tools/testlink/homeplay.mjs <out dir> [--take all|none|other|low] [--sparks] [--blind] [--slow] [--way <name on the switch>]
 * It serves tools/testlink/dist-toy-w84. A thumb leans, and flicks up out of the lean: over every gap, and into the flowers its rule says. A hand looks, and acts 0.3 s later (--slow: 0.5). Stills on
 * the way, and what happened when. Exit 1 when he did not get home or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-w84'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const take = arg('--take', 'low'), slow = process.argv.includes('--slow'), way = arg('--way', ''), sparks = process.argv.includes('--sparks'), lag = slow ? 500 : 300;
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bad = 0;
for (const [n, W, H] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !arg('--only') || q[0] === arg('--only'))) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  // one thumb: it leans the way he goes, and flicks up out of the lean and sinks back into it (a jump held as long as it stays up there)
  const f = { x: 0, y: 0, on: false }; let dir = 0;
  const pts = () => [{ x: f.x, y: f.y, id: 1 }], move = async (dx, dy, k = 3) => { for (let i = 0; i < k; i++) { f.x += dx / k; f.y += dy / k; await send('touchMove', pts()); await page.waitForTimeout(8); } };
  const off = async () => { if (f.on) { await send('touchEnd', pts()); f.on = false; } dir = 0; };
  const push = async (d) => { if (d === dir) return; await off(); if (!d) return; f.x = W * 0.45; f.y = H * 0.76; f.on = true; await send('touchStart', pts()); await move(d * 52, 0, 4); dir = d; };
  const hop = async () => { await move(0, -58); await page.waitForTimeout(240); await move(0, 58, 2); };
  const st = () => page.evaluate(() => {
    const e = window.__toy.engine(), p = e.player, h = e.pieces.find((q) => q.kind === 'homeFlowers'), s = h.run, r = h.row;
    const on = p.grounded ? e.platforms.find((q) => q.type === 'solid' && Math.abs(q.y - p.y) < 6 && p.x > q.x - 24 && p.x < q.x + q.width + 24) : null, home = s.phase === 'home', d = Math.sign(r.bed.x - r.door.x) * (home ? -1 : 1), end = on ? (d > 0 ? on.x + on.width : on.x) : NaN;
    const joined = on && e.platforms.some((q) => q !== on && q.type === 'solid' && q.y >= on.y - 2 && Math.abs((d > 0 ? q.x : q.x + q.width) - end) < 4);
    return { t: e.gameTime, x: p.x, y: p.y, vx: p.vx, g: p.grounded, phase: s.phase, awake: s.awake, taken: s.taken, breath: s.breath, lost: h.runs.reduce((a, z) => [a[0] + z.lost[0], a[1] + z.lost[1]], [0, 0]), d, edge: joined ? 999 : (end - p.x) * d, flower: r.flowers.map((f, i) => [i, (f.x - p.x) * d]).filter(([i, q]) => q > 0 && !s.taken[i])[0] ?? null, log: h.log.map((q) => `${q.t.toFixed(1)} ${q.what}${q.i >= 0 ? ` ${q.i}` : ''}`), n: h.log.length, asleep: (r.asleep ?? []).map((f) => (f.x - p.x) * d).filter((q) => q > 40).sort((a, b) => a - b)[0] ?? 999, held: s.held, k: h.rows.indexOf(r), over: !!document.querySelector('.ft-over') };
  });
  // (the game is held while a still is taken: a page that stops for it is no hand)
  const shot = async (k) => { await page.evaluate(() => { window.__toy.engine().isPaused = true; }); await page.screenshot({ path: path.join(out, `${n}-${k}.jpg`), type: 'jpeg', quality: 84 }); await page.evaluate(() => { window.__toy.engine().isPaused = false; }); };
  let said = '';
  try {
    await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    if (way) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: way, exact: true }).tap(); }
    await page.waitForTimeout(900); await shot('00-start');
    const T0 = Date.now(); let seen = 0, shots = 1, still = 0, hold = Date.now() + lag, will = {}, last = 0;
    for (const stop = Date.now() + 240000; Date.now() < stop; await page.waitForTimeout(12)) {
      const q = await st();
      if (q.over) break;
      if (process.env.V && q.n > seen) console.log(((Date.now() - T0) / 1000).toFixed(1), q.log.slice(seen).join(' | '), Math.round(q.x), q.edge | 0);
      const fresh = q.log.slice(seen); seen = q.n;
      if (fresh.some((z) => /shut|fell|empty|bed/.test(z))) { if (fresh.some((z) => /shut|fell/.test(z))) will = {}; await off(); hold = Date.now() + lag; }
      if (fresh.some((z) => /wakes|last|bed|empty|lit|dark|heals|spark|home/.test(z)) ) { last = Date.now(); await shot(`${String(shots++).padStart(2, '0')}-${(fresh.at(-1) ?? q.phase).replace(/^\S+ /, '').replace(' ', '')}`); }
      if (q.phase === 'done' && q.k) { await off(); for (let z = 0; z < 5; z++) { await page.waitForTimeout(420); await shot(`98-back-${z}`); } continue; }
      if (Date.now() < hold || q.phase === 'bed' || q.phase === 'done') continue;
      await push(q.d);
      if (!q.g) continue;
      if (Math.abs(q.vx) < 5 && ++still > 9) { still = 0; await hop(); continue; } // (a step's face)
      if (q.edge < 58 || (q.asleep < 104 && !(process.argv.includes('--blind') && q.phase === 'home'))) { await hop(); continue; }
      if ((q.phase !== 'home' || sparks) && q.flower && q.flower[1] > 30 && q.flower[1] < 104) { const i = `${q.k}${q.phase}${q.flower[0]}`, n = q.flower[0]; will[i] ??= q.phase === 'home' || (!q.k && !n) || take === 'all' || (take === 'other' && n % 2 === 1) || (take === 'low' && q.awake <= 3); if (will[i]) await hop(); }
    }
    await page.waitForTimeout(400); await shot('99-end');
    const q = await st(); said = `${n}, take ${take}, ${lag} ms: ${q.over ? 'HOME' : 'NOT HOME'} at ${q.t.toFixed(1)} s, tries lost out ${q.lost[0]} home ${q.lost[1]}, left ${q.taken.filter((z) => !z).length}; ${q.log.filter((z) => !/nods/.test(z)).join(', ')}`;
    if (!q.over) bad++;
  } catch (e) { said = `${n}: ${e.message.slice(0, 300)}`; bad++; }
  console.log(said, errors.length ? `PAGE ERRORS ${errors.join(' | ')}` : ''); if (errors.length) bad++;
  await ctx.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
