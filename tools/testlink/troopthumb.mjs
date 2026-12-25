/** ONE THUMB AT THE FIRST SLEEPER (ENG-W5E): node tools/testlink/troopthumb.mjs <out dir> <url> [hold|touchless] [up|side] [left|right]: one finger holds to the side till the hands go up and flicks with the same finger; or nobody touches it: she shows him, and at 2.6 s swings him wider by herself */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, url, how = 'hold', shape = 'up', hand = 'right'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const [width, height] = shape === 'up' ? [390, 844] : [844, 390], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), page = await ctx.newPage();
await page.goto(url, { timeout: 100000 }); await page.waitForFunction(() => window.__toy?.engine?.()?.player?.grounded, null, { timeout: 90000 });
await page.tap('.ft-chip'); await page.waitForTimeout(150); await page.getByRole('button', { name: 'Asleep: lean', exact: true }).tap(); await page.waitForTimeout(900);
const cdp = await ctx.newCDPSession(page); let at = null; const down = async (x, y) => { at = { x, y, id: 1 }; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] }); }, move = async (x, y) => { at = { x, y, id: 1 }; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at] }); }, up = async () => { if (at) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [at] }); at = null; };
const S = () => page.evaluate(() => { const e = window.__toy.engine(), t = e.pieces.find((q) => q.kind === 'troop'); return { t: e.gameTime, by: t.by, next: t.next, lean: t.lean, shown: t.shown, shows: t.shows, log: t.log }; });
const X = width * (hand === 'right' ? 0.72 : 0.2), Y = height * 0.72; let s, n = 0;
await down(X, Y); for (let i = 1; i <= 4; i++) await move(X + 14 * i, Y);
for (const end = Date.now() + 15000; Date.now() < end; await page.waitForTimeout(10)) { s = await S(); if (s.by >= 0) break; }
await up(); const t0 = s.t; let done = false, held = false;
for (const end = Date.now() + 16000; Date.now() < end; await page.waitForTimeout(12)) {
  s = await S();
  if (how !== 'hold' && (s.t - t0) * 6 > n) { await page.screenshot({ path: `${out}/${shape}-${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); n++; }
  if (how === 'hold' && !held && s.t - t0 > 0.6) { held = true; await down(X, Y); for (let i = 1; i <= 4; i++) await move(X + 14 * i, Y); }
  if (!done && s.next >= 0 && (how !== 'hold' || held)) { done = true; await page.waitForTimeout(250); if (how === 'hold') { for (let i = 1; i <= 3; i++) await move(X + 56, Y - 36 * i); await up(); } else { await down(X, Y); for (let i = 1; i <= 3; i++) await move(X, Y - 36 * i); await up(); } }
  if (s.log.some((l) => ['catch', 'down', 'miss'].includes(l.what) && l.t > t0 + 0.1)) break;
}
console.log(`${how} ${shape} ${hand}: ${s.log.filter((l) => l.t >= t0 - 0.1).map((l) => `${(l.t - t0).toFixed(1)} ${l.what} ${l.who + 1}`).join(' | ')}; she showed him ${s.shown} times`); await b.close();
