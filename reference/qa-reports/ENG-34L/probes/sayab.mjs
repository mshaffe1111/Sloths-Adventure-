/**
 * ENG-34L sayab: does a line said on the hum toy come on the card (the same on the base and the head)? A line from argv[3..], said by
 * the engine's guide at 1.5 s and again at a road gap; prints each bubble seen.
 *   node reference/qa-reports/ENG-34L/probes/sayab.mjs <out dir> <port> <prefix> "<line>"
 * (set-up copied from dotlightshoot.mjs; its header follows)
 * ENG-34L: stills of DOT IN THE LIGHT on the hum toy (`window.__play('3-93')`), the real page, upright 400x880 and sideways 880x400, 2x.
 * The set-up (vite, the fake clock, __play, the hum toy's helpers) is ENG-34Y's joinshoot.mjs (34D's replayshoot.mjs), copied.
 *   node reference/qa-reports/ENG-34L/probes/dotlightshoot.mjs <out dir> [port] [prefix]
 * Each still logs where Dot's sprite is on screen (.dg-dot, its box) and whether it is shown, beside Pokey's screen box:
 *   a0-line    the same moment, before her line there (the dark's tip) is tapped away: the line said from the light
 *   a-listen   he stands still on the creep's listening ledge after its score has shown (the count-in seen on her wings)
 *   b-one      the same, the frame of a ONE (her bigger flash); b2-beat an off-beat's (smaller)
 *   c-mid      mid-creep, set off on ONE, after his third note (she is a thread behind him)
 *   d0-leave   the exit replay starting: she leaves his shoulder; d-flight part way (she flies the lit cave); d2-back coming home
 *   e-card     the clear card (Dot back, no "Touch the door!")
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-34L/pics'), portArg, prefix = ''] = process.argv.slice(2);
const port = Number(portArg || 5411);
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
  for (const orient of [{ id: 'upright', viewport: { width: 400, height: 880 } }]) {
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
      await page.evaluate(() => window.__play('3-93'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const words = process.argv[5];
    const bub = () => read(() => (document.querySelector('.dg-bub:not(.dg-toast) .dg-bub-body')?.textContent ?? '').trim());
    await step(1500);
    for (const [x, y] of [[300, 770], [2650, 770]]) {
      await read(({ x, y }) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); }, { x, y });
      await step(2500);
      const box = page.getByText("Tap here when you've read it", { exact: false });
      if (await box.count()) { await box.first().click({ timeout: 2000 }).catch(() => {}); await step(600); }
      await read((w) => window.__engine().guide(w, 4), words);
      const seen = [];
      for (let i = 0; i < 20; i++) { await step(100); const b = await bub(); if (b && !seen.includes(b)) seen.push(b); }
      console.log(`SAY at x ${x}: "${words}" -> on the card: ${seen.length ? seen.map((s) => `"${s.slice(0, 60)}"`).join(' | ') : 'nothing'}`);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
