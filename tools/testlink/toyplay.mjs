/**
 * THE TOY'S PAGE, PLAYED ON THE BUILT PAGE by touch-sized Chromium in real time, both ways up (ENG-W7FACE):
 *   node tools/testlink/toyplay.mjs <out dir> [--url <a running page>] [--breath normal:1.5]
 * It serves tools/testlink/dist-toy-faces, opens it, picks the length on the switch, plays the three stones to the way out with the keys, checks that
 * the page wrote the play down, and prints the play, what the page loaded and any page error. Exit 1 when the way out was not reached or a page error came.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-faces');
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
const url = arg('url', `http://127.0.0.1:${srv.address().port}/`), [setting, breath] = arg('breath', 'normal:1.5').split(':');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const loaded = new Map();
await Promise.all([['upright', 390, 844], ['sideways', 844, 390]].map(async ([name, width, height]) => {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('response', async (r) => { const b = await r.body().catch(() => null); loaded.set(r.url().split('/').pop().split('?')[0] || 'index.html', b?.length ?? 0); });
  const t0 = Date.now();
  await page.goto(url);
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, f = e.pieces.find((q) => q.kind === 'face'); return { x: p.x, y: p.y, g: p.grounded, on: e.standingOnId, r: f.runs.map((q) => [q.phase, q.up]), ids: f.rows.map((l) => [l.ask, l.stone]), done: !!document.querySelector('.ft-again') }; });
  const until = async (fn, s = 15) => { for (const end = Date.now() + s * 1000; Date.now() < end; await page.waitForTimeout(25)) { const q = await S(); if (fn(q)) return q; } throw new Error(`stuck: ${JSON.stringify(await S())}`); };
  const shot = (n) => page.screenshot({ path: path.join(out, `page-${n}-${name}.jpg`), type: 'jpeg', quality: 85 });
  const kb = page.keyboard;
  try {
    await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
    const ready = ((Date.now() - t0) / 1000).toFixed(1);
    await page.waitForTimeout(500);
    await shot('1-open');
    await page.tap('.ft-chip');
    await page.waitForTimeout(150);
    await shot('2-switch');
    await page.locator('.ft-row', { hasText: setting === 'easy' ? 'Easy' : 'Normal' }).getByText(Number(breath).toFixed(1), { exact: true }).tap();
    await until((q) => q.g && q.x < 260);
    await kb.down('ArrowRight');
    await until((q) => q.r[0][0] === 'breath');
    await page.waitForTimeout(500);
    await shot('3-breath');
    await until((q) => q.on === q.ids[1][0] || q.r[1][0] === 'breath', 20);
    // (over the three small stones)
    await until((q) => q.x > 1550);
    await kb.down('ArrowUp'); await page.waitForTimeout(260); await kb.up('ArrowUp');
    await until((q) => q.on === q.ids[1][1] || q.x > 1770, 6);
    await kb.up('ArrowRight');
    await until((q) => q.r[1][0] === 'rest');
    await kb.down('ArrowRight');
    await until((q) => q.r[2][0] === 'breath');
    await until((q) => q.x > 2650);
    await kb.down('ArrowUp'); await page.waitForTimeout(230); await kb.up('ArrowUp');
    await until((q) => q.x > 2745);
    await kb.up('ArrowRight');
    await until((q) => q.r[3][0] === 'breath', 4);
    await page.waitForTimeout(150);
    await shot('4-two-faces');
    await kb.down('ArrowRight');
    await until((q) => q.x > 2900);
    await kb.up('ArrowRight');
    await until((q) => q.r[2][0] === 'rest');
    await until((q) => q.r[3][1] > 170);
    await kb.down('ArrowRight');
    await until((q) => q.x > 3040);
    await kb.up('ArrowRight');
    await until((q) => q.r[3][0] === 'rest');
    await kb.down('ArrowRight');
    await until((q) => q.done, 12);
    await kb.up('ArrowRight');
    await shot('5-again');
    const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('face-toy-plays') ?? '[]'));
    console.log(`${name}: ready in ${ready} s; ${setting} ${breath}; played to the way out; ${kept.length} play written down\n  ${(kept.at(-1)?.lines ?? ['NONE']).join('\n  ')}`);
    if (!kept.length) bad++;
    await page.tap('.ft-again');
    await until((q) => q.g && q.x < 260 && !q.done);
    // (and by a thumb: a slide to the right held on the glass runs him on to stone 1, and it takes him up)
    const cdp = await ctx.newCDPSession(page), tx = width * 0.3, ty = height * 0.8, touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: ty, id: 1 }] });
    await touch('touchStart', tx);
    for (let d = 8; d <= 64; d += 8) { await touch('touchMove', tx + d); await page.waitForTimeout(30); }
    await until((q) => q.r[0][0] === 'rest');
    await until((q) => q.x > 740 && q.y < 780, 4);
    await touch('touchEnd');
    console.log(`${name}: by touch, a held slide: asked stone 1, lifted, on the ledge`);
    await page.tap('.ft-chip');
    await page.getByText(/^Plays:/).tap();
    await page.waitForTimeout(150);
    await shot('6-log');
  } catch (e) { bad++; console.log(`${name}: FAIL ${e.message.slice(0, 400)}`); await shot('fail').catch(() => {}); }
  if (errors.length) { bad++; console.log(`${name}: page errors: ${errors.join(' | ')}`); }
  await ctx.close();
}));
const list = [...loaded].sort((a, b) => b[1] - a[1]);
fs.writeFileSync(path.join(out, 'loaded.txt'), list.map(([n, b]) => `${b} ${n}`).join('\n') + '\n');
console.log(`loaded ${list.length} files, ${(list.reduce((s, [, b]) => s + b, 0) / 1e6).toFixed(1)} MB; the largest: ${list.slice(0, 6).map(([n, b]) => `${n} ${(b / 1e6).toFixed(1)}`).join(', ')}`);
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
