/**
 * HOT GROUND WITH SHADE PLAYED ON THE BUILT PAGE WITH ONE FINGER (ENG-W9HEAT; direct/heatHarness.ts), upright and sideways side by side, to the way out. Real touches, real time. First he stands in the
 * heat till he has sat down and got up; then on, waiting for the cloud and walking in it; a flick for a step. It reads where the shade is, so it proves a thumb can do it, not that a child will.
 *   python3 tools/testlink/build.py --toy w9heat && node tools/testlink/heatplay.mjs [out dir for pictures] [easy] [--upright | --sideways] [--two] (pictures at 2 px a point)
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), dist = path.join(here, 'dist-toy-w9heat'), out = argv.find((a) => !a.startsWith('--') && a !== 'easy') ?? path.join(here, 'heatplay-out');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log('no page: python3 tools/testlink/build.py --toy w9heat'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !(argv.includes('--upright') || argv.includes('--sideways')) || argv.includes(`--${n}`)).map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: argv.includes('--two') ? 2 : 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const S = () => page.evaluate(() => {
    const e = window.__toy?.engine?.(), h = e?.pieces?.find((q) => q.kind === 'heat'); if (!h) return null;
    const p = e.player, t = h.now?.t ?? e.gameTime, v = e.pieceHost.view;
    return { t, x: p.x, y: p.y, g: p.grounded, vx: p.vx, hp: p.hp, heat: h.run.heat, sits: h.run.sits, hot: h.hot, log: h.log.map((q) => q.what), easy: e.pieceHost.easy, hots: h.hots, cools: h.cools, view: { x: v.x, w: v.w, zoom: v.zoom } };
  });
  const coolX = (c, t) => { const g = c.goes; if (!g) return c.x; const all = g.back ? 2 * (g.s + g.rest) : g.s + g.rest, u = t % all; if (u < g.s) return c.x + ((g.to - c.x) * u) / g.s; if (!g.back) return NaN; if (u < g.s + g.rest) return g.to; return u < 2 * g.s + g.rest ? g.to + ((c.x - g.to) * (u - g.s - g.rest)) / g.s : c.x; };
  const cdp = await ctx.newCDPSession(page), tx = width * 0.4, ty = height * 0.8;
  let on = 0, n = 0, looks = 0; const blind = [];
  const touch = (type, x = tx, y = ty) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const lift = async () => { if (on) await touch('touchEnd'); on = 0; };
  const slide = async (d) => { if (on === d) return; await lift(); if (!d) return; await page.waitForTimeout(30); await touch('touchStart'); on = d; for (const k of [14, 34, 58, 72]) await touch('touchMove', tx + d * k); };
  const flick = async (d) => { await lift(); await page.waitForTimeout(30); await touch('touchStart'); on = d; for (const k of [1, 2, 3, 4, 5]) await touch('touchMove', tx + d * k * 13, ty - k * 15); await page.waitForTimeout(260); };
  const shot = async (what) => { await page.screenshot({ path: path.join(out, `${name}-${String(++n).padStart(2, '0')}-${what}.png`) }); };
  const got = new Set(), once = async (what) => { if (!got.has(what)) { got.add(what); await shot(what); } };
  const until = async (fn, s, what) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(15)) { q = await S(); if (q && fn(q)) return q; } throw new Error(`${name}: ${what}: ${JSON.stringify({ ...q, hots: 0, cools: 0 })}`); };
  try {
    await page.goto(`http://127.0.0.1:${srv.address().port}/`);
    let q = await until((s) => s.g && s.t > 0.4, 60, 'it never starts');
    // (the page's own switch, top left)
    if (argv.includes('easy')) { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: 'Normal' }).tap(); q = await until((s) => s.easy && s.g && s.t > 0.4 && s.t < 9, 20, 'it is not Easy'); }
    const hp = q.hp, t0 = q.t;
    await shot('start');
    await slide(1); q = await until((s) => s.x > q.hots[0].x0 + 120, 20, 'never on hot ground'); await slide(0);
    await until((s) => s.log.includes('hops'), 12, 'never hops'); await page.waitForTimeout(120); await shot('hops');
    await until((s) => s.heat > 0.8, 9, 'never red'); await shot('red');
    await until((s) => s.sits > 0 && s.sits < 1.2, 9, 'never sits'); await shot('sits'); await page.waitForTimeout(110); await shot('fans');
    await until((s) => s.log.includes('up') && s.sits <= 0, 9, 'never gets up');
    for (const end = Date.now() + 150000; ; await page.waitForTimeout(15)) {
      q = await S();
      if (q.x > 8650) break;
      if (Date.now() > end) throw new Error(`${name}: 150 s and still at ${Math.round(q.x)}`);
      const ahead = q.hots.find((h) => q.x >= h.x0 - 60 && q.x < h.x1 && Math.abs(h.y - q.y) < 90), cloud = q.cools.find((c) => c.kind === 'cloud' && ahead && c.x - c.w / 2 - 60 < q.x + 40 && c.goes.to + c.w / 2 > q.x && Math.abs(c.y - q.y) < 9);
      const step = [3300, 4340].find((s) => s > q.x && s - q.x < 60);
      if (q.heat > 0.7 && q.vx > 60) await once('runs-hot');
      for (const c of q.cools) if (c.kind === 'wing' && Math.abs(q.x - coolX(c, q.t)) < 100 && q.x > 5740) await once('wing');
      // (whenever he is on hot ground some of a cool place is in the picture: shade as it is now, or ground that is not hot)
      if (q.hot) {
        const [l, r] = [q.view.x + 20, q.view.x + q.view.w - 20], h = q.hots.find((z) => q.x >= z.x0 && q.x <= z.x1 && Math.abs(z.y - q.y) < 9);
        looks++; if (h && !(h.x0 > l || h.x1 < r || q.cools.some((c) => { const m = coolX(c, q.t); return m + c.w / 2 > l && m - c.w / 2 < r; }))) blind.push(Math.round(q.x));
      }
      for (const c of q.cools) if (Math.abs(q.x - coolX(c, q.t)) < 26 && Math.abs(c.y - q.y) < 9) await once(`${c.kind}-${c.x}`);
      if (step && q.g) { await flick(1); await slide(1); continue; }
      // (once: he waits for the wing to come)
      const wing = q.cools.find((c) => c.kind === 'wing'); if (!got.has('wing') && q.x > 5500 && q.x < 5600 && !(coolX(wing, q.t) < 5780)) { await slide(0); continue; }
      // (into the cloud's shade when it is near, and with it; it waits at its far end)
      if (cloud) {
        const m = coolX(cloud, q.t), left = cloud.x - cloud.w / 2, done = q.x > cloud.goes.to - 30;
        if (!done && q.x < left - 8 && !(m < cloud.x + 30)) { await slide(q.x > left - 30 ? 0 : 1); continue; }
        if (!done && q.x > m + 14) { await slide(0); continue; }
      }
      await slide(1);
    }
    await lift(); await shot('door');
    if (blind.length || looks < 100) throw new Error(`${name}: nothing cool in the picture ${blind.length} times of ${looks}, at ${blind.slice(0, 8)}`);
    if (q.hp !== hp) throw new Error(`${name}: hurt, ${q.hp} of ${hp}`);
    console.log(`${name}, ${q.easy ? 'Easy' : 'Normal'}: to the door in ${(q.t - t0).toFixed(0)} s; sat down ${q.log.filter((w) => w === 'sits').length}, cooled ${q.log.filter((w) => w === 'cooled').length}, unhurt; something cool in the picture all ${looks} times he was looked at on hot ground; the view ${Math.round(q.view.w)} px wide at ${q.view.zoom.toFixed(2)}`);
  } catch (e) { bad++; console.log(`FAIL ${e.message}`); await shot('fail'); }
  if (errs.length) { bad++; console.log(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`); }
  await ctx.close();
}));
await browser.close(); srv.close();
console.log(bad ? 'FAIL' : 'GOOD.');
process.exit(bad ? 1 : 0);
