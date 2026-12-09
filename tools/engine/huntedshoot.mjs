/**
 * Stills of 3-5's JOINED toy (ENG-35Z; src/game/direct/huntedHarness.ts, `window.__play('3-90')`): ENG-35H's roof-rail hunter on ENG-35G's
 * hunted ground, on the real page at phone size, upright 390x844 and sideways 844x390, 2x, the painted art:
 *   node tools/engine/huntedshoot.mjs <out dir> [port] [easy|both]
 * (thornshoot.mjs's harness: a fake clock stepped a frame at a time; walking is the real arrow key.) Asleep over the leaves; a step on the
 * leaves (its noise ring) wakes it wary; the chase; hidden in the moss curtain; the lantern's light stops it; the tangle and the return to
 * the last lantern; the hush past the border; the edge pulse and the lantern's glow on the screen's edges.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-35Z/pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5397);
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
        await page.evaluate(() => window.__play('3-90'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const state = () => read(() => {
        const e = window.__engine(); const m = e.cast.railers[0]; const s = m.s;
        return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), head: Math.round(s.x), phase: s.phase, mood: s.rail.mood, tip: s.rail.tip, still: e.cast.isStill(e.easy), tangle: !!e.tangle, hush: +(e.hushK ?? 0).toFixed(2), cam: Math.round(e.camera.x), hp: e.player.hp, easy: e.easy };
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
      if (!info || info.stage !== '3-90' || !info.railers) throw new Error('no joined toy');

      const S = () => read(() => { const s = window.__engine().cast.railers[0].s; return { x: s.x, mood: s.rail.mood, phase: s.phase, tip: s.rail.tip }; });
      // 1: the hush past the border (x 1300): he stands just past it, the border's band behind him, the picture cooled
      await stand(1420, 2500);
      await shot('1-hush-past-border');
      // 2: ASLEEP over the dry leaves; he stands on the moss short of them
      const h0 = (await S()).x;
      await stand(Math.max(1500, Math.round(h0 - 330)), 1500);
      await shot('2-asleep-over-leaves');
      // 3: a walking step on the leaves in its reach (the real arrow key): its noise ring, and it wakes WARY, its eye-light down
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[0].s.rail.mood !== 'asleep', 90);
      await page.keyboard.up('ArrowRight');
      await frame(); await frame(); await frame();
      await shot('3-leaves-ring-wary');
      // 4: he moves in its light: the hunt (both eyes), then the chase
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[0].s.rail.mood === 'hunting', 200);
      await step(500);
      await shot('4-hunting-chase');
      // 5: on into the moss curtain (x 2700), then still: hidden; it loses him and searches
      await until(() => window.__engine().player.x >= 2700, 200);
      await page.keyboard.up('ArrowRight');
      await until(() => window.__engine().cast.railers[0].s.rail.mood !== 'hunting', 150);
      await step(400);
      await shot('5-hidden-in-curtain');
      // 6: the lantern stops it: woken near the curtain, he runs for the second lantern (x 3500) and stands in its light
      await until(() => window.__engine().cast.railers[0].s.rail.mood === 'asleep', 600);
      await stand(2950, 300);
      await read(() => { const e = window.__engine(); e.cast.noise({ x: 2950, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[0].s.rail.mood === 'hunting', 200);
      await until(() => window.__engine().player.x >= 3440, 200);
      await page.keyboard.up('ArrowRight');
      await step(900);
      await shot('6-lantern-stops-it');
      // 7: the tangle: back by the first lantern (claimed), woken over the leaves, he stops in the open under the chase: the tip, the tangle
      await stand(480, 300);
      await page.keyboard.down('ArrowRight');
      await step(1300);
      await page.keyboard.up('ArrowRight');
      await read(() => { const s = window.__engine().cast.railers[0].s; s.phase = 'rest'; s.asleep = false; });
      const h1 = (await S()).x;
      await stand(Math.round(h1 - 60), 300);
      await read(() => { const e = window.__engine(); e.cast.noise({ x: e.player.x, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[0].s.rail.mood === 'hunting', 200);
      await step(300);
      await page.keyboard.up('ArrowRight');
      const caught = await until(() => !!window.__engine().tangle, 300);
      if (caught) { await step(350); await shot('7-tangle'); }
      // 8: the return: at the last lantern, the hunter asleep at its post
      await until(() => !window.__engine().tangle, 200);
      await step(800);
      await shot('8-return-at-lantern');
      // 9: the edge cues: he stands between the head (off the left edge, in its pulse reach) and the second lantern (off the right edge)
      await read(() => { const e = window.__engine(); e.cast.noise({ x: e.cast.railers[0].s.x, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      const mid = await read(() => { const e = window.__engine(); const s = e.cast.railers[0].s; return Math.round(Math.min(s.x + e.camera.viewportWidth / 2 + 260, 3500 - e.camera.viewportWidth / 2 - 200)); });
      await stand(mid, 1500);
      await shot('9-edge-pulse-and-lantern-glow');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
