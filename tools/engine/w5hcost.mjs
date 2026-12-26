/**
 * THE CROWD'S COST (ENG-W5H: every try at once, src/game/w5RoomsLook.ts drawCrowd): the same room, the same view, the same moments of its
 * breath, drawn with him alone and with the most Pokeys beside him, in turn, the page's CPU slowed 6 times (a weak phone), each frame's
 * drawing flushed (one pixel read back). One line an orientation: the medians, their ratio (the brief: under 1.2), the drawImage calls.
 *   node tools/engine/w5hcost.mjs [port]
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
const [portArg, which] = process.argv.slice(2);
const toyName = 'crowd';
const port = Number(portArg || 5590);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TOYS = { moon: '5-55', wave: '5-56', walkon: '5-57', walkclip: '5-57', rooms: '5-58', crowd: '5-59' };
const toyId = TOYS[toyName];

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
    await step(5500);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const set = await page.evaluate(async () => {
      const R = await import('/src/game/w5Rooms.ts');
      const e = window.__engine(), run = e.w5.rooms, r = run.row.rooms[3], p = e.player;
      const mk = (n, end, k) => {
        const pts = Array.from({ length: 60 }, (_, i) => [70 + ((i * (5 + (k % 7))) % 330), 430 - ((i * (3 + (k % 5))) % 300)]);
        return { n, xy: Int16Array.from(pts.flat()), doing: Uint8Array.from(pts.map((_, i) => (i % 3 ? 1 : 0))), end, secs: 59 / R.TRY.rate };
      };
      const made = mk(20, 'made', 3), others = Array.from({ length: R.CROWD.most }, (_, k) => mk(k + 1, k % 4 ? 'fall' : 'sit', k));
      e.isPaused = true;
      Object.assign(p, { x: r.door.x, y: r.door.floor, vx: 0, vy: 0, grounded: true });
      const cv = document.querySelector('canvas'), ctx2 = e.ctx ?? cv.getContext('2d');
      let calls = 0;
      const proto = CanvasRenderingContext2D.prototype, raw = proto.drawImage;
      const time = (t, on) => {
        run.crowd = { room: 3, t, rate: 1.9, made, others: on ? others : [], secs: 5.2, home: { x: 0, y: 0, facing: 1 }, alone: !on };
        e.w5.moon.t = t; e.w5.moon.from.clear();
        calls = 0;
        e.render();
        ctx2.getImageData(0, 0, 1, 1);
      };
      proto.drawImage = function (...a) { calls++; return raw.apply(this, a); };
      time(1, true); const withCrowd = calls; time(1, false); const alone = calls;
      proto.drawImage = raw;
      window.__batch = (on, n) => { for (let i = 0; i < n; i++) time(0.3 + (i % 15) * 0.3, on); };
      return { beside: others.length, drawImages: [alone, withCrowd] };
    });
    // (timed from here: the page's own clock is held for the stills; a batch is 15 frames over the run, turn about)
    const batch = async (on) => { const t0 = process.hrtime.bigint(); await page.evaluate((on) => window.__batch(on, 15), on); return Number(process.hrtime.bigint() - t0) / 1e6 / 15; };
    await batch(true); await batch(false);
    const A = [], B = [];
    for (let i = 0; i < 7; i++) for (const on of i % 2 ? [true, false] : [false, true]) (on ? B : A).push(await batch(on));
    const med = (l) => [...l].sort((x, y) => x - y)[l.length >> 1];
    console.log(orient.id, JSON.stringify({ aloneMs: +med(A).toFixed(2), crowdMs: +med(B).toFixed(2), ratio: +(med(B) / med(A)).toFixed(3), worst: +(Math.max(...B) / Math.min(...A)).toFixed(3), ...set }));
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
process.exit(errors.length ? 1 : 0);
