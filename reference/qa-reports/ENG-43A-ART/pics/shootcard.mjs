/**
 * ENG-43A-art's stills of World 4's keepsake, the knotted half ribbon, where the game shows it: the Satchel's Finds tab (its thumb among
 * the keepsakes) and its card (the painted card picture). A save with World 4's keepsake found; upright 390x844 and sideways 844x390 at 2x.
 *   node shootcard.mjs <out dir>     (run from the tree's root; PORT picks the dev server's port)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5244);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 240 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => {
    try {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      const L = localStorage;
      L.clear();
      L.setItem('sloth_howto_seen', '1');
      L.setItem('sloth_coach_done', '1');
      for (let w = 1; w <= 4; w++) for (let m = 1; m <= 10; m++) L.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 2, highScore: 3000, bestTime: 150 }));
      for (let w = 1; w <= 4; w++) L.setItem(`sloth_story_w${w}`, '1');
      L.setItem('sloth_finds', JSON.stringify({ v: 1, found: ['w1_keepsake', 'w2_keepsake', 'w3_keepsake', 'w4_keepsake'] }));
    } catch { /* none */ }
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  try {
    await page.locator('.ttl-leaf-satchel').first().click({ timeout: 240000 });
    await sleep(1500);
    await page.locator('.sh-tab:has-text("Finds")').first().click({ timeout: 30000 });
    await sleep(2500);
    const sec = page.locator('.tr-sec:has-text("Keepsakes")').first();
    await sec.scrollIntoViewIfNeeded();
    await sleep(800);
    await page.screenshot({ path: `${outDir}/keepsake-satchel-${o.id}.jpg`, type: 'jpeg', quality: 78 });
    console.log('shot', `keepsake-satchel-${o.id}.jpg`, await page.evaluate(() => [...document.querySelectorAll('.tr-sec .tr-item')].map((e) => e.getAttribute('src')?.split('/').pop()).join(' ')));
    // World 4's: the 4th keepsake
    await page.locator('.tr-sec:has-text("Keepsakes") + .tr-grid .tr-find.open').nth(3).click({ timeout: 30000 });
    await sleep(1500);
    await page.evaluate(() => document.querySelector('.sc-page')?.scrollIntoView({ block: 'start' }));
    await sleep(1200);
    await page.screenshot({ path: `${outDir}/keepsake-card-${o.id}.jpg`, type: 'jpeg', quality: 78 });
    console.log('shot', `keepsake-card-${o.id}.jpg`, await page.evaluate(() => [document.querySelector('.sc-pic')?.getAttribute('src')?.split('/').pop(), document.querySelector('.sc-page')?.textContent?.slice(0, 80)].join(' | ')));
  } catch (e) { console.log(o.id, 'FAILED', String(e).slice(0, 300)); bad++; await page.screenshot({ path: `${outDir}/keepsake-FAILED-${o.id}.jpg`, type: 'jpeg', quality: 60 }).catch(() => {}); }
  await ctx.close();
}
await browser.close();
vite.kill();
process.exit(bad ? 1 : 0);
