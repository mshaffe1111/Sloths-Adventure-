/**
 * Stills of WORLD 5'S SOFT GROUND (ENG-W5A; w5Kit.ts SOFT, w5Play.ts; the toy src/game/direct/softHarness.ts, `window.__play('5-82')`) on
 * the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/softshoot.mjs <out dir> [port] [easy|both]
 * (clawshoot.mjs's harness.) Walking over the soft bed (his eyes drooping); sat and held; mid-wiggle; popped off; set down on the bark;
 * on Easy, standing up by himself. Each line: his place, the seat's phase, his droop.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-W5A/pics-stump'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5482);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
/** stumpHarness.ts STUMP_ROW: the first stump */
const R = { low: 900 };
const S = { x: 700 };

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
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      page.on('console', (m) => { if (m.type() === 'error' || /draw|render|frame/i.test(m.text()) && m.type() === 'warning') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
      const T0 = Date.UTC(2026, 11, 21, 20);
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
        await page.evaluate(() => window.__play('5-82'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, stumps: e.w5?.stumpView.spots.length ?? 0, w5: !!e.w5 } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '5-82' || !info.w5) throw new Error('no stump toy');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const where = () => read(() => {
        const e = window.__engine(); const p = e.player; const v = e.w5.stumpView;
        return { px: Math.round(p.x), py: Math.round(p.y), level: +v.spot(0).level.toFixed(2), done: v.spotFull(0), petals: p.flowersCollected ?? null };
      });
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        console.log('shot', path.basename(file), JSON.stringify(await where()));
      };
      const stand = async (x, y, settle = 1600) => {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5.calm(); }, [x, y]);
        await step(settle);
      };
            // (the stage's intro card has its few seconds first)
      await step(5500);
      const out = () => read(() => { const e = window.__engine(); return e.w5.stumpView.spot(0).level; });
      // 1: the first stump and its sparkle, Pokey walking up to it
      await stand(S.x - 260, R.low, 900);
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 20 && (await read((x) => window.__engine().player.x < x, S.x - 120)); i++) await step(100);
      await page.keyboard.up('ArrowRight');
      await step(300);
      await shot('1-stump-sparkle');
      // 2: standing by it, filling (the sparkle grows)
      await stand(S.x - 24, R.low, 100);
      for (let i = 0; i < 20 && (await out()) < 0.5; i++) await step(50);
      await shot('2-standing-by-it');
      // 3: the petal popping out
      for (let i = 0; i < 30 && (await out()) < 1; i++) await step(50);
      await step(220);
      await shot('3-petal-pops-out');
      // 4: down at his paws, picked
      await step(500);
      await shot('4-petal-picked');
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
