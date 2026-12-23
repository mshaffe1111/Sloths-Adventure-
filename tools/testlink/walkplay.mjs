/**
 * THE SLEEPWALK'S PAGE, PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up (8-1's walk):
 *   node tools/testlink/walkplay.mjs <out dir> [--url <a running page>] [--pick easy:2.5] [--miss 2]
 * It serves tools/testlink/dist-toy-walk, picks the length, runs him to the bloom, lets go, hops each hole by a tap, and plays to the end. `--miss n`: the
 * first time he comes to hole n it does not tap, goes back up to the bloom and does it again. Exit 1 when the end was not reached or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-walk');
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webm': 'audio/webm' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = arg('url', `http://127.0.0.1:${srv.address().port}/`), [setting, seconds] = arg('pick', 'normal:2.0').split(':'), miss = Number(arg('miss', '0'));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, W, H]) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [], tag = `${name}-${setting}-${seconds}${miss ? `-miss${miss}` : ''}`;
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(url);
  const c = await ctx.newCDPSession(page), touch = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const P = () => page.evaluate(() => { const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'sleep'), w = f.walks[0], l = f.rows[0], h = w ? l.road.holes.findIndex((q) => w.s < q.b - 10) : -1; return { x: e.player.x, y: e.player.y, g: e.player.grounded, vx: e.player.vx, ph: f.runs[0].phase, stem: l.x, floor: l.floor, w: w && { phase: w.phase, air: w.air, marks: w.marks }, h, left: h >= 0 ? l.road.holes[h].a - w.s : 1e9, night: f.night, done: !!document.querySelector('.ft-again') }; });
  const shot = (n) => page.screenshot({ path: path.join(out, `${tag}-${n}.jpg`), type: 'jpeg', quality: 84 });
  const until = async (f, s = 30) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(8)) { const q = await P(); if (f(q)) return q; } throw new Error(`stuck: ${JSON.stringify(await P())}`); };
  const slide = async (d) => { await touch('touchStart', W * 0.25, H * 0.8); for (let k = 1; k <= 6; k++) await touch('touchMove', W * 0.25 + d * 10 * k, H * 0.8); };
  const flick = async () => { await touch('touchStart', W * 0.78, H * 0.8); await touch('touchMove', W * 0.78, H * 0.8 - 50); await touch('touchMove', W * 0.78, H * 0.8 - 100); await page.waitForTimeout(160); await touch('touchEnd'); };
  const toBloom = async () => { for (let k = 0; k < 14; k++) { const q = await P(); if (q.g && Math.abs(q.y - q.floor) < 4 && Math.abs(q.x - q.stem + 50) < 45) return; if (q.y > q.floor + 10) { await slide(-1); await page.waitForTimeout(500); await touch('touchEnd'); await flick(); await slide(-1); await page.waitForTimeout(330); await touch('touchEnd'); await page.waitForTimeout(250); } else { const d = q.x < q.stem - 50 ? 1 : -1; await slide(d); await until((z) => (z.stem - 50 - z.x) * d < 26 || z.y > z.floor + 10, 6); await touch('touchEnd'); await page.waitForTimeout(250); } } throw new Error('not back at the bloom'); };
  try {
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 }); await page.waitForTimeout(400);
    await page.tap('.ft-chip'); await page.waitForTimeout(150);
    await page.locator('.ft-row', { hasText: setting === 'easy' ? 'Easy' : 'Normal' }).getByText(Number(seconds).toFixed(1), { exact: true }).tap();
    await page.waitForTimeout(500);
    let missed = 0, took = 0;
    for (;;) {
      await toBloom(); await until((q) => q.ph === 'walk', 8);
      let hop = -1;
      for (;;) {
        const q = await P();
        if (q.night) break;
        if (!q.w) { missed++; break; }
        if (q.w.phase === 'walk' && q.w.air < 0 && q.h >= 0 && q.h !== hop && (q.w.marks || q.left < 40) && !(miss && !missed && q.h === miss - 1)) { hop = q.h; await touch('touchStart', W * 0.7, H * 0.75); await page.waitForTimeout(40); await touch('touchEnd'); took++; if (took === 3) { await page.waitForTimeout(150); await shot('1-road'); } }
        if (q.w.phase === 'sink' && missed === 0) { await page.waitForTimeout(250); await shot('2-sink'); await until((z) => !z.w, 6); await page.waitForTimeout(1500); await shot('3-way-back'); missed++; break; }
        await page.waitForTimeout(8);
      }
      if ((await P()).night) break;
      if (missed > 4) throw new Error('five misses');
    }
    await page.waitForTimeout(5600); await shot('4-rising');
    await until((q) => q.done, 14); await shot('5-over');
    console.log(`${tag}: to the end; ${took} hops, ${missed} missed${errors.length ? `; PAGE ERRORS ${errors.join(' | ')}` : '; no page error'}`);
    if (errors.length) bad = 1;
  } catch (e) { bad = 1; console.log(`FAIL ${tag}: ${e.message.slice(0, 300)}`); await shot('FAIL'); }
  await ctx.close();
}));
await browser.close(); srv.close();
process.exit(bad);
