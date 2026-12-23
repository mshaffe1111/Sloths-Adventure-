/**
 * THE COURT'S PAGE, OPENED ON THE BUILT PAGE by touch-sized Chromium in real time, both ways up (ENG-W6MUD):
 *   node tools/testlink/courtplay.mjs <out dir>
 * It serves tools/testlink/dist-toy-court, picks a ready order on the switch, walks him to the wall with the keys, goes up on to the first chair and prints what
 * the page wrote down and any page error. Exit 1 when the chairs never came out, he never stood on one, or the page had an error.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist-toy-court'), out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  await page.waitForFunction(() => window.__toy?.engine(), null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(out, `page-${name}.jpg`), type: 'jpeg', quality: 88 });
  await page.getByLabel('Switch').tap();
  await page.screenshot({ path: path.join(out, `switch-${name}.jpg`), type: 'jpeg', quality: 88 });
  await page.getByText('Nearest first').tap();
  await page.waitForTimeout(3000);
  const at = () => page.evaluate(() => { const e = window.__toy.engine(), c = e.pieces.find((q) => q.kind === 'court'); return { x: e.player.x, y: e.player.y, out: c.runs[0].chairs.filter((q) => q.out === 1).length, on: c.rows[0].seats.indexOf(e.standingOnId) }; });
  await page.keyboard.down('ArrowRight');
  for (let k = 0; k < 300 && (await at()).x < 868; k++) await page.waitForTimeout(20);
  await page.keyboard.up('ArrowRight');
  for (let k = 0; k < 100 && (await at()).out < 5; k++) await page.waitForTimeout(100);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, `out-${name}.jpg`), type: 'jpeg', quality: 88 });
  await page.keyboard.press('Space', { delay: 200 });
  await page.waitForTimeout(1200);
  const q = await at();
  console.log(name, JSON.stringify(q), errors.length ? `PAGE ERRORS: ${errors.join(' | ')}` : 'no page errors');
  if (q.out < 5 || q.on < 0 || errors.length) bad++;
  await ctx.close();
}
await browser.close();
srv.close();
process.exit(bad ? 1 : 0);
