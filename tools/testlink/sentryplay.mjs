/**
 * THE SENTRY TOY'S PAGE, PLAYED ON THE BUILT PAGE by real touch events in real time (ENG-W7SENTRY), two fingers, both ways up:
 *   node tools/testlink/sentryplay.mjs <out dir> [--ways stands,early,late,runs] [--pick "Normal 1"|"Easy 2"] [--only upright] [--shots]
 * stands: waits by the stone, knocks with him two to four stripes off, over the hat, out. early: knocks at once, then again in time. late: knocks with him one stripe
 * off, is taken back, does it right. runs: only runs, twice, then does it right. Exit 1 if one does not get out, or the page did not write it down.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(here, 'dist-toy-sentry');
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
const url = `http://127.0.0.1:${srv.address().port}/`, ways = arg('ways', 'stands,early,late,runs').split(','), pick = arg('pick', 'Normal 1'), only = arg('only', '');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
for (const [name, width, height] of [['upright', 390, 844], ['sideways', 844, 390]].filter((q) => !only || q[0] === only)) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(url);
  await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 });
  const cdp = await ctx.newCDPSession(page), pts = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' && !pts.size ? [] : [...pts].map(([id, q]) => ({ id, x: q[0], y: q[1] })) });
  const down = async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart'); }, move = async (id, x, y) => { pts.set(id, [x, y]); await send('touchMove'); }, up = async (id) => { pts.delete(id); await send('touchEnd'); };
  const L = [width * 0.22, height * 0.8], R = [width * 0.78, height * 0.72], wait = (ms) => page.waitForTimeout(ms);
  const S = () => page.evaluate(() => { const e = window.__toy.engine(), p = e.player, k = e.pieces.find((q) => q.kind === 'sentry'), h = k.halls[0], s = h.who[0]; return { x: p.x, g: p.grounded, sx: s.x, sp: s.phase, f: h.faces[0].phase, fx: h.row.faces[0].x, caught: !!k.caught, n: k.log.length, log: k.log.map((q) => q.what), done: !!document.querySelector('.ft-again') }; });
  const until = async (fn, s = 25) => { let q; for (const end = Date.now() + s * 1000; Date.now() < end; await wait(16)) { q = await S(); if (fn(q)) return q; } throw new Error(`stuck: ${JSON.stringify({ ...q, log: q.log.slice(-8) })}`); };
  const run = async (dir) => { await down(1, ...L); for (let d = 8; d <= 48; d += 8) { await move(1, L[0] + d * dir, L[1]); await wait(12); } }, stop = async () => { if (pts.has(1)) await up(1); };
  const shot = (n) => page.screenshot({ path: path.join(out, `${n}-${name}.jpg`), type: 'jpeg', quality: 88 }), tap = async (ms = 60) => { await down(2, ...R); await wait(ms); await up(2); };
  // (he walks to where he can knock, a little short of the stone)
  const toStone = async () => { await run(1); await until((q) => q.x > q.fx - 135); await stop(); await wait(200); };
  const [setting, way] = pick.split(' ');
  await page.tap('.ft-chip'); await wait(150); await shot('page-switch');
  await page.locator('.ft-row', { hasText: setting }).getByText(new RegExp(`^${way}:`)).tap();
  for (const w of ways) {
    try {
      await until((q) => q.g && q.x < 420 && !q.done); await wait(250);
      const t0 = Date.now();
      if (w === 'runs') { // (he only runs: he is never let by)
        await run(1); await until((q) => q.caught); await wait(350); if (process.argv.includes('--shots')) await shot('8-by-the-elbows'); await stop();
        await until((q) => !q.caught && q.g && q.x < 420); await run(1); await until((q) => q.caught); await stop(); await until((q) => !q.caught && q.g && q.x < 420);
      }
      await toStone();
      if (w === 'early') { await tap(); await until((q) => q.log.includes('heard')); await until((q) => q.f === 'shut' && q.log.includes('shut') || q.sp === 'in', 12); }
      if (w === 'late') { await until((q) => q.sx < q.fx + 120 && q.sp === 'walks'); await tap(); await until((q) => q.caught || q.sp === 'in', 9); await until((q) => !q.caught && q.g); if ((await S()).sp !== 'in') await toStone(); }
      if ((await S()).sp !== 'in') {
        await until((q) => q.sx < q.fx + 400 && q.sx > q.fx + 225 && q.f === 'shut'); await shot(`1-he-comes-${w}`); await tap(); await wait(900); if (w === 'stands') await shot('2-it-breathes');
        await until((q) => q.sp === 'in', 9); await wait(350); await shot(`3-in-${w}`);
      }
      await run(1); if (w === 'stands') { await until((q) => q.x > q.fx - 8); await shot('4-over-his-hat'); }
      const q = await until((z) => z.done, 15);
      await stop();
      const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('sentry-toy-plays') ?? '[]').at(-1)), c = (x) => q.log.filter((z) => z === x).length;
      console.log(`${name} ${pick} ${w}: out in ${((Date.now() - t0) / 1000).toFixed(1)} s; knocks ${c('knock')}, in ${c('in')}, over the hat ${c('over the hat')}, shut again ${c('shut')}, taken back ${c('has him')}; written down: ${kept?.lines?.slice(0, 2).join(' / ')}`);
      if (!kept) bad++;
      if (w === ways.at(-1)) { await page.tap('.ft-chip'); await page.getByText(/^Plays:/).tap(); await wait(150); await shot('page-log'); fs.writeFileSync(path.join(out, `log-${name}-${pick.replace(' ', '')}.txt`), (await page.evaluate(() => document.querySelector('.ft-log pre').textContent)) + '\n'); }
      else await page.tap('.ft-again');
    } catch (e) { bad++; for (const id of [...pts.keys()]) await up(id).catch(() => {}); console.log(`${name} ${w}: FAIL ${e.message.slice(0, 400)}`); await shot(`fail-${w}`); await page.reload(); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 60000 }); }
  }
  if (errors.length) { bad++; console.log(`${name}: page errors: ${errors.join(' | ')}`); }
  await ctx.close();
}
await browser.close(); srv.close();
process.exit(bad ? 1 : 0);
