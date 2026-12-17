// scratch: stills of a mist room, from tools/direct/shoot.mjs (the real game on its dev server): hidden (the mist held down), shown and
// framed, and back. node mistshoot.mjs <repo root> <out dir> <stage> <stand x> <port>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/package.json')('playwright');
const [root, outDir, stage, xs, portS] = process.argv.slice(2);
const X = Number(xs), port = Number(portS);
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); } catch { /* none */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s, 1), stage).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine(); return !!(e && e.currentStage?.config?.id === s); }, stage).catch(() => false);
  }
  if (!ok) { console.log('NOT BUILT', o.id); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await sleep(2500);
  const skip = page.getByText('Skip tips');
  if (await skip.count().catch(() => 0)) await skip.first().click({ timeout: 3000 }).catch(() => {});
  // (held on the stand every frame; `__hide`: the mist spot under him kept at nothing settled)
  await page.evaluate((X) => {
    const e = window.__engine();
    const R = Object.getPrototypeOf(e).render;
    const spots = e.w4?.w4?.patience ?? [];
    const i = spots.findIndex((s) => s.kind === 'mist' && X >= s.x0 - 1 && X <= s.x1 + 1);
    window.__mi = i;
    e.render = function () {
      const pin = window.__pin, p = this.player;
      if (pin && p) { p.x = pin.x; p.y = pin.y; p.vx = 0; p.vy = 0; p.grounded = true; p.hanging = false; if (this.lives < 5) this.lives = 9; p.hp = p.maxHp; }
      if (window.__hide && i >= 0) this.w4.patience[i] = { ...this.w4.patience[i], level: 0 };
      R.call(this);
    };
    for (const h of e.currentStage.proto?.hints ?? []) h.shown = true;
  }, X);
  const place = (x) => page.evaluate((x) => {
    const e = window.__engine(), p = e.player;
    const under = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width).sort((a, c) => a.y - c.y)[0];
    Object.assign(p, { x, y: under ? under.y : 580, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 });
    window.__pin = { x, y: p.y };
    return { y: p.y, mi: window.__mi };
  }, x);
  const state = () => page.evaluate(() => { const e = window.__engine(); const i = window.__mi; return { x: Math.round(e.player.x), y: Math.round(e.player.y), level: i >= 0 ? +e.w4.patience[i].level.toFixed(2) : null, cam: [Math.round(e.camera.x), Math.round(e.camera.y)], vw: Math.round(e.camera.viewportWidth) }; });
  const shot = async (name) => {
    await page.evaluate(() => window.__engine().clearGuide?.());
    await sleep(150);
    const f = path.join(outDir, `${stage}-mist-${name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 76 });
    console.log('shot', f, JSON.stringify(await state()));
  };
  await page.evaluate(() => { window.__hide = true; });
  console.log('placed', JSON.stringify(await place(X)));
  await sleep(4000);
  await shot('1-hidden');
  await page.evaluate(() => { window.__hide = false; });
  for (let t = Date.now(); Date.now() - t < 20000; ) { if ((await state()).level >= 0.99) break; await sleep(200); }
  await sleep(1500);
  await shot('2-shown');
  await sleep(4500);
  await shot('3-shown-later');
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); }
process.exit(0);
