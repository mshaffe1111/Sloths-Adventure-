// ENG-46F: 4-2's first updraft ride on the real page, frozen at the same game times on any head (the camera the only difference).
//   node shoot42.mjs <out dir> <port>   (cwd = the worktree to serve)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const outDir = process.argv[2], port = Number(process.argv[3] || 5310);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TARGETS = [0.3, 1.8, 3.6, 5.4, 7.0, 8.0, 9.5];
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w3', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let k = 0; k < 6 && !ok; k++) { await page.evaluate(() => window.__play('4-2', 1)).catch(() => {}); await sleep(5000); ok = await page.evaluate(() => window.__engine?.()?.currentStage?.config?.id === '4-2').catch(() => false); }
  if (!ok) { console.log(o.id, 'NOT PLAYED'); await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(1500);
  const info = await page.evaluate((TARGETS) => {
    const e = window.__engine(), U = Object.getPrototypeOf(e).update;
    const ups = [...(e.w4?.w4?.updrafts ?? [])].sort((a, b) => a.x0 - b.x0);
    const u = ups[0];
    e.damagePlayer = () => {};
    const R = (window.__ride = { t0: NaN, k: 0, frozen: false });
    e.update = function (dt) {
      if (!Number.isNaN(R.t0)) {
        if (R.k < TARGETS.length && this.gameTime - R.t0 >= TARGETS[R.k] - 1e-6) { R.frozen = true; return; }
        this.input.state.jumpHeld = true;
      }
      return U.call(this, dt);
    };
    const p = e.player;
    Object.assign(p, { x: (u.x0 + u.x1) / 2, y: u.bottom - 4, vx: 0, vy: 0, grounded: false, facing: 1, invincibleTimer: 0 });
    e.glide.on = true;
    R.t0 = e.gameTime;
    return { u, t0: R.t0 };
  }, TARGETS);
  console.log(o.id, 'updraft', JSON.stringify(info.u));
  for (let k = 0; k < TARGETS.length; k++) {
    for (let w = Date.now(); Date.now() - w < 20000; ) { if (await page.evaluate(() => window.__ride.frozen)) break; await sleep(30); }
    await sleep(150);
    const st = await page.evaluate(() => { const e = window.__engine(); return { t: +(e.gameTime - window.__ride.t0).toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), camY: Math.round(e.camera.y), zoom: +e.zoom.toFixed(3), glide: e.glide.on }; });
    await page.screenshot({ path: path.join(outDir, `4-2-ride-${o.id}-${String(k).padStart(2, '0')}-t${TARGETS[k]}.png`) });
    console.log(o.id, k, JSON.stringify(st));
    await page.evaluate(() => { window.__ride.k++; window.__ride.frozen = false; });
  }
  await ctx.close();
}
await browser.close();
vite.kill();
