/**
 * THE TWO WAYS' PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W6MUD), both ways up:
 *   node tools/testlink/waysplay.mjs <out dir> [--picks Normal,Easy] [--only upright]
 * A thumb goes up the whole tower: knocks, faces, the wind, the window, the kept knock, the hop over to him. Red if he does not get up.
 */
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-ways'), out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
// (the toy build empties the pictures a toy does not keep: the sentry's must be in it, or he is a shadow and an arm)
if (fs.readdirSync(path.join(dist, 'assets')).filter((f) => /^sentry-anim-.*webp$/.test(f) && fs.statSync(path.join(dist, 'assets', f)).size > 50000).length !== 2) { console.log('the sentry\'s pictures are not in the page'); process.exit(1); }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), only = arg('only', ''); let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(); page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  // (a touch end names the finger that is lifted)
  const cdp = await ctx.newCDPSession(page), pts = new Map(), one = (id) => [{ id, x: pts.get(id)[0], y: pts.get(id)[1] }], all = () => [...pts.keys()].flatMap(one);
  const down = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: all() }); }, move = async (id, x, y) => { pts.set(id, [x, y]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: all() }); }, up = async (id) => { if (!pts.has(id)) return; const t = one(id); pts.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: t }); };
  const L = [width * 0.25, height * 0.78], R = [width * 0.78, height * 0.72], wait = (ms) => page.waitForTimeout(ms), shot = (n) => page.screenshot({ path: path.join(out, `${n}-${name}.jpg`), type: 'jpeg', quality: 86 });
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'ways'), r = k.runs[0], p = e.player; return { x: p.x - 440, h: 1560 - p.y, g: p.grounded, at: r.at, does: r.doing, out: r.stones.map((q) => q.out >= 1), shut: r.shut[0] >= 1, done: r.treads.map((q) => q.done), ended: r.ended, log: k.log.map((q) => `${q.what} ${q.id}`) }; });
  let way = 0; const lean = async (d) => { if (d === way) return; if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; };
  const until = async (f, ms, what) => { const t = Date.now(); let q; while (Date.now() - t < ms) { q = await S(); if (await f(q)) return q; await wait(12); } throw new Error(`never: ${what}; he is at ${Math.round(q.x)},h${Math.round(q.h)}, his friend ${q.at} ${q.does}; ${q.log.slice(-4).join(' | ')}`); };
  const goTo = async (x, near = 12) => { await until(async (q) => { const d = x - q.x; if (Math.abs(d) < near) return true; await lean(Math.sign(d)); return false; }, 6000, `walks to ${x}`); await lean(0); await wait(140); };
  const flick = async () => { await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); await wait(230); await up(2); };
  /** two flicks toward x, down on the floor at h */
  const hop = async (x, h) => { for (let n = 0; ; n++) { const from = await S(); await lean(Math.sign(x - from.x)); await flick(); await wait(40); await flick(); const q = await until(async (z) => { const d = x - z.x; await lean(Math.abs(d) < 48 ? 0 : Math.sign(d)); return z.g; }, 4000, 'comes down'); await lean(0); await wait(120); if (Math.abs(q.h - h) < 14) return; if (Math.abs(q.h - from.h) > 14 || n > 4) throw new Error(`a hop to ${x},h${h} came down at ${Math.round(q.x)},h${Math.round(q.h)}`); await goTo(from.x); } };
  const push = async (d) => { await lean(d); await wait(380); await lean(0); await wait(80); };
  for (const pick of arg('picks', 'Normal').split(',')) {
    if (await page.locator('.ft-first button').count()) { await shot(`${pick}-0-before`); await page.locator('.ft-first button').tap(); await wait(500); }
    if (pick === 'Easy') { await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(600); }
    let good = false; const t0 = Date.now();
    try {
      await wait(700); await shot(`${pick}-1-start`); await goTo(262); await push(1); await goTo(165); await until((q) => q.out[0], 9000, 'stone A'); await shot(`${pick}-2-stone`); await hop(238, 125); await hop(110, 240); await goTo(45); await until((q) => q.at === 'in1', 9000, 'he comes up to 1');
      await goTo(125); await hop(262, 240); await push(1); await wait(700); await hop(38, 240); await until((q) => q.out[1], 9000, 'stone B'); await goTo(128); await hop(245, 365); await hop(108, 480);
      const t = Date.now(); while (!(await S()).done[1] && Date.now() - t < 20000) { const q = await S(); if (q.x < 98) await lean(1); else await lean(0); await wait(10); } await lean(0); await shot(`${pick}-3-wind`); await until((q) => q.at === 'in2', 9000, 'he comes up to 2');
      await goTo(130); await hop(262, 480); await goTo(470); await until((q) => q.shut, 9000, 'the window shuts'); await goTo(372); await push(-1); await goTo(472); await until((q) => q.out[2], 9000, 'stone C'); await shot(`${pick}-4-dark`); await hop(395, 605); await hop(530, 720); await goTo(592); await wait(200);
      await goTo(518); await hop(368, 720); await push(-1); await hop(532, 720); await shot(`${pick}-5-kept`); await until((q) => q.out[3], 12000, 'stone D'); await goTo(520); await hop(395, 845); await hop(522, 960); await goTo(592); await until((q) => q.at === 'out4', 12000, 'he comes up to the top');
      await goTo(502); await hop(305, 960); await goTo(285); await until((q) => q.ended, 9000, 'both up'); await wait(500); await shot(`${pick}-6-both-up`); await wait(2200); await shot(`${pick}-7-after`); good = true;
    } catch (e) { console.log(`${name} ${pick}: ${e.message}`); await shot(`${pick}-STUCK`); bad++; }
    await lean(0); const q = await S(); console.log(`${name} ${pick}: ${good ? 'UP' : 'NOT UP'} in ${((Date.now() - t0) / 1000).toFixed(0)} s; kept knocks ${q.log.filter((z) => z.startsWith('kept')).length}`);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
