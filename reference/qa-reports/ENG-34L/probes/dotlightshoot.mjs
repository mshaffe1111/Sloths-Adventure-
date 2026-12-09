/**
 * ENG-34L: stills of DOT IN THE LIGHT on the hum toy (`window.__play('3-93')`), the real page, upright 400x880 and sideways 880x400, 2x.
 * The set-up (vite, the fake clock, __play, the hum toy's helpers) is ENG-34Y's joinshoot.mjs (34D's replayshoot.mjs), copied.
 *   node reference/qa-reports/ENG-34L/probes/dotlightshoot.mjs <out dir> [port] [prefix]
 * Each still logs where Dot's sprite is on screen (.dg-dot, its box) and whether it is shown, beside Pokey's screen box:
 *   a0-line    the same moment, before her line there (the dark's tip) is tapped away: the line said from the light
 *   a-listen   he stands still on the creep's listening ledge after its score has shown (the count-in seen on her wings)
 *   b-one      the same, the frame of a ONE (her bigger flash)
 *   c-mid      mid-creep, set off on ONE, after his third note (she is a thread behind him)
 *   d-flight   the exit replay, part way (she flies the lit cave)
 *   e-card     the clear card (Dot back, no "Touch the door!")
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/ENG-34L/pics'), portArg, prefix = ''] = process.argv.slice(2);
const port = Number(portArg || 5411);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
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
  for (const orient of [{ id: 'upright', viewport: { width: 400, height: 880 } }, { id: 'sideways', viewport: { width: 880, height: 400 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) {
      await page.clock.runFor(200);
      if (await page.evaluate(() => typeof window.__play === 'function')) break;
      await sleep(1000);
    }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-93'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, zoom: e.zoom, vw: e.camera.viewportWidth } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-93') throw new Error('no hum toy');
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    const where = () => read(() => {
      const e = window.__engine(); const el = document.querySelector('.dg-dot'); const root = document.querySelector('.dg-root');
      const r = el?.getBoundingClientRect(); const v = e.guideView ? e.guideView({ popups: [] }) : null;
      const z = e.zoom || 1, cx = e.camera.x, cy = e.camera.y, p = e.player;
      const wing = document.querySelector('.dg-wing'); const ws = wing ? getComputedStyle(wing) : null;
      return {
        t: +e.gameTime.toFixed(2), beat: e.pieceHost.bar ? Math.floor(e.gameTime / e.pieceHost.bar.beat + 1e-9) % e.pieceHost.bar.beats : null,
        pokey: { sx: Math.round((p.x + p.width / 2 - cx) * z), sy: Math.round((p.y - cy) * z), wx: Math.round(p.x) },
        dot: r ? { shown: !!el.classList.contains('on') && root?.dataset.off !== '1', x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) } : null,
        wing: ws ? { op: ws.opacity, tf: ws.transform } : null,
        door: !!e.exitTotemReached,
      };
    });
    const shot = async (name) => {
      const file = path.join(outDir, `${prefix}${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      console.log('shot', path.basename(file), JSON.stringify(await where()));
    };
    const stand = async (x, y, settle = 2600) => {
      await read(({ x, y }) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false }); e.lives = 9; }, { x, y });
      await step(settle);
    };
    const hangAtRoot = async () => {
      await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.look === 'root'); const p = e.player; Object.assign(p, { x: r.x0, y: r.y + 86, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; });
      await frame();
    };
    const toOne = (shift) => until((s) => { const e = window.__engine(); const b = e.pieceHost.bar; const k = Math.round((e.gameTime - s) / b.bar); return k > 0 && Math.abs(e.gameTime - s - k * b.bar) <= 1 / 60 + 1e-9; }, 400, shift);
    const creep = () => read(() => window.__engine().pieces.find((p) => p.kind === 'thread').runs.filter((r) => r.hum && r.th.note?.phrase === 'creep').map((r) => r.th.x));
    const xs = await creep();
    await step(1500);
    await dismissDot(400);
    // a: listening on the creep's ledge, still, its score shown (4 s)
    await stand(1600, 770, 4000);
    await shot('a0-line');
    await dismissDot(400);
    await step(1500);
    await shot('a-listen');
    // b: the frame of a ONE, still on the ledge
    await toOne(0);
    await shot('b-one');
    // c: the creep set off on ONE, after his third note
    await stand(1600, 770, 200);
    await hangAtRoot();
    await toOne(0);
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x + 30, 900, xs[2]);
    await page.keyboard.up('ArrowRight');
    await dismissDot();
    await shot('c-mid');
    await page.keyboard.down('ArrowRight');
    await until((x) => window.__engine().player.x >= x, 900, xs[5] + 40);
    await page.keyboard.up('ArrowRight');
    // the climb taken on ONE, then to the door
    await stand(3066, 770, 1200);
    await toOne(0);
    await page.keyboard.down('ArrowUp');
    await until(() => { const p = window.__engine().player; return p.grounded && p.y < 500; }, 600);
    await page.keyboard.up('ArrowUp');
    await page.keyboard.down('ArrowRight');
    await until(() => window.__engine().exitTotemReached, 900);
    await page.keyboard.up('ArrowRight');
    // d: the replay part way (half its notes)
    await until(() => { const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return r && r.next >= Math.ceil(r.plan.length / 2); }, 400);
    await shot('d-flight');
    // d2: its last note (she is coming back)
    await until(() => { const r = window.__engine().pieces.find((p) => p.kind === 'thread').replayRun; return r && r.next >= r.plan.length; }, 400);
    await shot('d2-back');
    // e: the card
    await until(() => !!document.querySelector('.clr-hum'), 600);
    await step(4000);
    await shot('e-card');
    await ctx.close();
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
