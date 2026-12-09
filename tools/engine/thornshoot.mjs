/**
 * Stills of the ROOF-RAIL HUNTER's toy row (3-5's Old Thorn, ENG-35H; src/game/direct/railHarness.ts, `window.__play('3-91')`) on the real
 * page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/thornshoot.mjs <out dir> [port] [easy]
 * The game runs on a fake clock stepped one frame at a time, so each still is a frame the game really draws: asleep on its rail; a noise
 * wakes it wary at the spot, its eye-light down; he moves in its light: its tell (both eyes, the pull back), then the chase; he stops in
 * the open: the tip's shadow, then its touch; he walks off: the edge pulse on the screen's edge. Walking is the real input (the arrow key).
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-35H/pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5393);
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
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 9, 20);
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
        await page.evaluate(() => window.__play('3-91'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const state = () => read(() => {
        const e = window.__engine(); const m = e.cast.railers[0]; const s = m.s;
        return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), head: Math.round(s.x), phase: s.phase, mood: s.rail.mood, tip: s.rail.tip, still: e.cast.isStill(e.easy), cam: Math.round(e.camera.x), hp: e.player.hp, easy: e.easy };
      });
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        console.log('shot', path.basename(file), JSON.stringify(await state()));
      };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      /** put him at x on the floor, standing, his hearts full, and let the camera come to him */
      const stand = async (x, settle = 2000) => {
        await read((x) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = 770; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, x);
        await step(settle);
      };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, railers: e.cast?.railers.length ?? 0, easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-91' || !info.railers) throw new Error('no thorn toy');

      // 1: ASLEEP on its rail, drifting its loop; he stands a little way off, the head on his screen
      await stand(560, 1500);
      const near = await read(() => Math.round(window.__engine().cast.railers[0].s.x - 120));
      await stand(near, 1500);
      await shot('1-asleep');
      await stand(560, 1500);
      // 2: a noise ahead of him (a pebble's landing, the channel's own noise) wakes it WARY: it goes to the spot and looks, eye-light down
      await read(() => { const e = window.__engine(); e.cast.noise({ x: 1250, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await until(() => { const s = window.__engine().cast.railers[0].s; return s.rail.mood === 'wary' && Math.abs(s.x - 1250) < 8; }, 300);
      await step(300);
      await shot('2-wary-eyelight');
      // 3: in the open (between the curtains): a noise ahead wakes it there; he walks into its light (the real arrow key, held): seen
      //    moving, its tell (both eyes, the pull back)
      await stand(1360, 300);
      await read(() => { const e = window.__engine(); e.cast.noise({ x: 1500, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await until(() => { const s = window.__engine().cast.railers[0].s; return s.rail.mood === 'wary' && Math.abs(s.x - 1500) < 8; }, 300);
      await page.keyboard.down('ArrowRight');
      const told = await until(() => window.__engine().cast.railers[0].s.phase === 'tell', 200);
      if (told) { await step(400); await shot('3-hunting-tell'); }
      // 4: the chase: he runs on (still held); a still mid-chase
      await until(() => window.__engine().cast.railers[0].s.phase === 'act', 60);
      await step(500);
      await shot('4-chase');
      // 5: he lets go in the OPEN (short of the next curtain): the tip's shadow under the head, then the touch
      await page.keyboard.up('ArrowRight');
      const shadowed = await until(() => window.__engine().cast.railers[0].s.rail.tip === 'shadow', 200);
      if (shadowed) { await step(300); await shot('5-tip-shadow'); }
      const touched = await until(() => window.__engine().cast.railers[0].s.rail.tip === 'touch', 60);
      if (touched) { await frame(); await frame(); await shot('6-tip-touch'); }
      // 7: back to sleep, then he walks far off: the edge pulse on the screen's edge (head off screen, within its reach)
      await read(() => { const e = window.__engine(); const s = e.cast.railers[0].s; s.phase = 'rest'; s.asleep = false; });
      await stand(560, 1200);
      await until(() => window.__engine().cast.railers[0].s.rail.mood === 'asleep', 120);
      const far = await read(() => { const e = window.__engine(); const s = e.cast.railers[0].s; return Math.round(s.x + e.camera.viewportWidth / 2 + 420); });
      await stand(far, 2500);
      await shot('7-edge-pulse-asleep');
      await read(() => { const e = window.__engine(); e.cast.noise({ x: e.cast.railers[0].s.x + 60, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await step(600);
      await shot('8-edge-pulse-wary');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
