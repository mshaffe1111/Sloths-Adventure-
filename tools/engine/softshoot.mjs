/**
 * Stills of WORLD 5'S SOFT GROUND (ENG-W5A; w5Kit.ts SOFT, w5Play.ts; the toy src/game/direct/softHarness.ts, `window.__play('5-81')`) on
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-W5A/pics-soft'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5481);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
/** softHarness.ts SOFT_ROW */
const R = { low: 900, bed: [800, 1150] };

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
        await page.evaluate(() => window.__play('5-81'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, soft: e.platforms.filter((q) => q.soft).length, w5: !!e.w5 } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '5-81' || !info.soft || !info.w5) throw new Error('no soft toy');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const where = () => read(() => {
        const e = window.__engine(); const p = e.player; const s = e.w5.softNow;
        return { px: Math.round(p.x), py: Math.round(p.y), phase: s.phase, t: +s.t.toFixed(2), droop: +s.droop.toFixed(2), sleepy: p.sleepy ?? null, silk: +e.w5.silk.toFixed(2) };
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
      const phase = () => read(() => window.__engine().w5.softNow.phase);
      // (the stage's intro card has its few seconds first)
      await step(5500);
      // 1: walking over the soft bed, his eyes drooping (the thumb held right the whole way)
      await stand(R.bed[0] - 260, R.low, 1200);
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 40 && (await read((x) => window.__engine().player.x < x, R.bed[0] + 200)); i++) await step(100);
      await shot('1-walking-on-soft');
      await page.keyboard.up('ArrowRight');
      // 2: stopped on it: he sits, and is held
      await stand(R.bed[0] + 120, R.low, 200);
      await page.keyboard.down('ArrowRight'); await step(200); await page.keyboard.up('ArrowRight');
      for (let i = 0; i < 30 && (await phase()) !== 'held'; i++) await step(100);
      await step(500);
      await shot('2-sat-and-held');
      if (setting === 'easy') {
        // 3 (Easy): no thumb at all: he stands up by himself
        for (let i = 0; i < 40 && (await phase()) !== 'pop'; i++) await step(100);
        await step(150);
        await shot('3-easy-stands-up');
        for (let i = 0; i < 20 && (await phase()) !== 'free'; i++) await step(100);
        await step(300);
        await shot('4-easy-set-down');
      } else {
        // 3: mid-wiggle (a slide left, then right)
        await page.keyboard.down('ArrowLeft'); await step(200); await page.keyboard.up('ArrowLeft');
        await page.keyboard.down('ArrowRight'); await step(100);
        await shot('3-mid-wiggle');
        await page.keyboard.up('ArrowRight');
        // 4: two more slides, and he pops off the way he came
        for (let k = 0; k < 6 && (await phase()) === 'held'; k++) { const key = k % 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(key); await step(200); await page.keyboard.up(key); }
        for (let i = 0; i < 6 && (await phase()) !== 'pop'; i++) await step(50);
        await step(150);
        await shot('4-popped-off');
        for (let i = 0; i < 20 && (await phase()) !== 'free'; i++) await step(100);
        await step(400);
        await shot('5-set-down-on-bark');
      }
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
