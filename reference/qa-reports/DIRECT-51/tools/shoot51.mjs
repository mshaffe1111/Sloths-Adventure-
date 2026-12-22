/**
 * Stills of every beat of 5-1 "Don't Sit" (DIRECT-51) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-51/tools/shoot51.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const toyId = '5-1';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-1, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  async level(h) {
    const L = await h.read(async (s) => (await import('/src/game/direct/level51.ts')).LEVEL_51.layouts[0][s], setting);
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    const y = (n) => beat(n).floors[0].y;
    const go = async (name, x, fy, walk = 300, wait = 0) => { await h.stand(x, fy, 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    const shots = [
      ['01-landed', async (n) => go(n, 420, y('1 '), 0, 300)],
      ['02-tree', async (n) => go(n, beat('2').carvings[0].x - 420, y('1 '), 300, 700)],
      ['02-tree-beside', async (n) => go(n, beat('2').carvings[0].x - 170, y('2'), 0, 700)],
      ['02b-orchids', async (n) => go(n, beat('2').shyOrchids[0].x - 330, y('2'), 900, 300)],
      ['03a-hops', async (n) => go(n, beat('3a').props[0].x - 200, y('3a'), 200)],
      ['03b-step', async (n) => go(n, beat('3b the first').props[0].x - 220, y('3b the first'), 200)],
      ['03b-step-pot', async (n) => go(n, beat('3b the second').props[0].x - 220, y('3b the second'), 200)],
      ['03c-rug', async (n) => go(n, beat('3c').props[0].x - 200, y('3c'), 200)],
      ['04-stump', async (n) => go(n, beat('4 ').stumps[0].x - 150, y('4 '), 500, 400)],
      ['04-stump-out', async (n) => go(n, beat('4 ').stumps[0].x - 30, y('4 '), 0, 900)],
      ['04b-vine', async (n) => go(n, beat('4b').climbs[0].x - 150, y('4b'), 200)],
      ['04b-ledge', async (n) => go(n, beat('4b').stumps[0].x - 40, beat('4b').stumps[0].floor, 0, 900)],
      ['04c-climb', async (n) => go(n, beat('4c').climbs[0].x - 200, y('4c'), 200)],
      ['04d-bough', async (n) => go(n, beat('4d').x0 + 400, y('4d'), 300)],
      ['05-hollow', async (n) => go(n, beat('5').x0 + 500, y('5'), 100)],
      ['05-bed', async (n) => go(n, beat('5').softBeds[0].x - 60, beat('5').softBeds[0].floor - 36, 0, 250)],
      ['06-pond', async (n) => go(n, beat('6 the pond').x0 - 150, y('6 the bank'), 200)],
      ['06c-pond', async (n) => go(n, beat('6c').x0 - 150, y('6b'), 150)],
      ['06d-bank', async (n) => go(n, beat('6d').x0 + 200, y('6d'), 200)],
      ['07-trolley', async (n) => go(n, beat('7 ').trolleys[0].x0 - 120, y('7 '), 0, 7000)],
      ['07b-two', async (n) => go(n, beat('7b').trolleys[0].x0 - 200, y('7b'), 0, 5000)],
      ['07c-two', async (n) => go(n, beat('7c').trolleys[0].x0 - 200, y('7c'), 0, 5000)],
      ['08-dusk', async (n) => go(n, beat('8 ').firefly.x - 60, y('8 '), 400, 1500)],
      ['08b-hops', async (n) => go(n, beat('8b').props[0].x - 180, y('8b'), 150)],
      ['08c-sparkle', async (n) => go(n, beat('8c').x0 + 380, y('8c'), 200)],
      ['08c-ledge', async (n) => go(n, beat('8c').stumps[0].x - 60, beat('8c').stumps[0].floor, 0, 300)],
      ['09-table', async (n) => go(n, beat('9').x0 + 700, y('9'), 300, 300)],
      ['09-end', async (n) => go(n, L.exit.x - 90, L.exit.floor, 0, 200)],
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
