// ENG-46F: 4-2's first updraft ride on the real page, frozen at the same game times on any head (the camera the only difference).
//   node shoot42.mjs <out dir> <port>   (cwd = the worktree to serve)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const outDir = process.argv[2], port = Number(process.argv[3] || 5310), STAGE = process.argv[4] || '4-2';
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TARGETS = (process.env.TARGETS || '0.3,1.8,3.6,5.4,7.0,8.0,9.5').split(',').map(Number);
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] });
let vout = ''; vite.stdout.on('data', (d) => (vout += d)); vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_story_w3', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.addInitScript((id) => { window.STAGE_ID = id; }, STAGE);
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let k = 0; k < 6 && !ok; k++) { await page.evaluate(() => window.__play(STAGE_ID, 1)).catch(() => {}); await sleep(5000); ok = await page.evaluate(() => window.__engine?.()?.currentStage?.config?.id === STAGE_ID).catch(() => false); }
  if (!ok) { console.log(o.id, 'NOT PLAYED'); await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(1500);
  const info = await page.evaluate((TARGETS) => {
    const e = window.__engine(), U = Object.getPrototypeOf(e).update;
    const ups = [...(e.w4?.w4?.updrafts ?? []), ...(e.currentStage.zones ?? []).filter((z) => z.kind === 'geyser').map((z) => ({ x0: z.x0, x1: z.x1, top: z.top, bottom: z.bottom, geyser: true }))].sort((a, b) => a.x0 - b.x0);
    const u = ups[0];
    e.damagePlayer = () => {};
    const R = (window.__ride = { t0: NaN, k: 0, frozen: false, release: false, log: [] });
    e.update = function (dt) {
      if (R.release) { const v = U.call(this, dt); R.log.push([+(this.gameTime - R.t0).toFixed(2), Math.round(this.camera.y * 10) / 10, this.player.grounded ? 1 : 0, Math.round(this.player.y)]); return v; }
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
    await page.screenshot({ path: path.join(outDir, `${STAGE}-ride-${o.id}-${String(k).padStart(2, '0')}-t${TARGETS[k]}.png`) });
    console.log(o.id, k, JSON.stringify(st));
    await page.evaluate(() => { window.__ride.k++; window.__ride.frozen = false; });
  }
  // (then Jump let go: he comes down and lands; the camera's y every frame for 4 s, and its bob after landing: direction changes, largest step)
  await page.evaluate(() => { window.__ride.release = true; window.__ride.frozen = false; });
  await sleep(4500);
  const log = await page.evaluate(() => window.__ride.log);
  const land = log.findIndex((r) => r[2] === 1);
  let turns = 0, maxStep = 0, dir = 0;
  if (land >= 0) for (let i = land + 1; i < log.length; i++) { const d = log[i][1] - log[i - 1][1]; maxStep = Math.max(maxStep, Math.abs(d)); const sg = Math.sign(Math.round(d * 10)); if (sg && dir && sg !== dir) turns++; if (sg) dir = sg; }
  console.log(o.id, 'LANDING', JSON.stringify({ landedAt: land >= 0 ? log[land][0] : null, framesAfter: land >= 0 ? log.length - land : 0, camTurnsAfterLanding: turns, maxCamStepAfter: maxStep, last: log.slice(-1)[0] }));
  fs.writeFileSync(path.join(outDir, `landing-${o.id}.json`), JSON.stringify(log));
  await ctx.close();
}
await browser.close();
vite.kill();
