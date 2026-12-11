/**
 * ENG-36R (job 1, ruling B): 3-6's map card on Easy and on Normal, upright 390x844 at 2x, on the real page; then the setting switched in
 * the menu's store while the map is open (difficulty.ts setDifficulty, what Settings calls) and the card shot again, to show it redraws.
 * A save with World 3 open up to 3-6 (3-1 to 3-5 cleared).
 *   node reference/qa-reports/ENG-36R/mapcard36r.mjs <outDir> [port]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const [outDir, portArg] = process.argv.slice(2);
const port = Number(portArg || 5201);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const setting of ['easy', 'normal']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => {
    try {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('sloth_difficulty', d);
      for (let w = 1; w <= 3; w++) {
        localStorage.setItem(`sloth_story_w${w}`, '1');
        for (let m = 1; m <= 10; m++) if (w < 3 || m < 6) localStorage.setItem(`sloth_lvl_${w}-${m}`, JSON.stringify({ completed: true, stars: 2, highScore: 3000, bestTime: 150 }));
      }
    } catch { /* none */ }
  }, setting);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  await page.locator('.ttl-leaf').first().waitFor({ timeout: 300000 });
  await sleep(1500);
  await page.locator('.ttl-leaf').first().click();
  await page.locator('.wm-head').waitFor({ timeout: 60000 });
  for (let i = 0; i < 12; i++) {
    const name = await page.locator('.wm-name').getAttribute('aria-label');
    if (/^World 3,/.test(name ?? '')) break;
    if (/^World ([4-9]|1\d),/.test(name ?? '')) await page.locator('.wm-arrow[aria-label="Previous world"]').click();
    else await page.locator('.wm-arrow[aria-label="Next world"]').click();
    await sleep(700);
  }
  // (the map picks the next stage to play itself, 3-6 here; a tap on the picked stage PLAYS it, so tap only if another is picked)
  if (!/Grandma's Things/.test(await page.locator('.wm-card-name').innerText().catch(() => ''))) await page.locator('[aria-label^="Stage 3-6:"]').first().click();
  await sleep(1500);
  const said = (await page.locator('.wm-card-desc').innerText().catch(() => '(no card line)')).trim();
  const f = path.join(outDir, `map-3-6-${setting}-port.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
  console.log('shot', f, setting, JSON.stringify(said));
  if (!/Find (1|2) of them\./.test(said) || (setting === 'easy') !== /Find 1 /.test(said)) bad++;
  // (the setting changed while the map is open, as Settings does: the card's number follows)
  const other = setting === 'easy' ? 'normal' : 'easy';
  await page.evaluate(async (d) => { const m = await import('/src/game/difficulty.ts'); m.setDifficulty(d); }, other);
  await sleep(800);
  const after = (await page.locator('.wm-card-desc').innerText().catch(() => '(no card line)')).trim();
  const f2 = path.join(outDir, `map-3-6-${setting}-then-${other}-port.jpg`);
  await page.screenshot({ path: f2, type: 'jpeg', quality: 86 });
  console.log('shot', f2, `switched to ${other}`, JSON.stringify(after));
  if ((other === 'easy') !== /Find 1 /.test(after)) bad++;
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL: ${bad}` : 'PASS: the card says the setting\'s goal, and redraws on a switch');
process.exit(bad ? 1 : 0);
