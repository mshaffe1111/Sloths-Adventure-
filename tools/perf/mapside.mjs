/**
 * THE WORLD MAP HELD SIDEWAYS (ENG-STEPFOOT, 12-23: at 568 x 320 the road lay folded in three rows in 74 px, the progress under the gear, the leaves off the screen): every world, every stage's card,
 * on three sizes of phone, on the real page. Nothing may lie over anything else, hang off the screen or be cut, and the card is as high on every stage (or the road moves as he looks through them).
 *   npx vite --port 5391 --host 127.0.0.1 --strictPort        (another window)
 *   node tools/perf/mapside.mjs [port] [stills dir] [sizes: 568x320,667x375,844x390] [worlds: 1,2,..]        INSET=48: a notch that wide at both sides
 * A line per world; exit 1 on anything found.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [port = '5391', out = '', sizes = '568x320,667x375,844x390', worlds = '1,2,3,4,5,6,7,8,9,10'] = process.argv.slice(2), inset = Number(process.env.INSET || 0);
if (out) fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
for (const size of sizes.split(',')) {
  const [width, height] = size.split('x').map(Number), ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }), page = await ctx.newPage();
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  page.on('pageerror', (e) => { bad++; console.log('page error', e.message.slice(0, 200)); });
  if (inset) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: inset, right: inset, bottom: 21 } });
  // (every world open; in each the first six stages done, with one to three stars, and the boss)
  await page.addInitScript(() => { const L = localStorage; L.setItem('sloth_howto_seen', '1'); L.setItem('sloth_coach_done', '1'); for (let w = 1; w <= 10; w++) { for (const m of [1, 2, 3, 4, 5, 6, 10]) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 1 + ((w * 7 + m * 3) % 3), highScore: 3000 + m * 50 * w, bestTime: 120 + ((m * 37) % 200) })); L.setItem(`sloth_story_w${w}`, '1'); } });
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 200000 });
  await page.waitForSelector('.ttl-play', { timeout: 200000 });
  for (let i = 0; i < 20 && !(await page.locator('.wm').count()); i++) { await page.evaluate(() => { const who = document.querySelectorAll('.mp-row button'); if (who.length > 1) who[1].click(); else document.querySelector('.ttl-leaf')?.click(); }); await page.waitForTimeout(700); }
  await page.waitForSelector('.wm-card', { timeout: 30000 }); await page.evaluate(() => document.fonts.ready);
  for (const w of worlds.split(',').map(Number)) {
    for (let i = 0; i < 24; i++) { const at = await page.evaluate(() => Number(/World (\d+)/.exec(document.querySelector('.wm-name').getAttribute('aria-label'))[1])); if (at === w) break; await page.evaluate((to) => document.querySelector(`.wm-arrow[aria-label="${to}"]`).click(), at < w ? 'Next world' : 'Previous world'); await page.waitForTimeout(120); }
    await page.waitForTimeout(700);
    const said = await page.evaluate(() => {
      const R = (q) => { const r = q.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, all = [];
      for (const [k, s] of [['back', '.nv-back'], ['gear', '.wm-corner button'], ['name', '.wm-plaque'], ['previous', '.wm-arrow[aria-label="Previous world"]:not([disabled])'], ['next', '.wm-arrow[aria-label="Next world"]:not([disabled])'], ['progress', '.wm-prog'], ['card', '.wm-card'], ['leaves', '.wm-leaves'], ['Pokey', '.map-here']]) { const q = document.querySelector(s); if (q) all.push([k, R(q)]); }
      document.querySelectorAll('.map-node').forEach((q, i) => all.push([`stage ${i + 1}`, R(q)])); const n = all.length; document.querySelectorAll('.map-stars').forEach((q) => all.push(['stars', R(q)]));
      const o = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < all.length; j++) {
        const [a, A] = all[i], [b, B] = all[j], x = Math.min(A.r, B.r) - Math.max(A.l, B.l), y = Math.min(A.b, B.b) - Math.max(A.t, B.t);
        // (he stands on his stage, and its stars hang on it)
        if (x > 2 && y > 2 && !(a === 'Pokey' && (b.startsWith('stage') || b === 'stars')) && !(a.startsWith('stage') && b === 'stars' && y < 8)) o.push(`${a} over ${b} (${x.toFixed(0)} x ${y.toFixed(0)})`);
      }
      for (const [k, A] of all) if (A.l < 0 || A.t < 0 || A.r > innerWidth || A.b > innerHeight) o.push(`${k} off the screen`);
      return o;
    });
    const count = await page.locator('.map-node').count(), high = new Set();
    for (let k = 0; k < count; k++) {
      await page.evaluate((k) => { const q = document.querySelectorAll('.map-node')[k]; if (!q.classList.contains('sel')) q.click(); }, k); await page.waitForTimeout(80);
      const c = await page.evaluate(() => { const card = document.querySelector('.wm-card'), C = card.getBoundingClientRect(), id = card.querySelector('.wm-card-k').textContent.trim(), o = []; for (const q of card.querySelectorAll('.wm-card-k span, .wm-card-name, .wm-card-desc, .wm-card-meta, .wm-card-lock, .wm-play')) { const r = q.getBoundingClientRect(); if (q.scrollWidth > q.clientWidth + 1 && q.clientWidth) o.push(`${id}: "${q.textContent.trim().slice(0, 40)}" is cut`); if (r.right > C.right - 8 || r.bottom > C.bottom - 6) o.push(`${id}: "${q.textContent.trim().slice(0, 40)}" is out of the card`); } return { h: Math.round(C.height), o }; });
      high.add(c.h); said.push(...c.o);
    }
    if (high.size > 1) said.push(`the card is ${[...high].join(', ')} high`);
    if (said.length) bad++;
    console.log(`${size} World ${w}: ${said.length ? said.join('; ') : `clean, the card ${[...high]} high`}`);
    if (out) await page.screenshot({ path: `${out}/${size}-w${String(w).padStart(2, '0')}.png` });
  }
  await ctx.close();
}
await browser.close(); console.log(bad ? `FAIL: ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
