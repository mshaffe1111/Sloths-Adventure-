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
  const state = () => page.evaluate(() => { const e = window.__engine(); return { x: Math.round(e.player.x), y: Math.round(e.player.y), spots: (e.w4?.patience ?? []).map((p) => +p.level.toFixed(2)), cam: [Math.round(e.camera.x), Math.round(e.camera.y)], vw: Math.round(e.camera.viewportWidth) }; });
  const shot = async (name) => {
    await page.evaluate(() => window.__engine().clearGuide?.());
    await sleep(150);
    const f = path.join(outDir, `${stage}-${name}-${o.id}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 76 });
    console.log('shot', f, JSON.stringify(await state()));
  };
  const pin = (x, y) => page.evaluate(([x, y]) => { const p = window.__engine().player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, hanging: false, climbing: false, facing: 1 }); window.__pin = { x, y }; }, [x, y]);
  const info = await page.evaluate(() => {
    const e = window.__engine(); const sp = e.w4.w4.patience;
    const f = sp.find((s) => s.kind === 'frond'); const bridge = e.platforms.find((q) => q.id === f.platformId);
    const m = sp.find((s) => s.kind === 'mist'); const led = m.hides.map((id) => e.platforms.find((q) => q.id === id)).sort((a, b) => a.x - b.x);
    return { f: { x0: f.x0, x1: f.x1, y: f.y, bx: bridge.x, bw: bridge.width, by: bridge.y }, m: { x0: m.x0, x1: m.x1, y: m.y }, l2: { x: led[1].x + led[1].width / 2, y: led[1].y } };
  });
  console.log('info', JSON.stringify(info));
  await page.evaluate(() => { window.__hide = false; });
  // the first frond: stand on its spot until it has unrolled, then across its bridge at its start, a quarter, half and three quarters
  await pin((info.f.x0 + info.f.x1) / 2, info.f.y);
  for (let t = Date.now(); Date.now() - t < 20000; ) { const s = await state(); if (s.spots[0] >= 1) break; await sleep(250); }
  await sleep(800);
  for (const [k, q] of [['0start', 0.02], ['1quarter', 0.25], ['2half', 0.5], ['3threeq', 0.75]]) {
    await pin(info.f.bx + info.f.bw * q, info.f.by);
    await sleep(1800);
    await shot(`fern-${k}`);
  }
  // the mist room: stand on its spot until settled, then on the second hidden ledge a while
  await pin((info.m.x0 + info.m.x1) / 2, info.m.y);
  for (let t = Date.now(); Date.now() - t < 25000; ) { const s = await state(); if (s.spots.some((v, i) => v >= 0.99 && i > 0)) break; await sleep(250); }
  await sleep(1000);
  await pin(info.l2.x, info.l2.y);
  await sleep(3500);
  await shot('mist-on-ledge2');
  await ctx.close();
}
await browser.close();
try { process.kill(-vite.pid, 'SIGTERM'); } catch { vite.kill(); }
process.exit(0);
