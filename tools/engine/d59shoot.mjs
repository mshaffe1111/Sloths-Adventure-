/**
 * Stills of 5-9's rooms (DIRECT-59) on the real page at phone size, 2x, one room at a time:
 *   node tools/engine/d59shoot.mjs <out dir> <all|rooms|a scene's name,...> <upright|sideways> [port] [easy]
 * (w5hshoot.mjs's harness.)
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
const [outDir, roomArg = 'all', shape = 'upright', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5583);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-9';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** the whole level (level59.ts); a scene stands him at a place, by its x and its height over the foot, and waits; then holds its keys, if any */
const state = (h) => () => h.read(() => { const w = window.__engine().w5; return { room: w.rooms?.at, misses: w.rooms?.misses, soft: w.softNow.phase }; });
/** every room once, for looking at the look (scene `rooms`): from its door in, or where its own thing shows best */
const PILLARS = [['pillar-1-by-the-vine', 1370, 1610, 900], ['pillar-2-over-room-6', 1900, 1945, 900], ['pillar-3-frame-1821', 2040, 1636, 900], ['pillar-3b-room-8', 5122, 2727, 900], ['pillar-3c-room-4-door', 2230, 1296, 900], ['pillar-3d-room-10-door', 4130, 2467, 900], ['pillar-4-the-last-table', 6190, 3825, 900]];
const LOOK = [
  ['room-01-seating', 1348, 105, 6500], ['room-02-cakes', 1480, 325, 900], ['room-03-a-tune', 2222, 640, 2600], ['room-04-when-the-light-goes', 2618, 1070, 900], ['room-05-under-the-cloth', 2170, 1270, 2400],
  ['room-06-thirsty', 1795, 1610, 2300], ['room-07-one-petal', 2232, 1945, 4300], ['room-08-two-flowers', 5122, 2727, 4600], ['room-09-the-empty-room', 3322, 2231, 900], ['room-10-his-round', 3760, 2231, 3000],
  ['the-golden-post', 4440, 2507, 900], ['room-11-the-same-room', 4682, 2507, 900], ['room-12-the-last-room', 5740, 3185, 3000], ['room-13-and-the-leap', 6710, 3505, 3600], ['the-menu', 200, 0, 1500], ['the-last-table', 6190, 3825, 900], ['the-last-table-set', 6350, 3825, 11000],
];
/** (everything past the turn stands TURN over what WELL says, level59.ts) */
const T = 110;
const SCENES = [
  ['01-foot', 250, 0, 900], ['02-seating', 1035, 105, 900], ['02-seating-the-chair-came', 1348, 105, 6500], ['03-cakes', 1480, 325, 900], ['04-tune', 2222, 640, 2600],
  ['05-the-turn', 2700, 840, 900], ['05-the-turn-back', 3600, 960 + T, 900], ['06-answer', 2618, 960 + T, 900], ['06-answer-dark', 2618, 960 + T, 5200], ['07-cloth', 2168, 1160 + T, 900], ['07-cloth-under', 2100, 1160 + T, 300, ['ArrowLeft', 'ArrowDown'], 1500],
  ['08-the-vine', 1690, 1160 + T, 900], ['08-the-vine-top', 1370, 1500 + T, 900],
  ['09-thirsty', 1795, 1500 + T, 2300], ['09-thirsty-ledge', 2165, 1730 + T, 900], ['10-floor-above', 1900, 1835 + T, 900], ['11-view1', 2232, 1835 + T, 4300], ['12-leap-learned', 2700, 2061 + T, 5000],
  ['13-empty', 3322, 2121 + T, 900], ['14-round', 3760, 2121 + T, 2100], ['14-round-tipping', 3760, 2121 + T, 3000], ['14-golden-post', 4240, 2357 + T, 900], ['15-same', 4682, 2397 + T, 900], ['16-view2', 5122, 2617 + T, 3600], ['16-before-the-last', 5620, 2843 + T, 900], ['17-last', 5722, 2843 + T, 2600], ['17-last-shelf', 5740, 3075 + T, 3000], ['17-last-landing', 6210, 3195 + T, 900],
  ['18-answered', 6355, 3195 + T, 2600], ['18-answered-the-leap', 6710, 3395 + T, 900], ['18-answered-the-light', 6710, 3395 + T, 3600], ['19-table-end', 6730, 3715 + T, 900],
];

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
    await page.evaluate((id) => window.__play(id), toyId);
    for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
    const got = await read(() => ({ id: window.__engine()?.currentStage.config.id, rooms: window.__engine()?.w5?.rooms?.row.rooms.length }));
    console.log(orient.id, setting, JSON.stringify(got));
    if (got.id !== toyId || got.rooms !== 13) throw new Error('not the level');
    // (the stage's intro card has its few seconds first)
    await step(5500);
    // (the floors as laid: a chair's ledge is lower on Easy, and all after it)
    const { floors, FOOT } = await page.evaluate(async (easy) => { const m = await import('/src/game/direct/level59.ts'); return { FOOT: m.WELL.foot, floors: m.build59(easy ? 'easy' : 'normal').layout.beats.flatMap((b) => b.floors ?? []) }; }, setting === 'easy');
    for (const [name, x, up, wait, keys, ms] of roomArg === 'rooms' ? LOOK : [...SCENES, ...LOOK, ...PILLARS]) {
      if (!['all', 'rooms'].includes(roomArg) && !roomArg.split(',').includes(name)) continue;
      // (within 80 px of where the scene says, or the scene is wrong)
      const y = floors.filter((f) => x >= f.x0 + 4 && x <= f.x1 - 4).map((f) => f.y).sort((a, b) => Math.abs(a - (FOOT - up)) - Math.abs(b - (FOOT - up)))[0];
      if (!(Math.abs(y - (FOOT - up)) <= 80)) throw new Error(`${name}: no floor near ${x}, ${up} up`);
      await h.stand(x, y, wait);
      for (const k of keys ?? []) await page.keyboard.down(k);
      if (keys) await step(ms);
      await h.shot(name, state(h));
      for (const k of keys ?? []) await page.keyboard.up(k);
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
