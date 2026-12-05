/**
 * Stills of the glowworm thread's and the eye pair's TOY ROW (src/game/threadFixtureStage.ts, `window.__play('3-96')`) on the real
 * page at phone size, upright 400x880 and sideways 880x400 (ENG-33A; W3-KIT K3, K4):
 *   node tools/engine/threadshoot.mjs <out dir> [port]
 * The game runs on a fake clock stepped one frame at a time, so each still is a frame the game really draws: the threads hanging dark,
 * lit and gold in a stop; at the widest of a swing; the lit thread climbed; the fuse before, as its front passes, and after; the eyes
 * half shut at rest, shut in a blink, open as they appear, and sliding away.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-33A/pics'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5391);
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
      // (Easy is shot once, upright: the pieces draw the same on both settings; the fuse is quicker)
      if (setting === 'easy' && orient.id !== 'upright') continue;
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
        await page.evaluate(() => window.__play('3-96'));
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
          const e = window.__engine(); const tp = e.pieces.find((p) => p.kind === 'thread'); const ep = e.pieces.find((p) => p.kind === 'eyes');
          return { t: +e.gameTime.toFixed(2), x: Math.round(e.player.x), y: Math.round(e.player.y), sway: tp.runs.map((r) => +r.sway.a.toFixed(3)), whole: tp.runs.map((r) => +r.whole), eyes: ep.runs.map((r, i) => `${r.phase}:${ep.at(i).lid.toFixed(2)}`) };
        })));
      };
      /** step frames until `fn` is true in the page (or n frames) */
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, pieces: e.pieces.map((p) => p.kind), easy: e.pieceHost.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info) throw new Error('no engine');

      if (setting === 'normal') {
        // A: the three hanging threads in a stop (dead still), and the half-shut pair far back
        await stand(700, 770);
        await until(() => { const e = window.__engine(); const tp = e.pieces.find((p) => p.kind === 'thread'); const c = e.gameTime % 5.8; return c > 4 && c < 5 && tp.runs.slice(0, 3).every((r) => r.sway.a === 0); });
        await shot('1-threads-still');
        // the widest of a swing
        await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); return Math.abs(tp.runs[1].sway.a) > 0.068; });
        await shot('2-threads-swinging');
        // a rumble's flash (FORCED here: the toy's clock never rumbles; a creature's beat does, footBeat.ts), a frame into its fade
        await read(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); for (const r of tp.runs.slice(0, 3)) r.flash = 0.4; });
        await frame(); await frame();
        await shot('2b-threads-flash-forced');
        await step(600);
        // the eyes at rest (half), and shut in a blink
        await stand(1120, 770);
        await until(() => { const ep = window.__engine().pieces.find((p) => p.kind === 'eyes'); return ep.at(0).lid < 0.55; });
        await shot('3-eyes-half');
        await until(() => { const ep = window.__engine().pieces.find((p) => p.kind === 'eyes'); return ep.at(0).lid > 0.98; });
        await shot('4-eyes-shut');
        // B: the lit thread, then climbed (his hands on it: straight to his hands, the tail swinging under him)
        await stand(2010, 770);
        await shot('5-climb-foot');
        await read(() => { const e = window.__engine(); const p = e.player; p.x = 2074; p.y = 640; p.vx = 0; p.vy = 0; p.grounded = false; p.climbing = true; });
        await step(1500);
        await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); return Math.abs(tp.runs[3].sway.a) > 0.06; });
        await shot('6-climbing');
        await read(() => { window.__engine().player.climbing = false; });
      }
      // C: the fuse. Before: dark threads and the dark climb
      await stand(2700, 510, 3000);
      await shot('7-fuse-before');
      // he passes its point: the front runs out; a still as it passes the first thread, then the second, then all lit
      await stand(2800, 510, 34);
      await stand(3000, 510, 34);
      await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); const f = tp.fuses[0]; return tp.reach(f, window.__engine().pieceHost) > 240; });
      await shot('8-fuse-front-1');
      await stand(3180, 510, 34);
      await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); const f = tp.fuses[0]; return tp.reach(f, window.__engine().pieceHost) > 400; });
      await shot('9-fuse-front-2');
      await until(() => { const tp = window.__engine().pieces.find((p) => p.kind === 'thread'); return tp.runs.every((r) => r.th.look !== 'dark' || !r.fuse || r.whole); });
      await step(600);
      await shot('10-fuse-lit');
      if (setting === 'normal') {
        // the far pair: open as it appears, then narrowing as it slides away
        // (upright shows about 380 px ahead of him: he stands where the pair is on the screen)
        await stand(3760 - (orient.id === 'upright' ? 290 : 400), 250, 2600);
        await until(() => { const ep = window.__engine().pieces.find((p) => p.kind === 'eyes'); return ep.runs[1].phase === 'there' && ep.at(1).lid < 0.02; });
        await shot('11-eyes-open');
        await stand(3760 - 190, 250, 34);
        await until(() => { const ep = window.__engine().pieces.find((p) => p.kind === 'eyes'); return ep.runs[1].phase === 'leaving' && ep.at(1).alpha < 0.8; });
        await shot('12-eyes-sliding');
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
