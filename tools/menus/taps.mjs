/**
 * Do the menus' buttons answer while another finger lies on the glass, right after a flick, and do scrolls that begin on a button press nothing? (nav/menuTaps.ts)
 *   node tools/menus/taps.mjs <dev dist> [times]
 */
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'); const [, , D, N = '12'] = process.argv;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(D, u); if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}/?lessons=off`, b = await chromium.launch(); let bad = 0;
for (const [way, width, height] of [['upright', 412, 785], ['sideways', 844, 390]]) {
  const p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage(), c = await p.context().newCDPSession(p); p.setDefaultTimeout(9000);
  await p.goto(base); await p.evaluate(() => { for (const k of ['howto_seen', 'coach_done']) localStorage.setItem(`sloth_${k}`, '1'); localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_lvl_1-1', JSON.stringify({ completed: true, stars: 3, highScore: 9, bestTime: 90 })); }); await p.goto(base);
  await p.waitForFunction(() => window.__play); await p.evaluate(() => window.__play('1-3')); await p.waitForTimeout(3500); await p.keyboard.press('Escape'); await p.locator('.pm-card').waitFor(); await p.waitForTimeout(900);
  const send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }), LIES = [Math.round(width * 0.3), 4, 7];
  // (every press of a button is counted, and goes no further: the page stays as it is)
  await p.evaluate(() => { window.__n = 0; document.addEventListener('click', (e) => { if (e.target.closest?.('button, [role=button]')) { window.__n++; e.stopPropagation(); e.preventDefault(); } }, true); });
  const mid = (q) => p.evaluate((q) => { const e = [...document.querySelectorAll(q[0])].find((x) => !q[1] || x.textContent.includes(q[1])), r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }, q);
  const count = async (what, want, f) => { let n = 0, twice = 0; for (let i = 0; i < +N; i++) { await p.evaluate(() => (window.__n = 0)); await f(); await p.waitForTimeout(420); const k = await p.evaluate(() => window.__n); n += k > 0; twice += k > 1; } const ok = n === (want ? +N : 0) && !twice; bad += !ok; console.log(`${ok ? 'ok ' : 'NO '} ${way}: ${what}: ${n} of ${N} pressed${twice ? `, ${twice} twice` : ''}`); };
  const tap = async ([x, y]) => { await send('touchStart', [[x, y, 1]]); await p.waitForTimeout(60); await send('touchEnd', []); };
  for (const [name, q] of [['Resume', ['.mf-foot button']], ['the X', ['.mf-x']], ['a tile', ['.pm-tile', 'World Map']]]) {
    const at = await mid(q); await count(`${name}, one finger alone`, true, () => tap(at));
    await count(`${name}, another finger lying on the glass`, true, async () => { await send('touchStart', [LIES]); await p.waitForTimeout(40); await send('touchStart', [LIES, [...at, 1]]); await p.waitForTimeout(60); await send('touchEnd', [[...at, 1]]); await p.waitForTimeout(40); await send('touchEnd', [LIES]); });
    await count(`${name}, a tenth of a second after a flick`, true, async () => { await send('touchStart', [LIES]); for (let i = 1; i < 5; i++) { await send('touchMove', [[LIES[0] + 25 * i, 4, 7]]); await p.waitForTimeout(12); } await send('touchEnd', []); await p.waitForTimeout(100); await tap(at); });
  }
  // a page of buttons that scrolls: How to Play's tiles
  await p.evaluate(() => { const h = [...document.querySelectorAll('.pm-tile')].find((x) => x.textContent.includes('How to Play')); const k = Object.keys(h).find((x) => x.startsWith('__reactProps')); h[k].onClick(); }); await p.locator('.jr-tile').first().waitFor(); await p.waitForTimeout(700);
  const [x, y] = await mid(['.jr-tile:nth-child(3)']); let went = 0;
  await count('a scroll that begins on a tile', false, async () => { await p.evaluate(() => { const m = [...document.querySelectorAll('.mf-page')].pop(); m.scrollTop = 0; }); await p.waitForTimeout(200); await send('touchStart', [[x, y, 1]]); for (let i = 1; i < 9; i++) { await send('touchMove', [[x, y - 14 * i, 1]]); await p.waitForTimeout(16); } await send('touchEnd', []); await p.waitForTimeout(300); went += (await p.evaluate(() => [...document.querySelectorAll('.mf-page')].pop().scrollTop)) > 40; });
  console.log(`${went === +N ? 'ok ' : 'NO '} ${way}: and the page scrolled ${went} of ${N}`); bad += went !== +N; await p.evaluate(() => { [...document.querySelectorAll('.mf-page')].pop().scrollTop = 0; }); await p.waitForTimeout(400); await count('a tile of that page, tapped', true, async () => tap(await mid(['.jr-tile:nth-child(2)'])));
  // the story's own buttons: he walks into the exit with his thumb down, and it is still there
  await p.evaluate(() => window.__story('2-1', 'world_story')); await p.locator('.sp-next').waitFor(); await p.waitForTimeout(900);
  for (const [name, q] of [["a story's Next", ['.sp-next']], ["a story's Skip", ['.sp-skip']]]) { const at = await mid(q); await count(`${name}, one finger alone`, true, () => tap(at));
    await count(`${name}, another finger lying on the glass`, true, async () => { await send('touchStart', [LIES]); await p.waitForTimeout(40); await send('touchStart', [LIES, [...at, 1]]); await p.waitForTimeout(60); await send('touchEnd', [[...at, 1]]); await p.waitForTimeout(40); await send('touchEnd', [LIES]); }); }
  await p.context().close();
}
await b.close(); srv.close(); console.log(bad ? `${bad} NOT as it should be` : 'PASS'); process.exitCode = bad ? 1 : 0;
