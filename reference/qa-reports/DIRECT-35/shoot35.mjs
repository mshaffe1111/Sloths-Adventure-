/**
 * DIRECT-35's stills of 3-5 on the real page (huntedshoot.mjs's harness: a fake clock stepped a frame at a time; walking is the real arrow
 * key), upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-35/shoot35.mjs <out dir> [port] [easy|both]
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
        await page.evaluate(() => window.__play('3-5'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const X = await page.evaluate(async () => (await import('/src/game/direct/level35.ts')).X);
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const heads = () => read(() => window.__engine().cast.railers.map((m) => ({ x: Math.round(m.s.x), mood: m.s.rail.mood, tip: m.s.rail.tip })));
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        const st = await read(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), tangle: !!e.tangle, cam: Math.round(e.camera.x), hp: e.player.hp }; });
        console.log('shot', path.basename(file), JSON.stringify(st), JSON.stringify(await heads()));
      };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      const stand = async (x, settle = 2000) => {
        await read((x) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = 770; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, x);
        await step(settle);
      };
      /** a head asleep at x (its loop kept) */
      const headAt = (i, x) => read(([i, x]) => { const s = window.__engine().cast.railers[i].s; s.x = x; s.phase = 'rest'; s.asleep = true; }, [i, x]);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, railers: e.cast?.railers.length ?? 0, easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-5' || info.railers !== 6) throw new Error('3-5 did not load with its four heads');

      // 1 the warm hollow
      await stand(1900, 4000); await shot('01-warm-hollow');
      // 2 the border and the first lantern, Dot's line
      await stand(X.border - 150, 600); await stand(X.border + 100, 4000); await shot('02-border-lantern');
      // 3 asleep, it drifts over him in the first curtain
      await headAt(0, X.c1 + 120);
      await stand(X.c1 - 200, 600); await stand(X.c1, 3500); await shot('03-asleep-over-curtain');
      // 4 a step on the first crossing's leaves: wary at the spot, its eye-light down; the curtain a step back; Dot's whisper
      await headAt(1, X.leaves4[0][0] + 120);
      await stand(X.leaves4[0][0] - 40, 600);
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[1].s.rail.mood !== 'asleep', 90);
      await page.keyboard.up('ArrowRight');
      await step(1500); await shot('04-wary-at-leaves');
      // 5 the first chase: over beat 5's leaves, both eyes, it comes; the lantern in sight; then safe in its light
      await headAt(2, X.leaves5[0] + 100);
      await stand(X.leaves5[0] - 40, 800);
      await page.keyboard.down('ArrowRight');
      await until(() => window.__engine().cast.railers[2].s.rail.mood === 'hunting', 200);
      await step(600); await shot('05a-first-chase');
      await until((x) => window.__engine().player.x >= x, 300, X.stopsAt - 20);
      await page.keyboard.up('ArrowRight');
      await step(2500); await shot('05b-safe-at-lantern');
      // 6 hollow B
      await stand(X.heart - 150, 2500); await shot('06-hollow-b');
      // 7 the pebble: the pile, the head over the gap, Dot's line
      await stand(X.pile - 200, 600); await stand(X.pile - 60, 3500); await shot('07-pebble-gap');
      // 8 the gallery: it patrols over the curtains; then, hunted, he holds still in a curtain under it
      await headAt(4, X.gallery[4] + 120);
      await stand(X.gallery[3] - 160, 2000); await shot('08a-gallery');
      await stand(X.gallery[4], 600);
      await read(() => { const e = window.__engine(); e.cast.noise({ x: e.player.x + 40, y: 770, t: e.gameTime, r: 520, from: 'thrown' }); });
      await step(1500); await shot('08b-gallery-hidden');
      // 9 the run home: the leaves across the floor, the last lantern in sight
      await stand(X.leaves9[0] - 30, 2000); await shot('09-run-home');
      // 10 it settles behind him; Pokey's line; Dot's reply with the shrine in view; the card
      await headAt(5, X.leaves9[0] - 300);
      await read(() => { const s = window.__engine().cast.railers[5].s; s.asleep = false; s.phase = 'hunt'; s.goalX = s.x; s.look = 0; });
      await stand(X.lanterns[6] + 150, 1500); await shot('10a-it-settles');
      await stand(X.sayPokey + 40, 4000); await shot('10b-pokey-line');
      await stand(X.sayDot - 200, 600); await stand(X.sayDot + 60, 14000); await shot('10c-dot-reply-shrine-in-view');
      await page.keyboard.down('ArrowRight');
      await until(() => !window.__engine() || window.__engine().player.x > 28700, 600);
      await page.keyboard.up('ArrowRight');
      await step(4000); await page.screenshot({ path: path.join(outDir, `11-card-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`) }); console.log('shot 11-card');
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
