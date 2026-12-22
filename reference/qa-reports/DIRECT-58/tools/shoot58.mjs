/**
 * Stills of every beat of 5-8 "Where She Stopped" (DIRECT-58) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-58/tools/shoot58.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
 * (tools/engine/w5bshoot.mjs's harness.)
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir, toyName = 'level', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-8';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-8, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  async level(h) {
    const M = await h.read(async (s) => (await import('/src/game/direct/level58.ts')).MARKS_58[s], setting);
    const D = 400, B = M.beats;
    /** hold the breath: the moon piece's clock put where the FIRST flower is at that moment of it (0 shut), `phase` ahead for another flower */
    const breathe = (t) => h.read((t) => { const m = window.__engine().w5?.moon; if (m) m.t = t; }, t);
    const LIT = setting === 'easy' ? 6 : 4.6;
    const go = async (name, x, y, { walk = 0, wait = 0, at } = {}) => { await h.stand(x, y + D, 300); if (at !== undefined) await breathe(at); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    const x3 = B[3], x4 = B[4];
    const shots = [
      ['1a-rim', async (n) => go(n, 200, 620, { walk: 300 })],
      ['1b-the-chair-stops', async (n) => go(n, 560, 620, { wait: 5200 })],
      ['1c-two-roads', async (n) => go(n, 1180, 760, { walk: 200 })],
      ['1d-bark-steps', async (n) => go(n, 2420, 820, { walk: 100 })],
      ['2a-shut', async (n) => go(n, 4300, 980, { at: 0.3, wait: 300 })],
      ['2b-open', async (n) => go(n, 4300, 980, { at: LIT, wait: 300 })],
      ['3a-arch-light', async (n) => go(n, x3 + 270, 880, { at: LIT, wait: 300 })],
      ['3b-arch-shade', async (n) => go(n, x3 + 270, 880, { at: 0.3, wait: 300 })],
      ['3c-dip-shade', async (n) => go(n, x3 + 1834, 890, { at: 0.3, wait: 300 })],
      ['3d-dip-light', async (n) => go(n, x3 + 1834, 890, { at: LIT, wait: 300 })],
      ['4a-part', async (n) => go(n, x4 + 280, 1010, { at: LIT, wait: 500 })],
      ['4b-low-road', async (n) => go(n, x4 + 560, 1130, { at: LIT, wait: 500 })],
      ['4c-meet', async (n) => go(n, x4 + 1070, 1040, { at: LIT + 2.4, wait: 500 })],
      ['4d-part-again', async (n) => go(n, x4 + 1360, 1040, { at: LIT + 5.4, wait: 500 })],
      ['4e-the-middle-flower', async (n) => go(n, M.middle - 150, 1040, { at: LIT + 3.4, wait: 600 })],
      ['5a-stair-down', async (n) => go(n, B[5] + 300, 1200, { at: LIT, wait: 400 })],
      ['5b-longest-gap', async (n) => go(n, M.steam - 200, 1250, { at: LIT + 4, wait: 400 })],
      ['5c-the-shade', async (n) => go(n, M.stump + 60, 1400, { wait: 500 })],
      ['5d-the-stump-gives', async (n) => go(n, M.stump, 1400, { wait: 2200 })],
      ['5e-stair-up', async (n) => go(n, M.steam + 230, 1180, { at: 0.4 + (setting === 'easy' ? 5.5 : 4.2), wait: 400 })],
      ['5f-three-leaves', async (n) => go(n, B[6] - 200 - 260 - 584 - 90, 1190, { wait: 5200 })],
      ['6a-the-dark-flower', async (n) => go(n, M.dark - 90, 1290, { wait: 400 })],
      ['6b-the-small-light', async (n) => go(n, M.dark + 170, 1290, { wait: 1700 })],
      ['6c-three-steps', async (n) => { await h.step(2600); await h.shot(n); }],
      ['7a-the-wave', async (n) => go(n, B[7] + 290, 1120, { at: LIT, wait: 300 })],
      ['7b-on-the-islet', async (n) => go(n, B[7] + 340 + 754 + 55, 1008, { at: LIT + 3.6, wait: 300 })],
      ['7c-five-leaves', async (n) => go(n, B[7] + 340 + 754 + 110 + 584 + 110 + 584 + 340 + 200, 890, { wait: 5600 })],
      ['7d-the-stair', async (n) => go(n, B[8] - 340 - 584 - 110 - 584 - 110 - 754 - 60, 740, { at: LIT, wait: 300 })],
      ['7e-let-it-go', async (n) => go(n, B[8] - 340 - 584 - 55, 538, { at: 0.3 + 2.2, wait: 300 })],
      ['8a-the-place', async (n) => go(n, M.carving - 230, 395, { walk: 500, wait: 300 })],
      ['8b-the-carving', async (n) => go(n, M.carving + 90, 435, { wait: 900 })],
      ['8c-the-great-flower', async (n) => go(n, M.flower - 170, 380, { wait: 1800 })],
      ['9a-he-looks', async (n) => { await go(n, M.lip - 40, 380, { wait: 200 }); }],
      ['9b-he-turns', async (n) => { await h.key('ArrowRight', 900); await h.shot(n); }],
      ['9c-it-follows', async (n) => { await h.key('ArrowRight', 2400); await h.shot(n); }],
      ['9d-he-stops', async (n) => { await h.step(2500); await h.shot(n); }],
      ['9e-the-stairs', async (n) => { await h.key('ArrowRight', 4200); await h.shot(n); }],
    ];
    for (const [n, f] of shots) if (!only || only.some((o) => n.startsWith(o))) await f(n);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => !process.env.ORIENT || o.id === process.env.ORIENT)) {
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
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        shots++;
        const p = await read(() => { const p = window.__engine().player; return { x: Math.round(p.x), y: Math.round(p.y), g: p.grounded }; });
        console.log('shot', path.basename(file), JSON.stringify(p), state ? JSON.stringify(await state()) : '');
      },
    };
    // (the stage's intro card has its few seconds first; the glide-in replays its stage itself)
    if (toyName !== 'glide') await step(5500);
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
