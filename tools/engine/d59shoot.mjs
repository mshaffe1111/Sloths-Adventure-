/**
 * Stills of 5-9's rooms (DIRECT-59) on the real page at phone size, 2x, one room at a time:
 *   node tools/engine/d59shoot.mjs <out dir> <view1|empty,...> <upright|sideways> [port] [easy]
 * (w5hshoot.mjs's harness; the level is put on the rooms toy's id until it has its own row.)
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
const [outDir, roomArg = 'view1', shape = 'upright', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5583);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-58';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** each room's scenes, the room alone between a foot and a top (level59.ts `only`): its left side is x 700, its door's floor y 1400 */
const X = 700, Y = 1400;
const breath = (h, t) => h.read((t) => { window.__engine().w5.moon.t = t; }, t);
const state = (h) => () => h.read(() => { const w = window.__engine().w5; return { room: w.rooms?.at, misses: w.rooms?.misses, soft: w.softNow.phase, moon: w.moon ? +w.moon.t.toFixed(1) : undefined }; });
const SCENES = {
  async view1(h) {
    const st = state(h);
    await h.stand(X + 40, Y, 900); await h.shot('7-1-door-shade', st);
    await breath(h, 4.6); await h.step(300); await h.shot('7-2-light', st);
    await h.stand(X + 328, Y - 198, 34); await breath(h, 4.4); await h.step(200); await h.shot('7-3-the-third-petal', st);
  },
  async empty(h) {
    const st = state(h);
    await h.stand(X + 40, Y, 1500); await h.shot('9-1-the-empty-room', st);
    // (the seat takes him only once he has moved by himself: set on it, and one short push)
    await h.stand(X + 206, Y - 34, 400); await h.key('ArrowRight', 100); await h.step(1600);
    if ((await st()).soft !== 'held') throw new Error(`he is not sitting: x ${await h.read(() => window.__engine().player.x)} ${JSON.stringify(await st())}`);
    await h.shot('9-2-he-sits-held', st);
    for (let i = 0; i < 14 && !(await h.read(() => window.__engine().w5.rooms.misses)); i++) { await h.key(i % 2 ? 'ArrowRight' : 'ArrowLeft', 150); await h.step(60); }
    if ((await st()).misses !== 1) throw new Error('no miss was counted');
    await h.step(200); await h.shot('9-3-wiggled-free-back-at-the-door', st);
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }].filter((o) => o.id === shape)) {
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
    const read = (fn, arg) => page.evaluate(fn, arg);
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
    for (const roomId of roomArg.split(',')) {
      await page.evaluate(async ([id, room]) => {
        const { DIRECT_LEVELS } = await import('/src/game/direct/registry.ts');
        const { build59 } = await import('/src/game/direct/level59.ts');
        DIRECT_LEVELS[id] = { id, layouts: [{ normal: build59('normal', [room]).layout, easy: build59('easy', [room]).layout }] };
      }, [toyId, roomId]);
      await page.evaluate((id) => window.__play(id), toyId);
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      const got = await read(() => ({ id: window.__engine()?.currentStage.config.id, room: window.__engine()?.w5?.rooms?.row.rooms.map((r) => r.id).join() }));
      console.log(orient.id, setting, JSON.stringify(got));
      if (got.id !== toyId || got.room !== roomId) throw new Error(`not the room asked for: ${roomId}`);
      // (the stage's intro card has its few seconds first)
      await step(5500);
      await SCENES[roomId](h);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
