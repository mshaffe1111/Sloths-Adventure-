/**
 * Does a change move the DARK on stages that lay no lamp? (ENG-36L: zoneArt.ts drawDarkness now cuts its holes through lightField.ts.)
 * One still per stage and way up, at one fixed frame (a fake clock stepped the same on every run), Pokey stood in the middle of the
 * stage's first dark zone with its glowworms as they are. Run it in two trees and compare the pictures (tools/perf/pxdiff.mjs, or the
 * printed hashes):
 *   node tools/engine/veilsame.mjs <out dir> [port] [stages, default 3-1,3-4]
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const [outDir, portArg, stagesArg] = process.argv.slice(2);
const port = Number(portArg || 5399);
const stages = (stagesArg || '3-1,3-4').split(',');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/?lessons=off`, { timeout: 180000 }).catch(() => {});
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(4000);
    await page.close();
  }
  for (const id of stages) for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    await page.addInitScript(() => { let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); });
    const T0 = Date.UTC(2026, 11, 10, 20);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate((id) => window.__play(id), id);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const where = await page.evaluate(() => {
      const e = window.__engine(); const z = (e.currentStage.zones || []).find((q) => q.kind === 'dark');
      if (!z) return null;
      const x = Math.round((z.x0 + z.x1) / 2);
      const pl = e.platforms.filter((p) => x >= p.x && x <= p.x + p.width && p.y >= z.top - 40 && p.y <= z.bottom).sort((a, b) => a.y - b.y)[0];
      if (!pl) return null;
      const p = e.player; p.x = x; p.y = pl.y; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9;
      return { x, y: pl.y, lamp: e.pieces.some((q) => q.kind === 'lamp') };
    });
    for (let i = 0; i < 40; i++) { await page.clock.runFor(1000 / 30); await sleep(10); }
    const file = path.join(outDir, `${id}-${orient.id}.png`);
    await page.screenshot({ path: file });
    console.log(path.basename(file), JSON.stringify(where), crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16));
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
