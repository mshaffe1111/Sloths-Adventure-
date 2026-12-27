/**
 * Stills of THE STONES WITH A FACE (ENG-W7FACE; direct/faceHarness.ts) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/faceshoot.mjs <out dir> <scene: one|two|three> [port] [easy]
 * (w5hshoot.mjs's harness.) Each shot's line: his place and every stone's state.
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
const [outDir, toyName = 'one', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5583);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '7-80';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

const state = (h) => () => h.read(() => {
  const e = window.__engine(), f = e.pieces.find((q) => q.kind === 'face');
  return { stones: f.runs.map((r) => `${r.phase} ${r.t.toFixed(2)} up ${Math.round(r.up)}`), view: [Math.round(e.camera.x), Math.round(e.camera.y)], zoom: +e.zoom.toFixed(3) };
});
/** run until stone `i` is in `phase` (and `t` s into it) */
const till = async (h, i, phase, t = 0, cap = 8000) => {
  for (let k = 0; k < cap / 34; k++) {
    if (await h.read(([i, p, t]) => { const r = window.__engine().pieces.find((q) => q.kind === 'face').runs[i]; return r.phase === p && r.t >= t; }, [i, phase, t])) return;
    await h.step(34);
  }
  throw new Error(`stone ${i} never ${phase}`);
};
const SCENES = {
  async one(h) {
    const st = state(h);
    await h.stand(470, 1000, 1500);
    await h.shot('1a-shut', st);
    await h.page.keyboard.down('ArrowRight');
    await till(h, 0, 'breath');
    await h.shot('1b-heard', st);
    await till(h, 0, 'breath', 0.5);
    await h.page.keyboard.up('ArrowRight');
    await till(h, 0, 'breath', 0.9);
    await h.shot('1c-breath', st);
    await till(h, 0, 'move', 0.4);
    await h.shot('1d-moving', st);
    await till(h, 0, 'move', 1.4);
    await h.shot('1e-moving-high', st);
    await till(h, 0, 'rest', 0.5);
    await h.shot('1f-rest', st);
    await h.page.keyboard.down('ArrowRight');
    await h.step(500);
    await h.page.keyboard.up('ArrowRight');
    await till(h, 0, 'back', 0.6);
    await h.shot('1g-going-back', st);
  },
  async two(h) {
    const st = state(h), kb = h.page.keyboard, on = () => h.read(() => window.__engine().standingOnId === window.__engine().pieces.find((q) => q.kind === 'face').rows[1].stone);
    await h.stand(1360, 1000, 1500);
    await h.shot('2a-shut', st);
    await kb.down('ArrowRight');
    await till(h, 1, 'breath');
    await kb.up('ArrowRight');
    await h.step(34);
    await h.shot('2b-heard-both', st);
    await kb.down('ArrowRight');
    await h.step(120);
    await kb.down('ArrowUp');
    await h.step(200);
    await kb.up('ArrowUp');
    await till(h, 1, 'breath', 0.8);
    await h.shot('2c-breath-hopping', st);
    for (let i = 0; i < 60 && !(await on()); i++) await h.step(34);
    await kb.up('ArrowRight');
    await till(h, 1, 'move', 0.5);
    await h.shot('2d-moving', st);
    await till(h, 1, 'rest', 0.3);
    await h.shot('2e-rest', st);
    // trodden on without asking: it looks back at the one he should ask
    await till(h, 1, 'shut', 0, 20000);
    await h.stand(1668, 1000, 200);
    await kb.down('ArrowRight');
    for (let i = 0; i < 60 && !(await h.read(() => window.__engine().pieces.find((q) => q.kind === 'face').runs[1].peek > 0)); i++) await h.step(34);
    await kb.up('ArrowRight');
    await h.step(350);
    await h.shot('2f-peek-back', st);
  },
  async three(h) {
    const st = state(h), kb = h.page.keyboard;
    await h.stand(2480, 1000, 1500);
    await h.shot('3a-shut', st);
    await kb.down('ArrowRight');
    await till(h, 2, 'breath');
    await h.step(34);
    await h.shot('3b-A-heard', st);
    await kb.down('ArrowUp');
    await h.step(200);
    for (let i = 0; i < 30 && (await h.read(() => window.__engine().player.x)) < 2712; i++) await h.step(34);
    await kb.up('ArrowUp');
    await kb.up('ArrowRight');
    await till(h, 3, 'breath');
    await h.step(34);
    await h.shot('3c-B-heard', st);
    await kb.down('ArrowRight');
    for (let i = 0; i < 40 && (await h.read(() => window.__engine().player.x)) < 2848; i++) await h.step(34);
    await kb.up('ArrowRight');
    await till(h, 2, 'move', 0.7);
    await h.shot('3d-A-moving', st);
    await till(h, 2, 'rest', 0.05);
    await h.shot('3e-A-up-B-coming', st);
    for (let i = 0; i < 60 && (await h.read(() => window.__engine().pieces.find((q) => q.kind === 'face').runs[3].up)) < 200; i++) await h.step(34);
    await h.shot('3f-B-level', st);
    await kb.down('ArrowRight');
    for (let i = 0; i < 40 && (await h.read(() => window.__engine().player.x)) < 2965; i++) await h.step(34);
    await kb.up('ArrowRight');
    await till(h, 3, 'rest', 0.3);
    await h.shot('3g-B-up', st);
    // back at the start of it: come down on a sleeping B, it asks nothing
    await h.read(() => { const e = window.__engine(); e.pieces.find((q) => q.kind === 'face').respawn(e.pieceHost); });
    await h.stand(2740, 940, 1400);
    await h.shot('3h-B-asleep-under-him', st);
  },
};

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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${orient.id} console: ${m.text().slice(0, 300)}`); });
    const T0 = Date.UTC(2026, 11, 21, 22);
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
      await page.evaluate((id) => window.__play(id), toyId);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const read = (fn, arg) => page.evaluate(fn, arg);
    const stage = await read(() => window.__engine()?.currentStage.config.id);
    console.log(orient.id, setting, stage);
    if (stage !== toyId) throw new Error(`no toy ${toyId}`);
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const h = {
      page, read, step,
      async stand(x, y, settle = 1200) {
        await read(([x, y]) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, facing: 1, invincibleTimer: 0 }); e.lives = 9; e.w5?.calm(); }, [x, y]);
        await step(settle);
      },
      async key(k, ms) { await page.keyboard.down(k); await step(ms); await page.keyboard.up(k); },
      async shot(name, state) {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first)
    await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
