/**
 * Stills of YOU GO ONE WAY, HE GOES THE OTHER (ENG-W6MUD; direct/waysHarness.ts) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node tools/engine/waysshoot.mjs <out dir> <scene: one|wind|slot|three|top> [port] [easy]
 * (faceshoot.mjs's harness.) Never from the tree somebody types in: every save reloads the page.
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
const port = Number(portArg || 5587);
const setting = which === 'easy' ? 'easy' : 'normal';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const toyId = '7-96';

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
const X = (n) => 440 + n, Y = (h) => 1560 - h;
/** he is up at this stand, waiting, with every stone below him out for good */
const up = (h, at) => h.read((id) => { const w = window.__engine().pieces.find((q) => q.kind === 'ways'), r = w.rows[0], s = w.runs[0], k = r.stands.findIndex((q) => q.id === id), t = r.stands[k]; s.at = id; s.doing = 'waits'; s.idle = 0; s.x = t.x; s.y = t.floor;
  r.lifts.forEach((l, i) => { const on = l.through.filter((q) => r.stands.findIndex((z) => z.id === q) <= k); s.liftY[i] = r.stands.find((q) => q.id === (on.at(-1) ?? l.through[0])).floor; }); r.treads.forEach((q, i) => { s.treads[i].done = r.stands.findIndex((z) => z.id === q.by) < k; }); }, at);
const SCENES = {
  async one(h) {
    await h.stand(X(272), Y(0), 300); await h.key('ArrowRight', 250); await h.step(300); await h.shot('1a-he-knocks');
    await h.stand(X(150), Y(0), 1150); await h.shot('1b-he-is-at-the-wall'); await h.step(1200); await h.shot('1c-the-stone-is-out');
    await h.stand(X(240), Y(125), 500); await h.shot('1d-on-it');
    await h.stand(X(45), Y(240), 1500); await h.shot('1e-on-the-face'); await h.step(1100); await h.shot('1f-his-floor-goes-up');
  },
  async wind(h) {
    await up(h, 'in1'); await h.stand(X(120), Y(480), 300); await h.shot('2a-the-face-looks-into-the-wind'); await h.stand(X(90), Y(480), 500); await h.step(900); await h.shot('2b-he-leans');
    await h.step(1300); await h.shot('2c-he-waves'); await h.step(700); await h.shot('2d-later');
  },
  async slot(h) {
    await h.stand(X(272), Y(0), 300); await h.key('ArrowRight', 250); await h.stand(X(150), Y(0), 1200); await h.shot('5a-the-slot-is-lit');
    await up(h, 'out2'); await h.stand(X(480), Y(480), 900); await h.stand(X(368), Y(480), 300); await h.key('ArrowLeft', 250); await h.stand(X(480), Y(480), 1200); await h.shot('5b-and-in-the-dark');
  },
  async three(h) {
    await up(h, 'out2'); await h.stand(X(368), Y(480), 300); await h.key('ArrowLeft', 250); await h.stand(X(480), Y(480), 2600); await h.shot('3a-he-pushes-from-outside');
    await h.stand(X(595), Y(720), 2700); await h.shot('3b-he-rides-up-outside');
  },
  async top(h) { await up(h, 'out4'); await h.stand(X(300), Y(960), 600); await h.shot('4a-beside-him'); await h.step(2300); await h.shot('4b-both-up'); },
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
