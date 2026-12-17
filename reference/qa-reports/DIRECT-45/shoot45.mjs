/**
 * DIRECT-45's stills of 4-5 "Together" from the real game (a copy of ENG-45A's tools/inspect/netshoot.mjs, its shots 4-5's beats): the dev
 * server plays 4-5 upright 390x844 and sideways 844x390 at 2x; Pokey is held at each shot's place (on the ground, or holding a net:
 * climbing, netId), the game running on, and the screen shot after `wait` ms. Net ids: level45.ts's nets in beat order from 1.
 *   node reference/qa-reports/DIRECT-45/shoot45.mjs <out dir> [setting]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const outDir = process.argv[2], setting = process.argv[3] ?? 'normal';
const toy = '4-5';
if (!outDir) { console.error('usage: node reference/qa-reports/DIRECT-45/shoot45.mjs <out dir> [setting]'); process.exit(2); }
const SHOTS = {
  '4-5': [
    { name: '01-teach-net', x: 960, y: 4200, wait: 2500 },
    { name: '02-first-net', x: 1480, y: 3950, net: 1, wait: 800 },
    { name: '03-knot-spot', x: 2680, y: 3430, net: 2, wait: 400 },
    { name: '04-knot-picking', x: 2680, y: 3430, net: 2, wait: 1600 },
    { name: '05-knot-unrolled', x: 2680, y: 3430, net: 2, wait: 2000 },
    { name: '06-cascade', x: 4500, y: 3150, net: 4, wait: 800 },
    { name: '07-scout-teach', x: 6000, y: 3120, wait: 2500 },
    { name: '08-scout-hold', x: 6640, y: 3190, net: 6, wait: 1500 },
    { name: '09-slit-teach', x: 7480, y: 2600, wait: 2500 },
    { name: '10-slit-at', x: 8348, y: 2682, net: 7, wait: 700 },
    { name: '11-slit-held', x: 8348, y: 2682, net: 7, wait: 500 },
    { name: '12-slit-through', x: 8348, y: 2682, net: 7, wait: 500 },
    { name: '13-slit-far-knot', x: 8348, y: 2682, net: 7, wait: 1200 },
    { name: '14-slit-unrolled', x: 8348, y: 2682, net: 7, wait: 1800 },
    { name: '15-rocks-teach', x: 10040, y: 3100, wait: 2500 },
    { name: '16-trip-rock-a', x: 10560, y: 2830, net: 9, wait: 1000 },
    { name: '17-trip-rock-b', x: 10560, y: 2830, net: 9, wait: 1200 },
    { name: '18-trip-rock-c', x: 10560, y: 2830, net: 9, wait: 1200 },
    { name: '19-trip-rock-d', x: 10560, y: 2830, net: 9, wait: 1500 },
    { name: '20-trip-gust-a', x: 11760, y: 2550, net: 11, wait: 1200 },
    { name: '21-trip-gust-b', x: 11760, y: 2550, net: 11, wait: 1500 },
    { name: '22-trip-gust-c', x: 11760, y: 2550, net: 11, wait: 1500 },
    { name: '23-trip-gust-d', x: 11760, y: 2550, net: 11, wait: 1500 },
    { name: '24-rest-panel', x: 12560, y: 2300, wait: 2500 },
    { name: '25-rest-panel-b', x: 12560, y: 2300, wait: 3500 },
    { name: '26-tangle-waiting', x: 12940, y: 2300, wait: 1200 },
    { name: '27-tangle-caught', x: 12940, y: 2300, wait: 2200 },
    { name: '28-tangle-beside', x: 12920, y: 2105, net: 13, wait: 700 },
    { name: '29-tangle-freed', x: 12920, y: 2105, net: 13, wait: 2600 },
    { name: '30-last-m0', x: 14380, y: 1490, net: 15, wait: 2600 },
    { name: '31-last-m1', x: 15404, y: 1010, net: 17, wait: 2600 },
    { name: '32-last-m2', x: 16428, y: 530, net: 19, wait: 2600 },
    { name: '33-exit', x: 17150, y: 280, wait: 800 },
  ],
};
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.env.PORT || 5197);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vite = spawn('npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', () => {});
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch();
let bad = 0;
for (const o of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
  const ctx = await browser.newContext({ viewport: o.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route(/script\.google\.com/, (r) => r.abort());
  await ctx.addInitScript((d) => { try { localStorage.setItem('sloth_difficulty', d); } catch { /* none */ } }, setting);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 300000 });
  for (let t = Date.now(); Date.now() - t < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
  await sleep(2500);
  let ok = false;
  for (let tries = 0; tries < 6 && !ok; tries++) {
    await page.evaluate((s) => window.__play(s, 1), toy).catch(() => {});
    await sleep(5000);
    ok = await page.evaluate((s) => { const e = window.__engine?.(); return !!(e && e.currentStage?.config?.id === s); }, toy).catch(() => false);
  }
  if (!ok) { console.log(toy, o.id, 'NOT PLAYED'); bad++; await ctx.close(); continue; }
  await page.waitForFunction(() => document.documentElement.dataset.hudCard !== '1', null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => {
    const e = window.__engine(), R = Object.getPrototypeOf(e).render;
    e.render = function () {
      const pin = window.__pin;
      if (pin) Object.assign(this.player, { x: pin.x, y: pin.y, vx: 0, vy: 0, grounded: !pin.net, climbing: !!pin.net, netId: pin.net, hanging: false, facing: 1 });
      R.call(this);
    };
  });
  for (const s of SHOTS[toy] ?? []) {
    await page.evaluate((s) => { window.__pin = { x: s.x, y: s.y, net: s.net }; Object.assign(window.__engine().player, { x: s.x, y: s.y }); if (s.before) (0, eval)(s.before); window.__engine().clearGuide?.(); }, s);
    await sleep(s.wait ?? 800);
    // (Dot's cards tapped as a player would, once read: every shot but a teach's or the panel's, which show their card)
    if (!/teach|panel/.test(s.name)) for (let i = 0; i < 6; i++) { const c = page.locator('text=/Tap here/').first(); if (!(await c.isVisible().catch(() => false))) break; await c.click({ timeout: 800 }).catch(() => {}); await sleep(250); }
    const file = path.join(outDir, `${toy}-${setting}-${o.id}-${s.name}.png`);
    if (s.name.includes('panel')) { /* (the panel holds play: let it run) */ }
    await page.screenshot({ path: file });
    console.log('shot', file);
  }
  await ctx.close();
}
await browser.close();
vite.kill('SIGTERM');
console.log(bad ? `${bad} NOT PLAYED` : 'all played');
process.exit(bad ? 1 : 0);
