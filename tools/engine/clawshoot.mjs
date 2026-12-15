/**
 * Stills of DOT ON HIS CLAW and the claw pitch's pieces (ENG-41A P3, P5; src/game/direct/clawHarness.ts, `window.__play('4-82')`) on the
 * real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/clawshoot.mjs <out dir> [port] [easy|both]
 * (panelshoot.mjs's harness.) Dot at his paw on the ground, up the vine and on the root; the tug at the first loose rock as its shadow
 * shows; waiting under the overhang as the rock falls; the crumbling shelf; the hop gap's catch floor. Each line: his and Dot's places.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-41A/pics-claw'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5402);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const R = { low: 900, ledge: 700, vine: 676, rock: 1250, tugAt: 1060, overhang: 1510, pit: [1700, 2300], gap: 2755, crumble: 3550 };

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
      // (a draw that throws is caught by the engine's frame guard and logged, never a page error: read the console too)
      page.on('console', (m) => { if (m.type() === 'error' || /draw|render|frame/i.test(m.text()) && m.type() === 'warning') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
      const T0 = Date.UTC(2026, 11, 12, 20);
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
        await page.evaluate(() => window.__play('4-82'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const read = (fn, arg) => page.evaluate(fn, arg);
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, claw: e.pieces.some((p) => p.kind === 'claw') } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '4-82' || !info.claw) throw new Error('no claw toy');
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const where = () => read(() => {
        const e = window.__engine(); const p = e.player; const c = e.pieces.find((q) => q.kind === 'claw').st; const z = e.zoom || 1;
        
        return { px: Math.round(p.x), py: Math.round(p.y), climbing: p.climbing, hanging: !!p.hanging, dot: { x: Math.round(c.x), y: Math.round(c.y), on: c.on, tug: !!c.tug, scr: { x: Math.round((c.x - e.camera.x) * z), y: Math.round((c.y - e.camera.y) * z) } }, guideDotShown: document.querySelector('.dg-dot')?.classList.contains('on') ?? null };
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
      // (the stage's intro card has its few seconds first)
      await step(5500);
      // 1: on the ground, Dot at his paw
      await stand(420, R.low);
      await shot('1-ground');
      // 2: up the vine
      await stand(R.vine - 80, R.low, 1000);
      await walk('ArrowRight', () => window.__engine().player.x >= 660, 30);
      await page.keyboard.down('ArrowUp');
      for (let i = 0; i < 30 && (await read(() => window.__engine().player.y > 790)); i++) await step(100);
      await shot('2-vine');
      await page.keyboard.up('ArrowUp');
      // 3: the tug at the first loose rock, as its shadow warns (the rock's cycle set so its warning shows as he gets there)
      await stand(R.tugAt - 160, R.ledge, 1200);
      await read((rx) => { const e = window.__engine(); const r = e.proto.w4.rocks.find((q) => q.x === rx); const fallT = (r.land - r.top) / 620; const warnAt = r.every - r.warn - fallT - 0.5; r.offset = ((e.gameTime + 1.2 - warnAt) % r.every + r.every) % r.every; }, R.rock);
      await walk('ArrowRight', () => !!window.__engine().pieces.find((q) => q.kind === 'claw').st.tug, 40);
      await step(400);
      await shot('3-tug-at-the-rock');
      // 4: under the overhang as the rock falls
      await stand(R.overhang, R.ledge, 600);
      for (let i = 0; i < 80 && (await read((rx) => { const e = window.__engine(); const r = e.proto.w4.rocks.find((q) => q.x === rx); const ph = (() => { const fallT = (r.land - r.top) / 620; const warnAt = r.every - r.warn - fallT - 0.5; const s = (((e.gameTime - r.offset) % r.every) + r.every) % r.every; return s < warnAt ? 'idle' : s < warnAt + r.warn ? 'warn' : s < warnAt + r.warn + fallT ? 'fall' : 'shatter'; })(); return ph !== 'fall'; }, R.rock)); i++) await step(100);
      await step(150);
      await shot('4-under-the-overhang');
      // 5: creeping on the root over the pit, under the cut ledge's lip: hung on the root a little way out (as the engine's own grab
      //    sets him: engine.ts, the rope's hang), then the real right key creeps him along it
      await read((px) => {
        const e = window.__engine(); const p = e.player; const r = e.ropes.find((q) => q.look === 'root');
        e.ropeId = r.id; e.ropeGrace = 0.25;
        Object.assign(p, { x: px, y: r.y + 86, vx: 0, vy: 0, grounded: false, climbing: false, hanging: true, isVineSwinging: false, facing: 1, invincibleTimer: 0 });
      }, R.pit[0] + 120);
      await step(1200);
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 20; i++) await step(100);
      await page.keyboard.up('ArrowRight');
      await step(300);
      await shot('5-root-creep');
      // 6: the crumbling shelf, from its near lip
      await stand(R.crumble - 140, R.ledge, 1400);
      await shot('6-crumble-shelf');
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
