/**
 * ENG-34E's still of the hum toy's creep as the lead ruled it (src/game/threadFixtureStage.ts, `window.__play('3-93')`; phraseCheck.ts rules
 * 0 and 0b), on the real page at phone size, upright 400x880 and sideways 880x400, Normal, on a fake clock stepped a frame at a time:
 *   hang-note1  Pokey hanging on the root at the first creep thread, touching it, the water under him and the floor's end (the ledge's
 *               lip, as at fc3980127; the lead's ruling 10:27 PM 12-08) behind him
 *   node tools/engine/creepshoot.mjs <out dir> [port]
 * (At 186332b40 this file shot the child's walk-off at the old toy's lip, x 1700; those stills are in that commit.)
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-34E/stills'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5398);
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
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(4000);
    await page.close();
  }
  for (const orient of [{ id: 'upright', viewport: { width: 400, height: 880 } }, { id: 'sideways', viewport: { width: 880, height: 400 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'normal'); localStorage.setItem('sloth_wayside_off', '1'); } catch { /* none */ } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-93'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, easy: e.pieceHost.easy } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-93' || info.easy) throw new Error('no hum toy on Normal');
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000, force: true }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    const shot = async (name) => {
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await read(() => { const e = window.__engine(); const p = e.player; const tp = e.pieces.find((q) => q.kind === 'thread'); const floorEnd = Math.max(...e.currentStage.platforms.filter((q) => q.y === 770 && q.x < 1500).map((q) => q.x + q.width)); return { t: +e.gameTime.toFixed(2), x: Math.round(p.x), y: Math.round(p.y), hanging: p.hanging, floorEnd, last: tp.played.slice(-1).map((n) => `${n.how} ${n.verdict}`)[0] }; })));
    };
    await step(1500);
    await dismissDot(400);
    // (hung on the root just short of the first creep thread, then a held creep until his middle has crossed it: the touch played)
    const n1 = await read(() => Math.min(...window.__engine().pieces.find((p) => p.kind === 'thread').runs.filter((r) => r.hum && r.th.note?.phrase === 'creep').map((r) => r.th.x)));
    await read((x) => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root'); const p = e.player; Object.assign(p, { x, y: r.y + 86, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; e.lives = 9; }, n1 - 40);
    await frame();
    await step(600);
    await dismissDot();
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x + 4, 200, n1);
    await page.keyboard.up('ArrowRight');
    await frame();
    // (Dot's card tapped away: a box over the water is no picture of it. He hangs still meanwhile, keys up, so the moment is kept)
    for (let i = 0; i < 4; i++) {
      await dismissDot(400);
      if (!(await page.getByText("Tap here when you've read it", { exact: false }).first().isVisible().catch(() => false))) break;
    }
    await shot('hang-note1');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* gone */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
