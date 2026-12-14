/**
 * DIRECT-41's joint stills of 4-1 (scratch variants) "Out of the Gorge" from the real game at phone size, upright 390x844 and sideways 844x390, 2x
 * (clawshoot.mjs's harness, ENG-41A): node reference/qa-reports/DIRECT-41/shoot41.mjs <out dir> [port] [normal|easy|both]
 * Each beat: the hang and its panel; the first rock's shadow, the tug, him under the overhang, the rock landing; the ledge panel; the creep
 * under the lip; a catch ledge; the crumble; the master with two rocks; the top's panels; the clear's card (the leaf); the exit.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(here, 'pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5441);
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
let shots = 0;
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
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.SHOOT_ONLY || o.id === process.env.SHOOT_ONLY)) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      page.on('console', (m) => { if (m.type() === 'error' || /draw|render|frame/i.test(m.text()) && m.type() === 'warning') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
      const T0 = Date.UTC(2026, 11, 14, 20);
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
        await page.evaluate(() => window.__play('4-1'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const L = await read(async () => { const m = await import('/src/game/direct/level41.ts'); return { X: m.X, Y: m.Y, LEDGES: m.LEDGES, MASTER: m.MASTER, TOP: m.TOP }; });
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, direct: !!e.currentStage.direct } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '4-1') throw new Error('no 4-1');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const where = () => read(() => {
        const e = window.__engine(); const p = e.player;
        const panel = document.querySelector('[class*="panel" i]')?.textContent?.slice(0, 80) ?? null;
        return { cam: [Math.round(e.camera.x), Math.round(e.camera.y), e.camera.viewportWidth, e.camera.viewportHeight], px: Math.round(p.x), py: Math.round(p.y), climbing: !!p.climbing, hanging: !!p.hanging, held: e.panelHolding, hearts: e.player.hp ?? null, panel };
      });
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        console.log('shot', path.basename(file), JSON.stringify(await where()));
      };
      const stand = async (x, y, settle = 1600) => {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; }, [x, y]);
        await step(settle);
      };
      const walk = async (key, until, n = 120) => { await page.keyboard.down(key); for (let i = 0; i < n && !(await read(until)); i++) await step(100); await page.keyboard.up(key); };
      /** a rock's phase now, and set its clock so its warning starts `inS` s from now */
      const rockPhase = (rx) => read((rx) => { const e = window.__engine(); const r = e.proto.w4.rocks.find((q) => q.x === rx); const fallT = (r.land - r.top) / 620; const warnAt = r.every - r.warn - fallT - 0.5; const s = (((e.gameTime + r.offset) % r.every) + r.every) % r.every; return s < warnAt ? 'idle' : s < warnAt + r.warn ? 'warn' : s < warnAt + r.warn + fallT ? 'fall' : 'shatter'; }, rx);
      const waitPhase = async (rx, ph, n = 120) => { for (let i = 0; i < n && (await rockPhase(rx)) !== ph; i++) await step(100); };
      const holdThrough = async () => { for (let i = 0; i < 400 && (await read(() => !!window.__engine().panelHolding)); i++) await step(250); };
      await step(5500);
      // the creep's left joint, as 09a: from the walk-up
      await stand(L.X.pit[0] - 320, L.Y.r2, 1400);
      await shot('J1-creep-joint');
      // the first overhang's joint, standing under it
      await stand(L.X.over1[0] + 60, L.Y.r1, 1200);
      await shot('J2-overhang-joint');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
