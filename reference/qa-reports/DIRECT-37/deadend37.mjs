/**
 * DIRECT-37's dead-end probe on 3-7 (shoot37.mjs's harness): from the spawn he walks EAST into the Hall, the real arrow key, Dot's cards logged in order, a still at each (from DIRECT-35's shoot35.mjs) on the real page (huntedshoot.mjs's harness: a fake clock stepped a frame at a time; walking is the real arrow
 * key), upright 390x844 and sideways 844x390, 2x: node reference/qa-reports/DIRECT-37/shoot37.mjs <out dir> [port] [easy|both]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [outDir = path.join(here, 'stills'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5398);
const settings = ['normal', 'easy'];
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
  for (const setting of settings) {
    for (const orient of [{ id: 'upright', viewport: { width: 390, height: 844 } }, { id: 'sideways', viewport: { width: 844, height: 390 } }]) {
      const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await ctx.route(/script\.google\.com/, (r) => r.abort());
      if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${orient.id}: ${e.message.slice(0, 200)}`));
      const T0 = Date.UTC(2026, 11, 9, 20);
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
        await page.evaluate(() => window.__play('3-7'));
        for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
        if (await page.evaluate(() => !!window.__engine?.())) break;
      }
      const L36 = '/src/game/direct/level37.ts';
      const { X, Y } = await page.evaluate(async (m) => { const q = await import(m); return { X: q.X, Y: q.Y }; }, L36);
      const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
      const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
      const read = (fn, arg) => page.evaluate(fn, arg);
      const shot = async (name) => {
        const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}.png`);
        await page.screenshot({ path: file });
        const st = await read(() => { const e = window.__engine(); return { t: +e.gameTime.toFixed(2), px: Math.round(e.player.x), py: Math.round(e.player.y), hp: e.player.hp, hang: !!e.player.hanging, down: e.pieces?.find?.((q) => q.kind === 'letDown')?.runs?.[0]?.down ?? null, said: (e.dotGuide?.current?.text ?? e.dotCard?.text ?? '').slice(0, 40) }; });
        console.log('shot', path.basename(file), JSON.stringify(st));
      };
      const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
      /** stand him at x, on the path's floor there (or the floor y given) */
      const stand = async (x, settle = 2000, y) => {
        await read(async ([x, y, m]) => { const q = await import(m); const e = window.__engine(); const p = e.player; p.hanging = false; p.climbing = false; e.ropeId = -1; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, L36]);
        await step(settle);
      };
      const want = (b) => !process.env.ONLY || process.env.ONLY.split(',').includes(b);
      /** Dot's card from an earlier line, tapped away as a player reads it and taps (a line's own shot keeps its card) */
      const LINES = await page.evaluate(async (m) => Object.values((await import(m)).LINES_37), L36);
      const clear = async () => { for (let k = 0; k < 4; k++) { let hit = false; for (const t of [...LINES, "Tap here when you"]) { const c = page.getByText(t, { exact: false }).first(); if (await c.isVisible().catch(() => false)) { await c.click({ timeout: 2000 }).catch(() => {}); hit = true; await step(500); } } if (!hit) break; } };
      const crouch = async (ms) => { await page.keyboard.down('ArrowDown'); await step(ms); await page.keyboard.up('ArrowDown'); };
      const left = async (toX, n = 300) => { await page.keyboard.down('ArrowLeft'); await until((x) => window.__engine().player.x <= x, n, toX); await page.keyboard.up('ArrowLeft'); };
      const walk = async (toX, n = 300) => { await page.keyboard.down('ArrowRight'); await until((x) => window.__engine().player.x >= x, n, toX); await page.keyboard.up('ArrowRight'); };
      const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, lamp: !!e.currentStage.lamp, door: !!e.currentStage.riverDoors, easy: e.easy } : null; });
      console.log(orient.id, setting, JSON.stringify(info));
      if (!info || info.stage !== '3-7' || !info.lamp || !info.door) throw new Error('3-7 did not load with its lamp and door');

      const seen = [];
      const look = async () => { const t = await read(() => { const e = window.__engine(); return { x: Math.round(e.player.x), y: Math.round(e.player.y) }; }); for (const w of LINES) { const c = page.getByText(w, { exact: false }).first(); if (await c.isVisible().catch(() => false) && seen.at(-1)?.text !== w) { seen.push({ text: w, ...t }); console.log('card', JSON.stringify(seen.at(-1))); if (/Dead end|coming from over there/.test(w)) await shot(`deadend-${seen.length}`); } } };
      await step(1500); await look(); await clear();
      await page.keyboard.down('ArrowRight');
      for (let i = 0; i < 160; i++) { await step(100); await look(); const x = await read(() => window.__engine().player.x); if (x > X.chasm[0] - 60) break; }
      await page.keyboard.up('ArrowRight');
      for (let i = 0; i < 80; i++) { await step(100); await look(); await clear(); }
      const order = seen.map((q) => q.text);
      const a = order.indexOf(LINES.find((t) => t.startsWith('Dead end'))), b = order.indexOf(LINES.find((t) => t.startsWith("The humming's coming")));
      console.log(`${orient.id} ${setting}: dead end ${a >= 0 ? 'SEEN' : 'NOT SEEN'}, second card ${b >= 0 ? 'SEEN' : 'NOT SEEN'}, in order ${a >= 0 && b > a ? 'YES' : 'NO'}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
