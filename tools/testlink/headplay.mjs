/**
 * THE HEAD'S PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7HEAD), two fingers, both ways up:
 *   node tools/testlink/headplay.mjs <out dir> [--picks "Normal 2,Easy 1"] [--only upright] [--shots]
 * (A touch end names the finger that is lifted: listed the other way round, it lifts the one still held.)
 * He leans for the hole of the floor he is on, and for the next one's as he comes to it; hops the low beams, slides under the high one. Exit 1 if he does not get down.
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
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'head'), b = k.ball, F = e.platforms.filter((q) => q.type === 'solid' && q.height >= 50 && q.width < 700 && q.x >= 300 && q.x < 920 && !(q.x === 436)), Y = [...new Set(F.map((q) => q.y))].sort((p, q) => p - q);
    const hole = (y) => { for (const x of [820, 400]) if (!F.some((q) => q.y === y && x > q.x && x < q.x + q.width)) return x; return 900; }, f = Math.max(0, Y.findIndex((y) => y >= b.y + 55)), m = (k.row.beams ?? []).find((q) => q.y0 < b.y && q.y1 > b.top - 150 && (q.x - b.x) * b.vx > 0 && Math.abs(q.x - b.x) < Math.abs(b.vx) * 0.36 + 16);
    return { on: k.on, x: k.on === 'waits' ? e.player.x : b.x, air: b.air, f, here: hole(Y[f]), next: hole(Y[Math.min(Y.length - 1, f + 1)]), beam: m ? (k.low(m) ? 'low' : 'high') : '', n: k.log.length, last: k.log.at(-1)?.what, t: e.gameTime, done: !!document.querySelector('.ft-again') }; });
  for (const pick of arg('picks', 'Normal 2').split(',')) {
    const [setting, b] = pick.split(' '); await page.tap('.ft-chip'); await wait(150); if (pick === arg('picks', 'Normal 2').split(',')[0]) await shot('page-switch'); await page.locator('.ft-row', { hasText: setting }).getByText(new RegExp(`^${b}:`)).tap(); await wait(400);
    let way = 0, other = '', q, seen = 0; const t0 = Date.now();
    while (Date.now() - t0 < 45000) {
      q = await S(); if (q.done) break;
      const to = q.on === 'waits' ? 9e3 : q.air ? q.here : Math.abs(q.here - q.x) < 110 ? q.next : q.here, d = Math.abs(to - q.x) < 20 ? 0 : Math.sign(to - q.x);
      if (d !== way) { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); way = d; }
      if (q.beam !== other) { if (pts.has(2)) await up(2); if (q.beam === 'low') { await down(2, ...R); for (const k of [30, 70, 110]) { await move(2, R[0], R[1] - k); } } else if (q.beam === 'high') { await down(2, ...R); for (const k of [30, 60, 90]) await move(2, R[0], R[1] + k); } other = q.beam; }
      if (process.argv.includes('--shots') && q.n > seen && ['thump', 'over', 'under', 'gong', 'beam', 'smash'].includes(q.last)) { seen = q.n; await shot(`${pick.replace(' ', '')}-${String(q.n).padStart(2, '0')}-${q.last}`); }
      await wait(8);
    }
    if (!q.done) { await shot(`stuck-${pick.replace(' ', '')}`); console.log('stuck', JSON.stringify(q), await page.evaluate(() => { const e = window.__toy.engine(), p = e.player, k = e.pieces.find((z) => z.kind === 'head'), b = k.ball; return JSON.stringify({ px: p.x, py: p.y, g: p.grounded, vy: p.vy, by: b.y, bv: b.vx, paused: e.isPaused, over: e.isGameOver, offT: k.offT, sits: k.sits, lives: e.lives, left: e.input.state.left, right: e.input.state.right, up: e.input.state.up, grace: e.inputGrace, lean: b.lean, lastLog: k.log.slice(-6).map((z) => z.what + z.t.toFixed(1)) }); }), JSON.stringify([...pts])); }
    for (const id of [...pts.keys()]) await up(id);
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('head-toy-plays') ?? '[]').at(-1)); if (!q.done || !kept) bad++;
    console.log(`${name} ${pick}: ${q.done ? 'down' : 'NOT DOWN'}; written down: ${kept?.lines?.join(' | ')}`); await wait(300);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
