/**
 * THE FIRST SLEEP'S PAGE (8-1's beats 1 to 3), PLAYED WITH REAL TOUCHES by touch-sized Chromium in real time, both ways up:
 *   node tools/testlink/firstplay.mjs <out dir> [--grab]
 * It serves tools/testlink/dist-toy-first and touches nothing until he is over the first gap (`--grab`: a thumb pushes on from the first second, and is lifted after three),
 * runs him out onto the second flower, holds him there a second and a half, lets go, hops the three holes and runs on to the door. Exit 1 when the end was not reached or an error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-first'), out = process.argv[2], grab = process.argv.includes('--grab');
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
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([n, W, H]) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const c = await ctx.newCDPSession(page), send = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const st = () => page.evaluate(() => { const e = window.__toy.engine(), f = e.pieces.find((q) => q.kind === 'sleep'), i = f.walks.findIndex(Boolean), w = f.walks[i], h = w && f.rows[i].road.holes.find((q) => w.s < q.b - 10); return { t: e.gameTime, x: e.player.x, y: e.player.y, ph: f.runs.map((q) => q.phase), grip: f.gripped?.row ?? -1, left: h ? h.a - w.s : 1e9, air: w?.air ?? -1, walks: !!w }; });
  const until = async (f, s, what) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(8)) { const q = await st(); if (f(q)) return q; } throw new Error(`${what}: ${JSON.stringify(await st())}`); };
  const push = async () => { await send('touchStart', W * 0.25, H * 0.8); for (let d = 8; d <= 56; d += 8) await send('touchMove', W * 0.25 + d, H * 0.8); };
  const shot = (k) => page.screenshot({ path: path.join(out, `${n}${grab ? '-grab' : ''}-${k}.jpg`), type: 'jpeg', quality: 84 });
  let said = '';
  try {
    await page.goto(url); await page.waitForFunction(() => window.__toy?.engine?.()?.pieces?.length, null, { timeout: 60000 });
    if (grab) { await push(); await page.waitForTimeout(3000); await shot('0-pushes-on'); await send('touchEnd'); }
    await until((q) => q.x > 1580 && !q.walks, 25, 'over the first gap'); const one = (await st()).t; await shot('1-over');
    await push(); await until((q) => q.grip === 1, 15, 'the second flower'); await page.waitForTimeout(1500); await shot('2-hangs'); await send('touchEnd');
    await until((q) => q.ph[1] === 'walk', 8, 'asleep');
    for (let k = 0; k < 3; k++) { await until((q) => q.air < 0 && q.left < 40, 14, `hole ${k + 1}`); await send('touchStart', W * 0.7, H * 0.8); await page.waitForTimeout(40); await send('touchEnd'); await until((q) => q.air >= 0, 2, 'the hop'); await until((q) => q.air < 0, 3, 'down again'); }
    await until((q) => q.x > 3990 && !q.walks, 14, 'over the second gap'); await shot('3-far-side'); const two = (await st()).t;
    await push(); await page.waitForFunction(() => document.querySelector('.ft-again'), null, { timeout: 15000 }); await send('touchEnd');
    said = `to the end; over the first gap at ${one.toFixed(1)} s, the second at ${two.toFixed(1)}`;
  } catch (e) { bad++; said = `NOT TO THE END: ${e.message.slice(0, 260)}`; await shot('9-fail'); }
  if (errors.length) bad++;
  console.log(`${n}${grab ? ', a thumb from the first second' : ''}: ${said}; ${errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'no page error'}`);
  await ctx.close();
}));
await b.close(); srv.close();
process.exit(bad ? 1 : 0);
