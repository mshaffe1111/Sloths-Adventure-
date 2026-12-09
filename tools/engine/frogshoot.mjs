/**
 * Stills of the frog line's TOY ROW (src/game/threadFixtureStage.ts frogToyLayout, `window.__play('3-95')`) on the real page at phone
 * size, upright 400x880 and sideways 880x400 (ENG-33A; W3-KIT K7):
 *   node tools/engine/frogshoot.mjs <out dir> [port]
 * The game runs on a fake clock stepped one frame at a time, so each still is a frame the game really draws: the line hopping on a
 * footfall, frozen in the walker's stop, bounced by its stamp, scattering to the pool, and the plops as the frogs go in.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-33A/pics-k7'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5392);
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
  // (a first page that only loads the game: a fresh dev server reloads the page once after its first load)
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
    for (const setting of ['normal', 'easy']) {
      // (Easy is not shot: the frogs draw the same on both settings; the walker's footfalls are further apart, counted by the tests)
      if (setting === 'easy') continue;
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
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
      if (setting === 'easy') await page.evaluate(async () => (await import('/src/game/difficulty.ts')).setDifficulty('easy'));
      for (let tries = 0; tries < 3; tries++) {
        await page.evaluate(() => window.__play('3-95'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      /** put him at (x, feet y), standing, and let the camera come to him */
      const stand = async (x, y, settle = 2600) => {
        await page.evaluate(({ x, y }) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; e.lives = 9; }, { x, y });
        await step(settle);
      };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        console.log('shot', path.basename(file), JSON.stringify(await read(() => {
          const e = window.__engine(); const run = e.pieces.find((p) => p.kind === 'frog-line').runs[0];
          return { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), steps: run.beat.steps, walking: run.beat.walking, weight: run.beat.weight, frogs: run.frogs.map((f) => `${f.i}:${f.phase}:${f.t.toFixed(2)}`) };
        })));
      };
      /** step frames until `fn` is true in the page (or n frames) */
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, pieces: e.pieces.map((p) => p.kind), easy: e.pieceHost.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info) throw new Error('no engine');

      const frogs = () => window.__engine().pieces.find((p) => p.kind === 'frog-line').runs[0];
      await page.evaluate(`window.__frogs = ${frogs.toString()}`);
      // (he stands in his own place in the line each time: the empty third slot, a frog ahead of him and a frog behind)
      // frozen in the walker's first stop (a second into it: every frog sitting on its print)
      await stand(1300, 770, 1200);
      await until(() => { const r = window.__frogs(); return !r.beat.walking && r.beat.steps === 4 && r.frogs.every((f) => f.phase === 'sit'); }, 600);
      for (let still = 0; still < 30; still++) await frame();
      await shot('2-frogs-frozen');
      // the line hopping on a footfall (the second walk's second: every frog half way to its next print)
      await stand(1525, 770, 34);
      await until(() => { const r = window.__frogs(); return r.frogs[0].phase === 'air' && r.frogs[0].i === 9 && r.frogs[0].t > 0.17; }, 600);
      await shot('1-frogs-hopping');
      // bounced by the stamp (near the top), then scattering to the pool, then the plops
      await stand(1750, 770, 34);
      await until(() => { const r = window.__frogs(); return r.frogs.some((f) => f.phase === 'bounce' && f.t > 0.2); }, 900);
      await shot('3-frogs-bounced');
      await until(() => { const r = window.__frogs(); return r.frogs.filter((f) => f.phase === 'flee' && f.t > 0.08).length >= 2 && r.frogs.some((f) => f.phase === 'flee' && f.hop >= 1); }, 900);
      await shot('4-frogs-scatter');
      await until(() => window.__frogs().frogs.some((f) => f.phase === 'plop' && f.t > 0.1), 300);
      await shot('5-frogs-plop');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
