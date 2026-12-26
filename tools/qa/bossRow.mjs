/**
 * THE BOSS'S NAME, THE LIVES AND THE HITS LEFT NEVER TOUCH, on the real page, upright (READ-1's "VENOM3FANG", 2026-12-24):
 *   npx vite --port 5392 --host 127.0.0.1 --strictPort      (another window)
 *   node tools/qa/bossRow.mjs [port] [stills dir]      1-10, 3-10 and 8-10 (the longest name; 7-10 has no bar) at 320 to 430 px, with and without a power-up; exit 1 when two boxes meet or a name is cut
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5392', out = ''] = process.argv.slice(2); let red = 0, all = 0;
const NAMES = [...fs.readFileSync(new URL('../../src/game/worldsData.ts', import.meta.url), 'utf8').matchAll(/bossName: '([^']+)'/g)].map((m) => m[1]); if (out) fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const stage of (process.env.STAGES ?? '1-10,3-10,8-10').split(',')) for (const [w, h] of [[320, 568], [344, 882], [360, 740], [390, 844], [430, 932]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), page = await ctx.newPage(), wait = (ms) => page.waitForTimeout(ms);
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await page.goto(`http://127.0.0.1:${port}/?lessons=off&layout=1`, { timeout: 200000 });
  await page.waitForFunction(() => typeof window.__play === 'function', null, { timeout: 200000 });
  for (let k = 0; k < 4; k++) { await page.evaluate((q) => window.__play?.(q, 1), stage).catch(() => {}); if (await page.waitForSelector('.boss-hud-title', { timeout: 40000 }).then(() => true, () => false)) break; }
  await wait(2500); await page.waitForFunction(() => document.querySelector('.boss-hud-title') && !document.querySelector('.vh.entering') && !document.querySelector('html[data-picture-open]'), null, { timeout: 90000 }); await wait(1500);
  // every name we have, at its smallest letters, in the room this phone gives it
  const names = await page.evaluate((all) => { const t = document.querySelector('.boss-hud-title'), was = [t.textContent, t.style.fontSize, t.style.letterSpacing]; t.style.fontSize = '12px'; t.style.letterSpacing = '.02em'; const cut = all.filter((n) => { t.firstChild.data = n; return t.scrollWidth > t.clientWidth + 1; }).map((n) => { t.firstChild.data = n; return `${n} ${t.scrollWidth}/${t.clientWidth}`; }); t.firstChild.data = was[0]; t.style.fontSize = was[1]; t.style.letterSpacing = was[2]; return cut; }, NAMES);
  all++; if (names.length) { red++; console.log(`  RED ${stage} ${w} px, cut: ${names.join('; ')}`); }
  for (const [lives, power] of [[3, false], [3, true]]) {
    await page.evaluate(([n, on]) => { const e = window.__engine(); e.lives = n; if (on) { e.player.activePowerUp = 'magnet'; e.player.powerUpTimer = 9; } }, [lives, power]); await wait(500);
    const q = await page.evaluate(() => { const box = (s) => { const el = document.querySelector(s); if (!el || getComputedStyle(el).visibility === 'hidden') return null; const r = el.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }, t = document.querySelector('.boss-hud-title'), range = document.createRange(); range.selectNodeContents(t); const r = range.getBoundingClientRect(), b = t.getBoundingClientRect();
      return { said: t.textContent, name: { x0: r.left, x1: Math.min(r.right, b.right), y0: r.top, y1: r.bottom }, cut: t.scrollWidth > t.clientWidth + 1, size: getComputedStyle(t).fontSize, lives: box('.vh-lives .vh-nplate') ?? box('.vh-lives .vh-hang'), count: box('.boss-hud-count'), pod: box('.vh-power .vh-pod'), menu: box('.vh-menu-leaf'), bar: box('.boss-hud-bar') }; });
    const meet = (a, b) => a && b && a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, bad = [];
    for (const [a, b] of [['name', 'lives'], ['name', 'count'], ['count', 'lives'], ['pod', 'name'], ['pod', 'lives'], ['pod', 'menu'], ['pod', 'bar']]) if (meet(q[a], q[b])) bad.push(`${a} and ${b}`);
    if (q.cut) bad.push('the name is cut'); if (!q.lives || !q.count) bad.push('no lives or no count'); all++; if (bad.length) red++;
    console.log(`  ${bad.length ? 'RED' : 'ok '} ${stage} ${w} px, ${lives} lives${power ? ', a power-up' : ''}: ${q.said} at ${q.size}, ${q.lives ? Math.round(q.name.x0 - q.lives.x1) : '-'} px right of the lives${q.pod ? ', pod seen' : ''}${bad.length ? `: ${bad.join(', ')}` : ''}`);
    if (out && w !== 344) await page.screenshot({ path: `${out}/${stage}-${w}${power ? '-pod' : ''}.jpg`, type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: w, height: 190 } });
  }
  await ctx.close();
}
await browser.close(); console.log(`${all - red} of ${all} right`); process.exit(red ? 1 : 0);
