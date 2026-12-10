/**
 * ENG-36H stills: the goal plaque and the count's box on the real page, 390x844 and 844x390 at 2x.
 *   node plaqueshoot.mjs <repoRoot> <outDir> <stage> <port> [tag]
 * 3-88 (the fern toy): 1-none (no finds), 2-find-dot (a find, the count's box up, Dot speaking), 3-full (every thing found), 4-after
 * (the box gone again). Any other stage: 1-none only (its plaque as it is).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const [root, outDir, stage, portArg, tag = ''] = process.argv.slice(2);
const { chromium } = createRequire(path.join(root, 'package.json'))('playwright');
const port = Number(portArg);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'up', viewport: { width: 390, height: 844 } }, { id: 'side', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?layout=1`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) {
    if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
    await sleep(1000);
  }
  await sleep(3000);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate(() => !!window.__engine?.()?.currentStage).catch(() => false);
  }
  if (!ok) { console.log(stage, o.id, 'no engine'); bad++; await ctx.close(); continue; }
  for (let t = Date.now(); Date.now() - t < 20000; ) {
    if (!(await page.getByText(/This stage:/).count().catch(() => 0))) break;
    await sleep(500);
  }
  // (he stands still where the stage starts: nothing he does moves the count but what a shot asks for)
  await page.evaluate(() => {
    const e = window.__engine();
    const U = Object.getPrototypeOf(e).update;
    const x = e.player.x, y = e.player.y;
    e.update = function (dt) { const p = this.player; U.call(this, dt); p.x = x; p.y = y; p.vx = 0; if (this.lives < 5) this.lives = 9; };
  });
  await sleep(1500);
  const shoot = async (id) => {
    const f = path.join(outDir, `${stage}${tag}-${o.id}-${id}.png`);
    await page.screenshot({ path: f });
    const at = await page.evaluate(() => {
      const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
      return { slots: [...document.querySelectorAll('.vh-slot')].map((s) => (s.querySelector('img')?.getAttribute('src') ?? 'hollow').split('/').pop().replace(/\?.*/, '') + (s.classList.contains('on') ? ':on' : '')), chip: r('.vh-count-chip'), plate: r('.vh-goal'), card: r('.dg-bub'), dot: r('.dg-dot'), found: window.__engine().player.relicsFound };
    });
    console.log('shot', path.basename(f), JSON.stringify(at));
  };
  await shoot('1-none');
  if (stage === '3-88') {
    const find = async (k) => page.evaluate((k) => { const e = window.__engine(); const f = e.currentStage.searchFerns.filter((q) => q.holds === 'thing')[k]; e.collectibles.find((c) => c.id === f.relic).search = 2; }, k);
    // (a find while Dot speaks: the wrong fern's own line, then the find)
    await page.evaluate(() => { const e = window.__engine(); e.guide('Not that one.', 6); });
    for (let t = Date.now(); Date.now() - t < 8000; ) {
      if (await page.locator('.dg-bub').count().catch(() => 0)) break;
      await sleep(200);
    }
    console.log('dot classes', await page.evaluate(() => [...new Set([...document.querySelectorAll('[class*="dg-"]')].map((n) => n.className.toString().split(' ')[0]))].join(',')));
    await find(0);
    await sleep(900);
    await shoot('2-find-dot');
    await sleep(4500);
    await find(1);
    await sleep(900);
    await shoot('3-full');
    await sleep(4500);
    await shoot('4-after');
  }
  await ctx.close();
}
await browser.close();
vite.kill();
console.log(bad ? `FAIL ${bad}` : 'DONE');
process.exit(bad ? 1 : 0);
