/**
 * ENG-34P: stills of the GROTTO backdrop (the grotto toy 3-92: he walks off its ledge and falls in front of it to the pool) and of the
 * painted thread mid-swing with him on it and a fuse's front passing (the thread toy 3-96), on the real page at phone size, upright
 * 400x880 and sideways 880x400 (copied from humshoot.mjs, ENG-34B's; its set-up kept):
 *   node tools/engine/grottoshoot.mjs <out dir> [port]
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-34P/pics'), portArg] = process.argv.slice(2);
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
  for (const orient of [{ id: 'upright', viewport: { width: 400, height: 880 } }, { id: 'sideways', viewport: { width: 880, height: 400 } }]) {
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
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const toStage = async (id) => {
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((s) => window.__play(s), id);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate((s) => window.__engine?.()?.currentStage?.config.id === s, id)) return true;
      }
      return false;
    };
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    // (`keep`: the frame is the one the wait stopped on: no tap that moves the clock first; Dot was tapped away before the wait)
    const shot = async (name, keep = false) => {
      if (!keep) await dismissDot();
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await read(() => {
        const e = window.__engine(); const tp = e.pieces.find((p) => p.kind === 'thread');
        return { stage: e.currentStage.config.id, t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), climbing: !!e.player.climbing, swing: tp ? Math.max(...tp.runs.map((r) => Math.abs(r.sway.a))).toFixed(3) : null, pieces: e.pieces.map((p) => p.kind).join(' ') };
      })));
    };
    // A: the grotto toy, walk off the ledge and fall in front of the grotto
    if (!(await toStage('3-92'))) throw new Error('no grotto toy');
    await step(1500);
    await dismissDot(400);
    await read(() => { const p = window.__engine().player; Object.assign(p, { x: 900, y: 700, vx: 0, vy: 0, grounded: true }); window.__engine().lives = 9; });
    await step(1200);
    await shot('g1-ledge');
    await page.keyboard.down('ArrowRight');
    await until(() => !window.__engine().player.grounded, 300);
    await page.keyboard.up('ArrowRight');
    await until(() => window.__engine().player.y > 1500, 300);
    await shot('g2-falling-high');
    await until(() => window.__engine().player.y > 2500, 300);
    await shot('g3-falling-low');
    await until(() => window.__engine().player.grounded, 300);
    await step(600);
    await shot('g4-landed-pool');
    // B: the thread toy's lit knotted climb, him on it, mid-swing; then its fuse's front passing
    if (!(await toStage('3-96'))) throw new Error('no thread toy');
    await step(1200);
    await dismissDot(400);
    await read(() => { const p = window.__engine().player; Object.assign(p, { x: 2074, y: 770, vx: 0, vy: 0, grounded: true }); window.__engine().lives = 9; });
    await step(400);
    await page.keyboard.down('ArrowUp');
    await until(() => window.__engine().player.climbing && window.__engine().player.y < 640, 300);
    await page.keyboard.up('ArrowUp');
    await dismissDot(400);
    await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); const r = tp.runs.find((q) => q.vine && Math.abs(q.th.x - 2074) < 1); return Math.abs(r.sway.a) > 0.06; }, 900);
    await shot('t1-climb-midswing', true);
    await read(() => { const p = window.__engine().player; Object.assign(p, { x: 700, y: 770, vx: 0, vy: 0, grounded: true, climbing: false }); });
    await step(300);
    await dismissDot(400);
    await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); return tp.runs.some((r) => Math.abs(r.sway.a) > 0.08 && r.th.x < 1000); }, 900);
    await shot('t2-hanging-midswing', true);
    await read(() => { const p = window.__engine().player; Object.assign(p, { x: 2880, y: 510, vx: 0, vy: 0, grounded: true, climbing: false }); });
    await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); const r = tp.runs.find((q) => q.fuse && Math.abs(q.th.x - 3110) < 1); return r && tp.reach(r.fuse, window.__engine().pieceHost) > 230; }, 600);
    await shot('t3-fuse-front');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
