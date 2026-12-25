/**
 * THE CRUST'S PAGE, PLAYED ON THE BUILT PAGE by a touch, in real time, both ways up (9-5 in gray; ENG-W5H):
 *   node tools/testlink/w95play.mjs <out dir> [--thumb good|late|child|never] [--easy] [--only upright|sideways] [--shots]
 * good: the way with the fewest hops, a flick a hop. late: 0.6 s before each. child: goes straight up when it can, flicks askew, and now and then the wrong way. never: one finger that never leaves
 * the glass. Exit 1 when the way out was not reached or a page error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-w95');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(`--${k}`);
const thumb = arg('thumb', 'good'), only = arg('only', '');
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = arg('url', `http://127.0.0.1:${srv.address().port}/`);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0, seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter(([n]) => !only || n === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page);
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  let n = 0;
  const shot = (what) => (has('shots') || what === 'end' ? page.screenshot({ path: path.join(out, `${thumb}-${name}-${String(++n).padStart(2, '0')}-${what}.jpg`), type: 'jpeg', quality: 85 }) : null);
  const S = () => page.evaluate(() => {
    const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'flip'), w = f.wall, p = e.player;
    return { over: !!document.querySelector('.ft-over'), door: e.currentStage.exitTotemX, x: p.x, y: p.y, hearts: p.health, on: f.on, k: f.k, at: w.at, still: w.still, whole: w.whole, fx: w.row.foot.x, steps: w.row.steps, foot: w.row.foot, out: w.row.out, red: w.steps.map((s) => s.red), there: w.steps.map((s) => s.there), landed: w.landed, sank: w.sank };
  });
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const hx = width * 0.62, hy = height * 0.68;
  let down = false, fx = hx, fy = hy;
  const flick = async (dx, dy, ms = 110) => {
    const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, far = 64;
    if (thumb === 'never') {
      // (back to the middle by a slow curl, then the way: never off the glass)
      if (!down) { await touch('touchStart', fx, fy); down = true; }
      const tx = fx + ux * 46, ty = fy + uy * 46;
      for (let i = 1; i <= 4; i++) { await touch('touchMove', fx + (tx - fx) * i / 4, fy + (ty - fy) * i / 4); await page.waitForTimeout(18); }
      fx = tx; fy = ty;
      return;
    }
    await touch('touchStart', hx, hy);
    for (let i = 1; i <= 4; i++) { await touch('touchMove', hx + ux * far * i / 4, hy + uy * far * i / 4); await page.waitForTimeout(ms / 5); }
    await touch('touchEnd');
  };
  const near = (a, b) => Math.abs(Math.abs(a.x - b.x) - 64) < 13 && Math.abs(Math.abs(a.y - b.y) - 72) < 13;
  // the next hop on a shortest way to all black
  const best = (s) => {
    const P = s.steps, N = P.map((a) => P.flatMap((b, i) => (near(a, b) ? [i] : []))), F = P.flatMap((b, i) => (near(s.foot, b) ? [i] : [])), full = (1 << P.length) - 1, m0 = s.red.reduce((m, r, i) => (r ? m : m | (1 << i)), 0);
    const seen = new Set([`${m0},${s.at}`]), q = [[m0, s.at, -1]];
    for (let h = 0; h < q.length; h++) { const [m, a, f] = q[h]; for (const b of a < 0 ? F : N[a]) { const t = m ^ (1 << b), g = f < 0 ? b : f; if (t === full) return P[g]; const k = `${t},${b}`; if (!seen.has(k)) { seen.add(k); q.push([t, b, g]); } } }
    return null;
  };
  const t0 = Date.now();
  let hops = 0, played = 0;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    if (has('easy')) { await page.tap('.ft-chip'); await page.getByText('Normal', { exact: true }).tap(); await page.waitForTimeout(900); }
    await page.waitForTimeout(500);
    await shot('open');
    const t1 = Date.now(), end = t1 + 240000;
    // he walks to the wall with a held thumb
    await touch('touchStart', 90, height * 0.8); await touch('touchMove', 150, height * 0.8);
    let s = await S();
    while (!s.on && Date.now() < end) { await page.waitForTimeout(40); s = await S(); }
    await touch('touchEnd');
    await page.waitForTimeout(700); await shot('foot');
    let k = 0, wrong = 0;
    while (Date.now() < end) {
      s = await S();
      if (s.over) break;
      if (!s.on) { const go = Math.sign(s.door - s.x) || 1; await touch('touchStart', 160, height * 0.8); await touch('touchMove', 160 + go * 60, height * 0.8); await page.waitForTimeout(400); await touch('touchEnd'); continue; }
      if (s.k !== k) { k = s.k; await page.waitForTimeout(800); await shot(`wall${k + 1}`); continue; }
      if (!s.still) { await page.waitForTimeout(16); continue; }
      const me = s.at < 0 ? s.foot : s.steps[s.at];
      if (!s.whole && s.red.every((r) => !r)) { await page.waitForTimeout(60); continue; }
      let to = null;
      if (s.whole) { const goal = s.out, next = s.steps.filter((q) => near(me, q)); to = near(me, goal) ? goal : next.sort((a, b) => Math.hypot(a.x - goal.x, a.y - goal.y) - Math.hypot(b.x - goal.x, b.y - goal.y))[0]; }
      else to = best(s);
      if (thumb === 'child' && !s.whole && wrong < 6 && rnd() < 0.4) { const next = s.steps.filter((q, i) => near(me, q) && s.there[i]); to = next.sort((a, b) => a.y - b.y)[0] ?? to; wrong++; }
      if (!to) { await page.waitForTimeout(60); continue; }
      const late = thumb === 'late' ? 600 : thumb === 'child' ? 250 + rnd() * 450 : 60;
      await page.waitForTimeout(late);
      const tilt = thumb === 'child' ? (rnd() - 0.5) * 0.7 : 0, dx = to.x - me.x, dy = to.y - me.y;
      await flick(dx * Math.cos(tilt) - dy * Math.sin(tilt), dx * Math.sin(tilt) + dy * Math.cos(tilt));
      hops++;
      if (hops % 3 === 0) await shot(`hop${hops}`);
      await page.waitForTimeout(90);
    }
    if (down) await touch('touchEnd');
    played = (Date.now() - t1) / 1000;
    s = await S();
    await shot('end');
    const log = await page.evaluate(() => { const f = window.__toy.engine().pieces.find((q) => q.kind === 'flip'); return { hops: f.log.filter((q) => q.what === 'hop').length, sank: f.log.filter((q) => q.what === 'sink').length, no: f.log.filter((q) => q.what === 'no').length, burnt: f.log.filter((q) => q.what === 'burn').length }; });
    const ok = s.over && !errors.length;
    if (!ok) bad++;
    console.log(`${ok ? 'HOME' : 'NOT HOME'} ${name} ${thumb}: ${played.toFixed(1)} s, flicks ${hops}, ${JSON.stringify(log)}, wall ${s.k + 1}, at ${s.at}${errors.length ? `, ERRORS ${errors.join(' | ')}` : ''}`);
  } catch (e) { bad++; await shot('end'); console.log(`FAILED ${name} ${thumb}: ${e.message.slice(0, 300)}; ${JSON.stringify(await S().catch(() => null)).slice(0, 400)}; ${errors.join(' | ')}`); }
  await ctx.close();
}
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
