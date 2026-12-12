/**
 * DIRECT-38's lines probe on the real page (from shoot38.mjs): each laid line, walked into from 160 px before it; the page's own text read "Throw the Light" (from tools/engine/beadshoot.mjs and DIRECT-36's shoot36.mjs) on the real page at phone
 * size, upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-38/shoot38.mjs <out dir> [port] [easy|both]
 * (a fake clock stepped a frame at a time). The bead's state is set through the kit as the game sets it (held, lying on a floor or a
 * ledge, flying from his hands on the game's own throw, puzzleKit.ts throwStart); a bead set down in a cradle's mouth latches it as the
 * game does (puzzlePlay.ts). Every place is read from direct/level38.ts (X, Y, SHAFT_LEDGES). Each shot's line names the bead and the lit ledges.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.ROOT ?? path.join(here, '..', '..', '..', '..');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('playwright');
const [outDir = path.join(here, 'stills'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5398);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
const L38 = '/src/game/direct/level38.ts';
const ST = process.env.ST ?? '3-8';
const MOD = ST === '3-6' ? ['/src/game/direct/level36.ts', 'LEVEL_36'] : ['/src/game/direct/level38.ts', 'LEVEL_38'];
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
  for (const setting of settings) {
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 11, 20);
      await page.clock.install({ time: T0 });
      await page.clock.pauseAt(T0 + 1000);
      await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
      for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
        await page.clock.runFor(200);
        if (await page.evaluate(() => typeof window.__play === 'function')) break;
        await sleep(1000);
      }
      for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
      if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate((st) => window.__play(st), ST);
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const L = await read(async ([m, n]) => { const q = await import(m); const L = q[n].layouts[0].normal; return L.beats.flatMap((b) => (b.says ?? []).map((s) => ({ x: s.x, text: s.text }))).map((s) => ({ ...s, y: q.pathY(s.x - 160) })); }, MOD);
      await step(6000);
      const tap = async () => { for (let i = 0; i < 4; i++) { const t = page.getByText("Tap here when you've read it", { exact: false }); if (!(await t.count()) || !(await t.first().isVisible().catch(() => false))) break; await t.first().click({ force: true }).catch(() => {}); await step(400); } };
      for (const l of L) {
        await tap();
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; }, [l.x - 160, l.y]);
        let seen = false, at = null;
        await page.keyboard.down('ArrowRight');
        for (let i = 0; i < 80 && !seen; i++) { await step(100); const body = await read(() => document.body.innerText); if (body.includes(l.text.slice(0, 20))) { seen = true; at = await read(() => Math.round(window.__engine().player.x)); } }
        await page.keyboard.up('ArrowRight');
        console.log(seen ? 'SEEN   ' : 'MISSING', l.x, at ?? '-', l.text);
        if (seen) await step(9000);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
