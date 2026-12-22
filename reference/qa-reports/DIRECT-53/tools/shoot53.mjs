/**
 * Stills of every beat of 5-3 "Not One Crumb" (DIRECT-53) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   ORIENT=upright|sideways ONLY=02,04 node reference/qa-reports/DIRECT-53/tools/shoot53.mjs <out dir> level <port> [easy]
 * (tools/engine/w5dshoot.mjs's harness.) A vite already up on the port is used and left running.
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
const [outDir, toyName = 'jelly', portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5483);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '5-3';

// (a server already up on the port is used and left running: several toys shoot from one at the same time)
const up = await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false);
const vite = up ? null : spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite?.stdout.on('data', (d) => (vout += d));
vite?.stderr.on('data', (d) => (vout += d));
for (let i = 0; !up && i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat, in order: he is stood a little before it and walks on; places read from the level's own layout */
const until = async (h, keys, fn, arg, n = 120) => {
  for (const k of keys) await h.page.keyboard.down(k);
  let i = 0;
  for (; i < n && !(await h.read(fn, arg)); i++) { await h.page.clock.runFor(34); await sleep(8); }
  for (const k of keys) await h.page.keyboard.up(k);
  return i;
};
const SCENES = {
  async level(h) {
    const L = await h.read(async (s) => (await import('/src/game/direct/level53.ts')).LEVEL_53.layouts[0][s], setting);
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    /** the road's height at x: the highest cloth, floor or slide under it */
    const y = (x) => Math.min(...L.beats.flatMap((b) => [...(b.cloths ?? []), ...(b.floors ?? [])]).filter((q) => x >= q.x0 && x <= q.x1).map((q) => q.y));
    const go = async (name, x, walk = 250, wait = 0, fy = y(x)) => { await h.stand(x, fy, 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const D = (n) => beat(n).cookieDrops[0];
    /** LET IT BREAK, frame by frame */
    const drop = async (name, n) => {
      const d = D(n), c = d.x0 + 73;
      await go(`${name}a-the-cliff`, d.x0 - 120, 0, 900);
      await h.stand(c, d.y - 4, 600); await h.shot(`${name}b-he-stands`);
      await until(h, [], (v) => window.__engine().player.y > v + 40, d.y); await h.shot(`${name}c-it-breaks`);
      await until(h, [], () => window.__engine().player.vy < -900); await h.page.clock.runFor(68); await h.shot(`${name}d-thrown`);
      await until(h, [], (v) => window.__engine().player.y < v - 20, d.cliff); await h.shot(`${name}e-over`);
      await until(h, [], () => window.__engine().player.grounded); await h.step(250); await h.shot(`${name}f-the-top`);
    };
    const shots = [
      ['01-tree', async (n) => go(n, 220, 300, 900)],
      ['01b-vine', async (n) => go(n, 780, 150)],
      ['02a-first-look', async (n) => go(n, beat('2a').x0 + 30, 350, 700)],
      ['02a-card', async (n) => go(n, beat('2a').tables[0].x - 130, 100, 900)],
      ['02b-sniff', async (n) => { const q = beat('2b').sniffs[0]; await h.stand(q.x - 110, q.floor, 300); await until(h, ['ArrowRight'], () => (window.__engine().w5.feast.sniffing?.t ?? 0) > 0.6, undefined, 60); await h.shot(n); await h.step(500); await h.shot(`${n}-line`); }],
      ['02b-sugar', async (n) => go(n, beat('2b').cubes[0].x - 170, 200)],
      ['02d-hollow', async (n) => go(n, beat('2d').x0 - 60, 100)],
      ['02d-snail', async (n) => go(n, beat('2d').finds[0].x - 130, 0, 200, beat('2d').finds[0].floor)],
      ['03a-hill', async (n) => go(n, beat('3a').x0 + 180, 200)],
      ['03b-jelly', async (n) => go(n, beat('3b').x0 - 190, 0, 900)],
      ['03d-three', async (n) => go(n, beat('3d').x0 - 110, 0, 300)],
      ['03f-valley', async (n) => go(n, beat('3f').x0 - 100, 0, 300)],
      ['04b-cookie', async (n) => go(n, beat('4b').x0 - 170, 0, 900)],
      ['04d-four', async (n) => go(n, beat('4d').x0 - 100, 0, 300)],
      ['04d-under', async (n) => go(n, beat('4d').x0 + 280, 0, 200, beat('4d').cloths[0].y)],
      ['04f-over-jelly', async (n) => go(n, beat('4f').x0 - 80, 0, 300)],
      ['04f-accident', async (n) => { const c = beat('4f').cookies[0]; await h.stand(c.x0 + 65, c.y - 4, 700); await until(h, [], (v) => window.__engine().player.y > v + 60, c.y); await until(h, [], () => window.__engine().player.vy < -300); await until(h, [], () => window.__engine().player.vy > -150); await h.shot(n); }],
      ['04g-down', async (n) => go(n, beat('4g').x0 + 220, 200)],
      ['05a-shell', async (n) => go(n, beat('5a the').beetles[0].x - 190, 0, 900)],
      ['05a-shells-drop', async (n) => go(n, beat('5a shells').x0 - 90, 0, 300)],
      ['05b-shell', async (n) => go(n, beat('5b').beetles[0].x - 180, 100, 300, beat('5b').cloths[0].y)],
      ['05b-cream', async (n) => go(n, beat('5b').cream[0].x0 - 60, 0, 300, beat('5b').cloths[0].y)],
      ['05b-brave', async (n) => go(n, beat('5b').floors[0].x1 - 60, 0, 300, beat('5b').floors[0].y)],
      ['05b-brave-find', async (n) => go(n, beat('5b the far').stumps[0].x - 60, 0, 300, beat('5b the far').floors[0].y)],
      ['05c-slices', async (n) => go(n, beat('5c').x0 - 90, 0, 300)],
      ['06b-hollow', async (n) => go(n, beat('6b').x0 - 60, 0, 300)],
      ['06b-stump', async (n) => go(n, beat('6b').stumps[0].x - 30, 0, 900, beat('6b').stumps[0].floor)],
      ['06d-stairs', async (n) => go(n, beat('6d').x0 - 90, 0, 300)],
      ['06g-two-jumps', async (n) => go(n, beat('6g two').x0 - 90, 0, 300)],
      ['07b', async (n) => drop(n, '7b')],
      ['07d', async (n) => drop(n, '7d')],
      ['07e-top', async (n) => go(n, beat('7e').x0 + 260, 200, 300)],
      ['07f-cookie-run', async (n) => go(n, beat('7f three').x0 - 90, 0, 300)],
      ['07g-plate', async (n) => go(n, beat('7g and').x0 - 90, 0, 300)],
      ['08a-short-cake', async (n) => go(n, beat('8a').x0 - 130, 0, 300)],
      ['08d-shells', async (n) => go(n, beat('8d').x0 - 90, 0, 300)],
      ['08e-climb', async (n) => go(n, beat('8e the').cream[0].x0 - 90, 0, 300)],
      ['08e-two-shells', async (n) => go(n, beat('8e two').x0 - 60, 0, 300)],
      ['08e-three-cookies', async (n) => go(n, beat('8e three').x0 - 90, 0, 300)],
      ['08f', async (n) => drop(n, '8f')],
      ['08g-flag', async (n) => go(n, beat('8g').x0 + 120, 0, 300)],
      ['08i-crux-cookies', async (n) => go(n, beat('8i four').x0 - 60, 0, 300)],
      ['08i-crux-on-them', async (n) => { const b = beat('8i four'); const q = b.cookies[0]; await go(n, q.x0 + (setting === 'easy' ? 60 : 350), 0, 100, q.y); }],
      ['08i-ledge', async (n) => go(n, beat('8i a ledge').x0 + 100, 0, 300)],
      ['08i-steps', async (n) => { const q = beat('8i up').cloths[0]; await go(n, setting === 'easy' ? q.x1 + 30 : q.x0 + 60, 0, 300); }],
      ['08k-top', async (n) => go(n, beat('8k').x0 + 60, 0, 300)],
      ['09a-icing', async (n) => { const p = beat('9a').icing[0].pts; await h.stand(p[0].x - 60, p[0].y, 400); await until(h, ['ArrowRight'], (x) => window.__engine().player.x > x, (p[0].x + p[1].x) / 2); await h.shot(n); }],
      ['09b-edge', async (n) => go(n, beat('9b').x1 - 150, 100)],
      ['09c-ribbon', async (n) => { const r = beat('9c').ribbons[0]; await h.stand(r.x - 30, r.top, 200); await h.read((r) => { const e = window.__engine(), p = e.player, v = e.vines.find((q) => Math.abs(q.x - r.x) < 2); Object.assign(p, { x: r.x, y: r.top + 220, vx: 0, vy: 0, grounded: false, climbing: true, climbingVineId: v?.id }); }, r); await h.step(600); await h.shot(n); }],
      ['09d-end', async (n) => go(n, L.exit.x - 520, 300, 700, L.exit.floor)],
    ];
    const only = process.env.ONLY?.split(',');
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
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    // (ORIENT=upright or sideways: that one only, so the two can shoot at the same time from one server)
    if (process.env.ORIENT && process.env.ORIENT !== orient.id) continue;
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
    // (the stage's intro card has its few seconds first)
    await step(5500);
    await SCENES[toyName](h);
    await ctx.close();
  }
} finally {
  await browser.close();
  try { if (vite) process.kill(-vite.pid); } catch { /* */ }
}
console.log(`shots ${shots}`);
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
