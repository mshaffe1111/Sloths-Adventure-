/**
 * THE BENT TREE'S PAGE (ENG-STEPFOOT; toy/BentToyApp.tsx), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/bentplay.mjs <out dir> [--way far|leaf|aim] [--shots 60,90,130]   (each a pull in css px, down and back at 45 degrees)
 * It serves tools/testlink/dist-toy-bent. A thumb walks him to the tree, then pulls and lets go, a picture at each full pull, in the air and where he came down.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-bent'), out = process.argv[2], opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const way = opt('--way', 'leaf'), pulls = opt('--shots', '60,90,130').split(',').map(Number), NAMES = { far: 'The pull says how far', leaf: 'And a leaf where he let go', aim: 'How far, and which way' };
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
for (const [n, W, H] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const st = () => page.evaluate(() => { const e = window.__toy.engine(), q = e.pieces.find((z) => z.kind === 'bentTree'); return { t: e.gameTime, x: Math.round(e.player.x), y: Math.round(e.player.y), state: q.state, pull: q.pull, shots: q.shots, vw: Math.round(e.camera.viewportWidth), vx: Math.round(e.camera.x), done: !!document.querySelector('.ft-again') }; });
  const until = async (f, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(10)) { const q = await st(); if (f(q)) return q; } throw new Error(`${what}: ${JSON.stringify(await st())}`); };
  const shot = (k) => page.screenshot({ path: path.join(out, `${n}-${way}-${k}.jpg`), type: 'jpeg', quality: 84 });
  try {
    await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.pieces?.length, null, { timeout: 60000 });
    await until((q) => q.t > 0.6, 30, 'the start');
    if (way !== 'far') { await page.locator('.ft-chip').tap(); await page.getByRole('button', { name: NAMES[way], exact: true }).tap(); await until((q) => q.t < 1 || q.t > 0.6, 10, 'again'); await page.waitForTimeout(600); }
    // (the walking thumb)
    const at = { x: W * 0.3, y: H * 0.7, id: 1 };
    await send('touchStart', [at]);
    for (let k = 8; k <= 56; k += 8) await send('touchMove', [{ ...at, x: at.x + k }]);
    await until((q) => q.state === 'on', 6, 'to the tree'); await send('touchEnd', []);
    await page.waitForTimeout(900); await shot('0-on');
    let i = 0;
    for (const px of pulls) {
      if ((await st()).state !== 'on') break;
      const n0 = (await st()).shots.length, from = { x: W * 0.62, y: H * 0.5, id: 1 }, d = px / Math.SQRT2;
      await send('touchStart', [from]);
      for (let k = 1; k <= 10; k++) { await send('touchMove', [{ ...from, x: from.x - (d * k) / 10, y: from.y + (d * k) / 10 }]); await page.waitForTimeout(25); }
      await page.waitForTimeout(350); await shot(`${++i}a-pulled-${px}`);
      await send('touchEnd', []);
      await until((q) => q.state === 'flies', 3, 'thrown'); await page.waitForTimeout(330); await shot(`${i}b-flies`);
      const q = await until((z) => z.shots.length > n0, 6, 'down'); await shot(`${i}c-down`);
      const s = q.shots[n0]; console.log(`${n} ${way}: pulled ${px} px (bend ${s.k.toFixed(2)}): ${s.fell ? 'fell at' : 'stood at'} ${s.x} px; view ${q.vw} wide`);
      await page.waitForTimeout(1300);
    }
    const q = await st(); console.log(`${n} ${way}: ${q.done ? 'done' : 'not done'}, at ${q.x}, ${q.state}`); await shot('9-end');
  } catch (e) { bad++; console.log(`${n} FAIL ${e.message}`); await shot('fail'); }
  if (errors.length) { bad++; console.log(`${n} errors: ${errors.join(' | ')}`); }
  await ctx.close();
}
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
