/**
 * Stills of THE COURT'S WALL (ENG-W6MUD; direct/courtHarness.ts) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/courtshoot.mjs <out dir> <scene: stay|leave|call> [port] [easy]
 * (faceshoot.mjs's harness.) Each shot's line: his place and how far out every chair is.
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
const [outDir, toyName = 'stay', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5587);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '7-85';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

const state = (h) => () => h.read(() => {
  const e = window.__engine(), c = e.pieces.find((q) => q.kind === 'court');
  return { walls: c.runs.map((r) => r.chairs.map((q) => (q.out ? q.out.toFixed(1) : q.come !== null ? 'eyes' : '-')).join(' ')), view: [Math.round(e.camera.x), Math.round(e.camera.y)], zoom: +e.zoom.toFixed(3) };
});
/** his order, handed over as the carving does it (pieces/picturePiece.ts handOut) */
const hand = (h, cols) => h.read((q) => window.__engine().pieceHost.handOut(q.map((c) => ({ x: c * 2, y: 0 })), { rect: () => ({ x: 0, y: 0, w: 1, h: 1 }), draw() {}, round: '', dim: 0 }), cols);
const on = async (h, w, k, settle) => { const p = await h.read(([w, k]) => { const e = window.__engine(), c = e.pieces.find((q) => q.kind === 'court'), s = e.currentStage.platforms.find((q) => q.id === c.rows[w].seats[k]); return [s.x + s.width / 2, s.y]; }, [w, k]); await h.stand(p[0], p[1], settle); };
const ORDER = [2, 1, 3, 0, 4];
const SCENES = {
  async stay(h) {
    const st = state(h);
    // (just out of the carving's reach, beside it)
    await h.stand(714, 2100, 1500);
    await h.shot('1a-the-court-shut', st);
    await hand(h, ORDER);
    await h.step(1200);
    await h.shot('1b-their-eyes-open', st);
    await h.step(1300);
    await h.shot('1c-sliding-out', st);
    await h.step(1500);
    await h.shot('1d-five-chairs-in-his-order', st);
    await on(h, 0, 0, 700);
    await h.shot('1e-on-the-first', st);
    await on(h, 0, 2, 900);
    await h.shot('1f-on-the-third', st);
    await on(h, 0, 4, 900);
    await h.shot('1g-on-the-fifth', st);
  },
  async leave(h) {
    const st = state(h);
    await hand(h, ORDER);
    await h.step(300);
    await h.stand(1700, 1720, 1500);
    await h.shot('2a-over-the-channel', st);
    await on(h, 1, 0, 1200);
    await on(h, 1, 1, 1100);
    await h.shot('2b-the-first-has-gone', st);
  },
  async call(h) {
    const st = state(h);
    await hand(h, ORDER);
    await h.step(300);
    await h.stand(2600, 1360, 1500);
    await h.shot('3a-only-two-are-out', st);
    await on(h, 2, 0, 1000);
    await h.shot('3b-he-treads-the-third-opens-its-eyes', st);
    await h.step(950);
    await h.shot('3c-the-third-comes-as-his-goes', st);
    await on(h, 2, 1, 2100);
    await on(h, 2, 2, 2100);
    await on(h, 2, 3, 1500);
    await h.shot('3d-near-the-sill', st);
    await h.step(700);
    await on(h, 2, 5, 1200);
    await h.shot('3e-the-second-flight', st);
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
