/**
 * Stills of Dot's carried light (ENG-36L; src/game/direct/lampHarness.ts, `window.__play('3-89')`) on the real page at phone size, upright
 * 390x844 and sideways 844x390, 2x:
 *   node tools/engine/lampshoot.mjs <out dir> [port] [easy|both]
 * (huntedshoot.mjs's harness: a fake clock stepped a frame at a time; walking and climbing are the real arrow keys.) Each place twice:
 * BEFORE (the lamp piece taken out: World 3's dark as it is today, his own small glow) and AFTER (Dot's light). Each shot's line reads
 * the light query (engine.lightAt) over the view: its darkest and its brightest, and at the hazard the shot is about.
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
const [outDir = path.join(root, 'reference/qa-reports/ENG-36L/pics'), portArg, which] = process.argv.slice(2);
const port = Number(portArg || 5398);
const settings = which === 'easy' ? ['easy'] : which === 'both' ? ['normal', 'easy'] : ['normal'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const ROW = { low: 770, step: 716, up: 470, vine: 1276, pit: 1900, lip: 2300 };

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
      for (const mode of ['before', 'after']) {
        const ctx = await browser.newContext({ viewport: orient.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
        await ctx.route(/script\.google\.com/, (r) => r.abort());
        if (setting === 'easy') await ctx.addInitScript(() => { try { localStorage.setItem('sloth_difficulty', 'easy'); } catch { /* */ } });
        const page = await ctx.newPage();
        page.on('pageerror', (e) => errors.push(`${orient.id} ${mode}: ${e.message.slice(0, 200)}`));
        const T0 = Date.UTC(2026, 11, 10, 20);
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
          await page.evaluate(() => window.__play('3-89'));
          for (let i = 0; i < 12; i++) { await page.clock.runFor(250); await sleep(300); }
          if (await page.evaluate(() => !!window.__engine?.())) break;
        }
        const read = (fn, arg) => page.evaluate(fn, arg);
        const info = await read(() => { const e = window.__engine(); return e ? { stage: e.currentStage.config.id, lamp: e.pieces.some((p) => p.kind === 'lamp'), easy: e.easy } : null; });
        console.log(orient.id, setting, mode, JSON.stringify(info));
        if (!info || info.stage !== '3-89' || !info.lamp) throw new Error('no lamp toy');
        // BEFORE: the dark as it is today (no lamp piece)
        if (mode === 'before') await read(() => { const e = window.__engine(); e.pieces = e.pieces.filter((p) => p.kind !== 'lamp'); });
        const frame = async () => { await page.clock.runFor(1000 / 30); await sleep(8); };
        const step = async (ms) => { for (let t = 0; t < ms; t += 100) { await page.clock.runFor(Math.min(100, ms - t)); await sleep(15); } };
        const until = async (fn, n = 400, arg) => { for (let i = 0; i < n; i++) { if (await read(fn, arg)) return true; await frame(); } return false; };
        /** the light query over the view (a 24 px grid): darkest, brightest, and at a point */
        const light = (at) => read((at) => {
          const e = window.__engine(); const c = e.camera; const z = e.zoom || 1;
          let lo = 1, hi = 0;
          for (let sx = 0; sx < c.viewportWidth / z; sx += 24) for (let sy = 0; sy < c.viewportHeight / z; sy += 24) { const v = e.lightAt(c.x + sx, c.y + sy); lo = Math.min(lo, v); hi = Math.max(hi, v); }
          return { lo: +lo.toFixed(3), hi: +hi.toFixed(3), at: at ? +e.lightAt(at.x, at.y).toFixed(3) : undefined, px: Math.round(e.player.x), py: Math.round(e.player.y), climbing: e.player.climbing };
        }, at);
        const shot = async (name, at) => {
          const file = path.join(outDir, `${name}-${orient.id}${setting === 'easy' ? '-easy' : ''}-${mode}.png`);
          await page.screenshot({ path: file });
          console.log('shot', path.basename(file), JSON.stringify(await light(at)));
        };
        const stand = async (x, y, settle = 1800, facing = 1) => {
          await read(([x, y, f]) => { const e = window.__engine(); const p = e.player; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.grounded = true; p.climbing = false; p.facing = f; e.lives = 9; p.hp = p.maxHp ?? 3; }, [x, y, facing]);
          await step(settle);
        };
        // 1: the light's shape: on the dark ledges, standing (nothing lit but what she carries)
        await stand(860, ROW.low);
        await shot('1-light-shape', { x: 860 + 44 + 160, y: ROW.low - 2 });
        // 2: up the vine: he climbs (the real up key); she goes a step ahead, lighting the next grip
        await stand(ROW.vine - 60, ROW.step, 1200);
        await page.keyboard.down('ArrowRight');
        await until(() => window.__engine().player.x >= 1230, 120);
        await page.keyboard.up('ArrowRight');
        await read((vx) => { const e = window.__engine(); const p = e.player; const v = e.vines.find((q) => Math.abs(q.x - vx) < 3); p.x = v.x; p.grounded = false; p.climbing = true; p.climbingVineId = v.id; p.vx = 0; p.vy = 0; }, ROW.vine);
        await page.keyboard.down('ArrowUp');
        await until(() => window.__engine().player.y <= 600, 120);
        await shot('2-vine-climb', { x: ROW.vine, y: ROW.up - 10 });
        // (where her light is and where her sprite is drawn, in screen px: the light must be on her)
        console.log('dot-vs-lamp', JSON.stringify(await read(() => {
          const e = window.__engine(); const lp = e.pieces.find((q) => q.kind === 'lamp'); const st = lp && lp.st;
          const z = e.zoom || 1; const el = document.querySelector('.dg-dot'); const b = el && el.getBoundingClientRect();
          return { lamp: st ? { x: Math.round((st.x - e.camera.x) * z), y: Math.round((st.y - e.camera.y) * z) } : null, dot: b ? { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2), on: el.classList.contains('on') } : null, hero: { x: Math.round((e.player.x + 22 - e.camera.x) * z), top: Math.round((e.player.y - 48 - e.camera.y) * z) } };
        })));
        await page.keyboard.up('ArrowUp');
        // 3: the pit: he stands 200 px short of its rim (its moss glows; and it is in her full light)
        await stand(ROW.pit - 200 - 44, ROW.up);
        await shot('3-pit-rim', { x: ROW.pit, y: ROW.up - 4 });
        // 4: the crumbling shelves: from the far floor, the first one's cracks
        await stand(ROW.lip - 140, ROW.up);
        await shot('4-crumble-cracks', { x: 2420, y: ROW.up + 6 });
        // 5: the darkest spot: on the middle shelf, the dark drop all round him (the grotto's faint glow, never black)
        await stand(2600, ROW.up, 900);
        await shot('5-darkest');
        await ctx.close();
      }
    }
  }
} finally {
  await browser.close();
  try { process.kill(-vite.pid); } catch { /* */ }
}
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'no page errors');
