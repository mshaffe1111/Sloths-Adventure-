/**
 * THE HEAD'S PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7HEAD), two fingers, both ways up:
 *   node tools/testlink/headplay.mjs <out dir> [--picks Normal,Easy] [--only upright] [--shots] [--roll 190] [--hop]
 * (A touch end names the finger that is lifted: listed the other way round, it lifts the one still held.)
 * He leans for the next floor as he lands on this one, and hops the bars. Exit 1 if he does not get down.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-head'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), only = arg('only', ''); let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  const cdp = await ctx.newCDPSession(page), pts = new Map(), send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...pts].map(([id, q]) => ({ id, x: q[0], y: q[1] })) });
  const down = async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { const q = pts.get(id); if (pts.delete(id)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, x: q[0], y: q[1] }] }); };
  const L = [width * 0.25, height * 0.78], R = [width * 0.78, height * 0.72], wait = (ms) => page.waitForTimeout(ms), shot = (n) => page.screenshot({ path: path.join(out, `${n}-${name}.jpg`), type: 'jpeg', quality: 86 });
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'head'), b = k.ball, P = k.row.path, f = P[Math.min(b.k, P.length - 1)], n = P[Math.min(b.k + 1, P.length - 1)], along = (b.x - f.x) * f.way;
    return { on: k.on, k: b.k, asleep: b.asleep, air: b.air, look: b.look, way: f.way, next: n.way, hop: !!f.bar && !b.air && b.dir === f.way && Math.abs(b.vx) > 60 && f.bar - along > 0 && f.bar - along < Math.abs(b.vx) * 0.34, ended: b.ended, n: k.log.length, last: k.log.at(-1)?.what, vx: b.vx, feet: Math.round(b.top - e.player.y), done: !!document.querySelector('.ft-again') }; });
  for (const pick of arg('picks', 'Normal').split(',')) {
    await page.tap('.ft-chip'); await wait(150); if (pick === arg('picks', 'Normal').split(',')[0]) await shot('page-switch'); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(400);
    if (arg('roll', '')) { await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(arg('roll', ''), { exact: true }).tap(); await wait(400); }
    // (--hop: a running hop off the ledge, his thumb held)
    if (process.argv.includes('--hop')) { await down(1, ...L); await move(1, L[0] + 24, L[1]); await move(1, L[0] + 52, L[1]); await wait(60); await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); await wait(300); await up(2); await wait(700); await up(1); await shot(`hop-${pick}`); }
    let way = 0, other = false, q, seen = 0; const t0 = Date.now();
    while (Date.now() - t0 < 80000) {
      q = await S(); if (q.done) break;
      // (he runs on to it, lets go, leans once to wake it; and from then on leans for the next floor as soon as he has landed on this one)
      const d = q.on === 'waits' ? 1 : q.ended ? 1 : q.asleep ? (q.n < 2 && way !== 0 ? 0 : q.way) : q.air ? 0 : q.next;
      if (d !== way) { if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; }
      if (q.hop !== other) { if (q.hop) { await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); } else await up(2); other = q.hop; }
      if (process.argv.includes('--shots') && q.n > seen && ['land', 'over', 'bar', 'lean', 'bump', 'wakes', 'end'].includes(q.last)) { seen = q.n; await shot(`${pick}-${String(q.n).padStart(2, '0')}-${q.last}`); }
      await wait(8);
    }
    if (!q.done) { await shot(`stuck-${pick.replace(' ', '')}`); console.log('stuck', JSON.stringify(q), await page.evaluate(() => { const e = window.__toy.engine(), p = e.player, k = e.pieces.find((z) => z.kind === 'head'), b = k.ball; return JSON.stringify({ px: p.x, py: p.y, g: p.grounded, vy: p.vy, by: b.y, bv: b.vx, paused: e.isPaused, over: e.isGameOver, log: k.log.slice(-6).map((z) => z.what + z.t.toFixed(1)) }); }), JSON.stringify([...pts])); }
    for (const id of [...pts.keys()]) await up(id);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('head-toy-plays') ?? '[]').at(-1)); if (!q.done || !kept) bad++;
    console.log(`${name} ${pick}: ${q.done ? 'down' : 'NOT DOWN'}; written down: ${kept?.lines?.join(' | ')}`); await wait(300);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
