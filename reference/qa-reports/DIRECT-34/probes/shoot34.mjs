/**
 * DIRECT-34 shoot34: stills of every beat of 3-4 from the real game (window.__play('3-4')), 390x844 upright and 844x390 sideways, 2x; the
 * UPRIGHT FRAMING check (from every listening ledge, its phrase's first thread on screen while he stands there); the LINES TRACE (ENG-34L's
 * probe, copied: every line the engine hands Dot and whether its bubble and Dot are on screen). Set-up copied from ENG-34L dotlightshoot.mjs.
 *   node reference/qa-reports/DIRECT-34/probes/shoot34.mjs <out dir> [port]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = process.cwd();
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(root, 'reference/qa-reports/DIRECT-34/stills'), portArg] = process.argv.slice(2);
const port = Number(portArg || 5434);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const Y = { L0: 2700, L1: 2410, L2: 2120 };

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
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { if (await page.evaluate(() => typeof window.__play === 'function').catch(() => false)) break; await sleep(1000); }
    await sleep(4000);
    await page.close();
  }
  for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
    const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.route(/script\.google\.com/, (r) => r.abort());
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
    const T0 = Date.UTC(2026, 9, 30, 12);
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto(`http://127.0.0.1:${port}/?layout=1&lessons=off`, { timeout: 180000 });
    for (let t0 = Date.now(); Date.now() - t0 < 300000; ) { await page.clock.runFor(200); if (await page.evaluate(() => typeof window.__play === 'function')) break; await sleep(1000); }
    for (let i = 0; i < 6; i++) { await page.clock.runFor(500); await sleep(200); }
    for (let tries = 0; tries < 3; tries++) {
      await page.evaluate(() => window.__play('3-4'));
      for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
      if (await page.evaluate(() => !!window.__engine?.())) break;
    }
    const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
    const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
    const read = (fn, arg) => page.evaluate(fn, arg);
    const until = async (fn, n = 600, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
    const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, zoom: e.zoom, vw: e.camera.viewportWidth } : null; });
    console.log(orient.id, JSON.stringify(info));
    if (!info || info.stage !== '3-4') throw new Error('no 3-4');
    const dismissDot = async (ms = 1000 / 30) => {
      for (let i = 0; i < 6; i++) {
        const box = page.getByText("Tap here when you've read it", { exact: false });
        if (!(await box.count()) || !(await box.first().isVisible().catch(() => false))) return;
        await box.first().click({ timeout: 2000 }).catch(() => {});
        await page.clock.runFor(ms);
        await sleep(150);
      }
    };
    const shot = async (name) => {
      const file = path.join(outDir, `${name}-${orient.id}.png`);
      await page.screenshot({ path: file });
      const w = await read(() => { const e = window.__engine(); const p = e.player; return { t: +e.gameTime.toFixed(2), x: Math.round(p.x), y: Math.round(p.y) }; });
      console.log('shot', path.basename(file), JSON.stringify(w));
    };
    const alive = async () => { if (await page.evaluate(() => !!window.__engine?.()).catch(() => false)) return; console.log('RELOAD: the page lost its engine; __play again'); for (let tries = 0; tries < 3; tries++) { await page.evaluate(() => window.__play?.('3-4')).catch(() => {}); for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); } if (await page.evaluate(() => !!window.__engine?.()).catch(() => false)) break; } };
    const stand = async (x, y, settle = 2600) => {
      await alive();
      await read(({ x, y }) => { const e = window.__engine(); const p = e.player; Object.assign(p, { x, y: y - p.height, vx: 0, vy: 0, grounded: true, climbing: false, hanging: false, isVineSwinging: false }); e.lives = 9; }, { x, y });
      await step(settle);
    };
    const walk = async (key, ms) => { await page.keyboard.down(key); await step(ms); await page.keyboard.up(key); };
    // THE LINES TRACE (ENG-34L's): every line handed to Dot, and every bubble seen, its words, wholly on screen, Dot on screen
    await read(() => {
      const e = window.__engine();
      const tr = (window.__lines = { said: [], seen: {} });
      const og = e.callbacks.onGuide;
      e.callbacks.onGuide = function (text, ...rest) { if (text) tr.said.push({ text, t: +e.gameTime.toFixed(2) }); return og?.call(this, text, ...rest); };
      const W = innerWidth, H = innerHeight;
      const tick = () => {
        const b = document.querySelector('.dg-bub:not(.dg-toast)');
        if (b) {
          const text = (b.querySelector('.dg-bub-body p')?.textContent ?? b.textContent ?? '').trim();
          const r = b.getBoundingClientRect(), d = document.querySelector('.dg-dot');
          const dr = d?.getBoundingClientRect();
          const who = b.querySelector('.dg-tag')?.textContent ?? '';
          const bubIn = r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= H && r.width > 0;
          const dotIn = !!dr && d.classList.contains('on') && dr.left + dr.width / 2 >= 0 && dr.left + dr.width / 2 <= W && dr.top + dr.height / 2 >= 0 && dr.top + dr.height / 2 <= H;
          const k = text.slice(0, 60);
          const was = tr.seen[k] ?? (tr.seen[k] = { who, frames: 0, bubIn: 0, dotIn: 0 });
          was.frames++; if (bubIn) was.bubIn++; if (dotIn) was.dotIn++;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    /** the line said where it is laid: stand short of it, walk on into it, the still with the bubble up, then tap it away */
    const line = async (name, x, y) => { await stand(x - 60, y, 1200); await walk('ArrowRight', 500); await step(900); await shot(name); await dismissDot(400); await step(600); };
    /** UPRIGHT FRAMING: on a ledge, still, its score shown: is its phrase's first thread (by beat) on screen? */
    const ledge = async (id, x, y, at = 'middle') => {
      await stand(x, y, 4500);
      await dismissDot(400);
      await step(800);
      const v = await read((id) => {
        const e = window.__engine(); const z = e.zoom || 1, cx = e.camera.x, cy = e.camera.y;
        const ths = (e.currentStage.threads ?? []).filter((t) => t.note?.phrase === id).sort((a, b) => (a.note.beat ?? 0) - (b.note.beat ?? 0));
        const t = ths[0]; if (!t) return null;
        const sx = (t.x - cx) * z, top = (t.top - cy) * z, bot = (t.bottom - cy) * z;
        return { x: Math.round(t.x), sx: Math.round(sx), sy: [Math.round(top), Math.round(bot)], W: innerWidth, H: innerHeight, in: sx >= 0 && sx <= innerWidth && bot >= 0 && top <= innerHeight };
      }, id);
      console.log(`FRAMING ${orient.id} ledge '${id}' (standing at its ${at}, x ${x}): its first thread at x ${v?.x}, on screen at x ${v?.sx}, y ${JSON.stringify(v?.sy)} of ${v?.W}x${v?.H}: ${v?.in ? 'IN VIEW' : 'NOT IN VIEW'}`);
      await shot(`ledge-${id}${at === 'middle' ? '' : '-' + at}`);
    };
    /** a pool, upright: hang on the root over it (the root whose near end is between a and b) and creep on to x, then the still */
    const hangOn = async (a, b, x, name) => {
      await alive();
      await read(({ a, b }) => { const e = window.__engine(); const r = e.ropes.find((q) => q.x0 > a && q.x0 < b); const p = e.player; Object.assign(p, { x: r.x0 + 20, y: r.y + 86 - p.height, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; e.lives = 9; }, { a, b });
      await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, 900, x); await page.keyboard.up('ArrowRight');
      await shot(name);
    };
    await line('01-hum-bump', 480, Y.L0);
    await stand(560, Y.L0, 300); await walk('ArrowRight', 400); await shot('01-hum-thread');
    await line('02-ledge-line', 1600, Y.L0);
    await ledge('creep', 1640, Y.L0);
    await ledge('creep', 1680, Y.L0, 'lip');
    // the creep mid-phrase: hang at the root's near end, go on a ONE, a still past the third note
    await read(() => { const e = window.__engine(); const r = e.ropes[0]; const p = e.player; Object.assign(p, { x: r.x0 + 10, y: r.y + 86 - p.height, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; });
    await until(() => { const e = window.__engine(); const b = e.pieceHost.bar; return b && Math.abs(e.gameTime / b.bar - Math.round(e.gameTime / b.bar)) * b.bar < 1 / 30; }, 400);
    await page.keyboard.down('ArrowRight'); await until(() => window.__engine().player.x >= 2180, 900); await page.keyboard.up('ArrowRight');
    await shot('03-creep-mid');
    await hangOn(1600, 1700, 2900, 'pool-creep');
    await line('04-caps-line', 5250, Y.L0);
    await stand(5390, Y.L0, 1500); await shot('04-caps-dip');
    await stand(6180, Y.L0, 1500); await shot('04-caps-water');
    await stand(6300, Y.L0 - 40, 900); await shot('pool-caps');
    await ledge('answer', 7740, Y.L0);
    await ledge('answer', 7780, Y.L0, 'lip');
    await hangOn(7700, 8000, 8400, 'pool-answer');
    await ledge('climb', 9500, Y.L0);
    await line('06-drips-line', 9940, Y.L1);
    await stand(10050, Y.L1, 300); for (let i = 0; i < 3; i++) { await step(1900); await shot(`06-drip-taught-${i}`); }
    await stand(10760, Y.L1, 300); for (let i = 0; i < 3; i++) { await step(1900); await shot(`06-drip-lip-${i}`); }
    await stand(11100, Y.L1, 1500); await shot('07-breather');
    await ledge('swing', 11450, Y.L0);
    await alive(); await read(() => { const e = window.__engine(); const r = e.ropes.find((q) => q.x0 > 13000 && q.x0 < 14000); const p = e.player; Object.assign(p, { x: 14000, y: r.y + 86 - p.height, vx: 0, vy: 0, grounded: false, hanging: true, climbing: false }); e.ropeId = r.id; e.lives = 9; });
    await page.keyboard.down('ArrowRight'); await step(1500); await page.keyboard.up('ArrowRight'); await shot('pool-still');
    await stand(14640, Y.L0, 1500); await shot('08-chain');
    await stand(14600, Y.L0, 300); await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowUp'); await step(500); await page.keyboard.up('ArrowUp'); await step(700); await page.keyboard.up('ArrowRight'); await shot('08-chain-swing');
    await page.keyboard.down('ArrowUp'); await step(200); await page.keyboard.up('ArrowUp'); await step(2500);
    await ledge('together', 16050, Y.L0);
    await hangOn(16350, 16450, 17200, 'pool-together');
    await stand(19700, Y.L2, 1500); await shot('09-floor-swing');
    await line('10-top-line', 20390, Y.L2);
    await ledge('home', 20500, Y.L2);
    await stand(20600, Y.L2, 300); await page.keyboard.down('ArrowRight'); await step(700); await shot('10-fall-a'); await step(500); await shot('10-fall-b');
    await until(() => window.__engine().player.grounded, 300); await page.keyboard.up('ArrowRight'); await step(300); await shot('10-fall-land');
    await line('10-exit-hurry', 20800, Y.L0);
    await step(9000); await shot('10-exit-them-card');
    await line('10-exit-them', 20900, Y.L0);
    await stand(22250, Y.L0, 300); await page.keyboard.down('ArrowRight'); await until(() => window.__engine().exitTotemReached, 900); await page.keyboard.up('ArrowRight');
    await step(1500); await shot('10-replay-a'); await step(2500); await shot('10-replay-b');
    await step(9000); await shot('10-card');
    const tr = await read(() => window.__lines);
    console.log(`LINES TRACE ${orient.id}: said ${JSON.stringify(tr.said.map((s) => s.text))}`);
    for (const [k, v] of Object.entries(tr.seen)) console.log(`LINES TRACE ${orient.id}: "${k}" (${v.who}) seen ${v.frames} frames, bubble wholly on screen ${v.bubIn}, Dot on screen ${v.dotIn}`);
    await ctx.close();
  }
} finally {
  console.log('errors', JSON.stringify(errors));
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* gone */ }
}
