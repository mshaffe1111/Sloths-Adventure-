/**
 * Stills of the HUNTED GROUND's toy row (src/game/hushFixtureStage.ts, `window.__play('3-98')`; ENG-35G) on the real page at phone size,
 * upright 390x844 and sideways 844x390, 2x, Normal:  node tools/engine/hushshoot.mjs <out dir> [port]
 * The game runs on a fake clock stepped a frame at a time; he is set down at each piece and played with the keys:
 *   1 lantern   at the first lantern (Dot waiting there);  2 warm   on the warm side of the border;  3 cold   past it, hushed
 *   4 edgeglow  between the lanterns, both off the view: the glow on the nearer one's side;  5 leaves  walking on the leaves: a ring
 *   6 curtain   standing still in the moss curtain;  7 tangle  the ocelot's catch curling;  8 return  back at the last lantern
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-35G/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5397);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
  {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break;
      await sleep(1000);
    }
    await sleep(4000);
    await page.close();
  }
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-98'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, hush: !!e.currentStage.hush } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-98') throw new Error('no hush toy');
    const dismissDot = async () => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await frame();
      }
    };
    const shot = async (name) => {
      await dismissDot();
      const file = path.join(outDir, `${orient.id}-${name}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await read(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), hp: e.player.hp, hush: +e.hushK.toFixed(2), rings: e.rings.length, tangle: !!e.tangle, cp: e.checkpoint }; })));
    };
    const put = async (x) => { await read((x) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y: 770, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.lives = 9; }, x); await step(1500); };
    const walkTo = async (x) => { await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, 900, x); await page.keyboard.up('ArrowRight'); };
    await walkTo(560); await step(1200); await shot('1-lantern');
    await put(1180); await shot('2-warm');
    await walkTo(1460); await step(1600); await shot('3-cold');
    await put(1700 - 40); await step(400);
    await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, 900, 1900); await shot('5-leaves'); await page.keyboard.up('ArrowRight');
    await put(2560); await step(1500); await shot('6-curtain');
    await put(2000); await shot('4-edgeglow');
    await put(2620);
    await page.keyboard.down('ArrowRight'); await until(() => !!window.__engine().tangle, 900); await page.keyboard.up('ArrowRight');
    await step(400); await shot('7-tangle');
    await until(() => !window.__engine().tangle, 900); await step(600); await shot('8-return');
    await ctx.close();
  }
} catch (e) {
  errors.push(String(e && e.stack || e));
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch {}
}
console.log(errors.length ? `ERRORS ${errors.length}\n${errors.join('\n')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
