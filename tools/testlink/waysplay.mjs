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
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), k = e.pieces.find((q) => q.kind === 'ways'), r = k.runs[0], p = e.player; return { x: p.x - 440, h: 1560 - p.y, g: p.grounded, at: r.at, does: r.doing, out: r.stones.map((q) => q.out >= 1), shut: r.shut[0] >= 1, done: r.treads.map((q) => q.done), trod: r.treads.map((q) => q.done || q.heard > 0), eyes: r.treads[1].eyes, heard: r.stones.map((q) => q.heard >= 0), good: r.stones.map((q) => q.good), pushed: r.stones.map((q, i) => q.pushed || r.push === i), ended: r.ended, log: k.log.map((q) => `${q.what} ${q.id}`) }; });
  let way = 0; const lean = async (d) => { if (d === way) return; if (!d) await up(1); else { if (!pts.has(1)) await down(1, ...L); await move(1, L[0] + 24 * d, L[1]); await move(1, L[0] + 52 * d, L[1]); } way = d; };
  const until = async (f, ms, what) => { const t = Date.now(); let q; while (Date.now() - t < ms) { q = await S(); if (await f(q)) return q; await wait(12); } throw new Error(`never: ${what}; he is at ${Math.round(q.x)},h${Math.round(q.h)}, his friend ${q.at} ${q.does}; ${q.log.slice(-4).join(' | ')}`); };
  const goTo = async (x, near = 12) => { await until(async (q) => { const d = x - q.x; if (Math.abs(d) < near) return true; await lean(Math.sign(d)); return false; }, 6000, `walks to ${x}`); await lean(0); await wait(140); };
  const flick = async () => { await down(2, ...R); for (const k of [30, 70, 110]) await move(2, R[0], R[1] - k); await wait(230); await up(2); };
  /** two flicks toward x, till he stands again, wherever that is */
  const hop = async (x) => { const from = await S(); await lean(Math.sign(x - from.x)); await flick(); await wait(30); await flick(); await until(async (z) => { const d = x - z.x; await lean(Math.abs(d) < 48 ? 0 : Math.sign(d)); return z.g; }, 5000, 'comes down'); await lean(0); await wait(100); };
  const push = async (d) => { await lean(d); await wait(380); await lean(0); await wait(80); };
  for (const pick of arg('picks', 'Normal').split(',')) {
    if (await page.locator('.ft-first button').count()) { await shot(`${pick}-0-before`); await page.locator('.ft-first button').tap(); await wait(500); }
    if (pick === 'Easy') { await page.tap('.ft-chip'); await wait(150); await page.locator('.ft-pick').getByText(pick, { exact: true }).tap(); await wait(600); }
    let good = false; const t0 = Date.now();
    try {
      await wait(700); await shot(`${pick}-1-start`);
      const seen = new Set(), once = async (n) => { if (!seen.has(n)) { seen.add(n); await shot(`${pick}-${n}`); } };
      // (he looks where he is and what is open, and does the next thing, as tools/difficulty/waysHand.ts does; a hop that fails is only climbed again)
      for (const t = Date.now(); Date.now() - t < 170000; ) {
        const q = await S(), on = (a, b, h) => q.x > a - 18 && q.x < b + 18 && Math.abs(q.h - h) < 16, called = (i) => q.heard[i] || q.good[i] || q.pushed[i];
        if (q.ended) { good = true; break; }
        if (!q.g) { await wait(20); continue; }
        if (q.h > 930) { if (q.x < 345) { if (Math.abs(q.x - 314) > 14) await goTo(314); await wait(150); } else if (!q.trod[3]) await goTo(592); else if (q.at === 'out4') { await goTo(505); await hop(300); } else await wait(100); continue; }
        if (q.x < 300) {
          if (q.h < 20) { if (q.out[0]) { await once('2-stone'); await goTo(165); await hop(240); } else if (called(0)) { if (Math.abs(q.x - 165) > 20) await goTo(165); await wait(60); } else { await goTo(262); await push(1); } }
          else if (on(200, 300, 125)) await hop(108);
          else if (on(0, 150, 240)) { if (!q.trod[0]) await goTo(45); else if (q.at === 'in0') { if (q.x > 70) await goTo(45); await wait(60); } else if (q.out[1]) { await goTo(126); await hop(245); } else if (called(1)) { if (q.x > 70) await goTo(40); await wait(60); } else { await goTo(126); await hop(262); } }
          else if (on(235, 300, 240)) { if (!called(1)) await push(1); else { await wait(700); await hop(45); } }
          else if (on(200, 300, 365)) await hop(105);
          else if (on(0, 150, 480)) { if (!q.done[1]) { if (q.x < 98) await lean(1); else { await lean(0); if (q.eyes > 0.4) await once('3-wind'); } await wait(10); } else { await goTo(130); await hop(262); } }
          else if (on(225, 340, 480)) await goTo(470);
          else { await wait(200); await goTo(q.x + 30); }
        } else if (Math.abs(q.h - 480) < 16) { if (!q.done[1]) { await goTo(262); await hop(110); } else if (q.out[2]) { await once('4-dark'); await goTo(472); await hop(395); } else if (called(2)) { if (Math.abs(q.x - 472) > 20) await goTo(472); await wait(60); } else if (q.shut) { await goTo(374); await push(-1); } else { if (q.x < 440) await goTo(470); await wait(60); } }
        else if (on(340, 440, 605)) await hop(530);
        else if (on(500, 640, 720)) { if (!q.trod[2]) await goTo(592); else if (q.out[3]) { await goTo(520); await hop(395); } else if (called(3)) { await once('5-he-has-heard'); await wait(60); } else { await goTo(518); await hop(368); } }
        else if (on(340, 390, 720)) { if (!called(3)) await push(-1); else await hop(532); }
        else if (on(340, 440, 845)) await hop(522);
        else { await goTo(q.x < 500 ? 380 : 600).catch(() => {}); await hop(q.x < 500 ? 380 : 600); }
      }
      if (!good) throw new Error('170 s, and not up');
      await wait(500); await shot(`${pick}-6-both-up`); await wait(2200); await shot(`${pick}-7-after`);
    } catch (e) { console.log(`${name} ${pick}: ${e.message}`); await shot(`${pick}-STUCK`); bad++; }
    await lean(0); const q = await S(); console.log(`${name} ${pick}: ${good ? 'UP' : 'NOT UP'} in ${((Date.now() - t0) / 1000).toFixed(0)} s; kept knocks ${q.log.filter((z) => z.startsWith('kept')).length}`);
  }
  await ctx.close();
}
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
