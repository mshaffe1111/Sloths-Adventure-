/**
 * Stills of every beat of 5-5 "The Golden Dare" (DIRECT-55) on the real page at phone size, upright 390x844 and sideways 844x390, 2x:
 *   node reference/qa-reports/DIRECT-55/tools/shoot55.mjs <out dir> level [port] [easy]   (ONLY=05,06 for some)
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
const toyId = '5-5';

const vite = spawn('npx', ['vite', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let vout = '';
vite.stdout.on('data', (d) => (vout += d));
vite.stderr.on('data', (d) => (vout += d));
for (let i = 0; i < 120 && !/Local:|ready in/.test(vout); i++) await sleep(500);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
let shots = 0;

/** every beat of 5-5, in order: he is stood a little before it and walks on, so what moves is moving; places read from the level's own layout */
const SCENES = {
  async level(h) {
    const L = await h.read(async (s) => (await import('/src/game/direct/level55.ts')).LEVEL_55.layouts[0][s], setting);
    const beat = (n) => L.beats.find((b) => b.name.startsWith(n));
    const y = (n) => beat(n).floors[0].y;
    const go = async (name, x, fy, walk = 300, wait = 0) => { await h.stand(x, fy, 500); if (walk) await h.key('ArrowRight', walk); if (wait) await h.step(wait); await h.shot(name); };
    const only = process.env.ONLY?.split(',');
    const pot = (i, phase, into) => h.read(([i, phase, into]) => { const d = window.__engine().pieces.find((q) => q.kind === 'dare'), b = d.laid.steams[i].breath; const at = { rest: 0, rattle: b.rest, high: b.rest + b.rattle + b.rise, low: b.rest + b.rattle + b.rise + b.high + b.ease }; const P = Object.values(b).reduce((x, y) => x + y, 0) - b.offset; d.steams[i] = { ...d.steams[i], t: at[phase] + into - b.offset + 50 * P }; }, [i, phase, into]);
    const air = async (name, x, y, ms, right = true, before) => { if (before) await before(); await h.read(([x, y]) => { const e = window.__engine(); Object.assign(e.player, { x, y, vx: 200, vy: 60, grounded: false, climbing: false, isVineSwinging: false, hanging: false }); }, [x, y]); await h.page.keyboard.down('Space'); if (right) await h.page.keyboard.down('ArrowRight'); await h.step(ms); await h.shot(name); await h.page.keyboard.up('Space'); if (right) await h.page.keyboard.up('ArrowRight'); await h.step(300); };
    const shots = [
      ['1a-start', async (n) => go(n, 200, 2700, 300)],
      ['1b-gold', async (n) => go(n, 480, 2650, 300, 300)],
      ['1c-at-it', async (n) => go(n, 630, 2650, 0, 1500)],
      ['1d-hollow', async (n) => go(n, 900, 2815, 100, 200)],
      ['1e-breaking', async (n) => go(n, 1330, 2650, 300, 100)],
      ['2a-pot', async (n) => go(n, 1960, 2830, 0, 900)],
      ['2a-ride', async (n) => air(n, 2150, 2560, 500, false)],
      ['2b-breaking', async (n) => go(n, 2560, 2320, 300, 100)],
      ['2c-baskets', async (n) => go(n, 2780, 2320, 200, 300)],
      ['2c-over', async (n) => air(n, 3150, 2230, 200)],
      ['2c-basin', async (n) => go(n, 3180, 2640, 0, 300)],
      ['3a-second', async (n) => go(n, 4160, 2450, 200, 300)],
      ['3b-pour', async (n) => { await h.stand(4560, 2450, 300); await pot(2, 'high', 1); await h.step(150); await h.shot(n); }],
      ['3b-nook', async (n) => go(n, 4590, 2214, 0, 300)],
      ['3c-high', async (n) => go(n, 5150, 2040, 300)],
      ['3c-lip', async (n) => { await h.stand(5480, 2250, 400); await pot(3, 'rattle', 0.8); await h.step(150); await h.shot(n); }],
      ['4a-lip', async (n) => go(n, 6230, 2146, 200, 200)],
      ['4a-glide', async (n) => air(n, 6500, 2030, 400)],
      ['4b-notes', async (n) => go(n, 7000, 2292, 0, 2600)],
      ['4c-soft', async (n) => go(n, 7580, 2176, 0, 400)],
      ['4d-baskets', async (n) => go(n, 7880, 2176, 0, 300)],
      ['4d-mid', async (n) => air(n, 8420, 2170, 200)],
      ['5a-third', async (n) => go(n, 9120, 2366, 200, 300)],
      ['5b-back', async (n) => { await h.stand(9335, 2366, 800); await h.stand(9600, 3100, 100); await h.step(3300); await h.shot(n); }],
      ['5b-lip', async (n) => { await h.stand(9440, 2366, 400); await pot(4, 'rattle', 0.8); await h.step(150); await h.shot(n); }],
      ['5b-leap', async (n) => air(n, 9780, 2255, 300)],
      ['5b-pot', async (n) => { await h.stand(10110, 2536, 300); await pot(4, 'high', 1); await h.step(150); await h.shot(n); }],
      ['5b-notes', async (n) => go(n, 10535, 2236, 0, 2600)],
      ['5c-liana', async (n) => go(n, 11115, 2044, 0, 300)],
      ['5d-land', async (n) => go(n, 11815, 2010, 0, 400)],
      ['5d-lip', async (n) => go(n, 12165, 2010, 0, 300)],
      ['5e-glide', async (n) => air(n, 12515, 1925, 300)],
      ['5e-land', async (n) => go(n, 12865, 2156, 0, 200)],
      ['5f-lianas', async (n) => go(n, 12995, 2156, 0, 300)],
      ['6a-lift', async (n) => { await h.stand(14625, 1780, 300); await pot(5, 'high', 1); await h.step(150); await h.shot(n); }],
      ['6b-lookout', async (n) => go(n, 15235, 1320, 200, 300)],
      ['6c-foot', async (n) => go(n, 15535, 1500, 0, 500)],
      ['6c-flag', async (n) => go(n, 15835, 1310, 0, 500)],
      ['6d-wilted', async (n) => go(n, 15935, 1120, 100, 400)],
      ['7a-lip', async (n) => { await h.stand(16275, 1120, 300); await pot(6, 'rattle', 0.8); await h.step(150); await h.shot(n); }],
      ['7b-between', async (n) => { await h.stand(16835, 1012, 400); await pot(7, 'rattle', 0.8); await h.step(150); await h.shot(n); }],
      ['7d-lip', async (n) => go(n, 17510, 908, 0, 500)],
      ['7d-glide', async (n) => air(n, 17935, 840, 300)],
      ['7d-breaking', async (n) => go(n, 18345, 1054, 0, 500)],
      ['7d-again', async (n) => air(n, 18635, 985, 300)],
      ['7d-landed', async (n) => go(n, 19095, 1200, 0, 300)],
      ['7e-a-shown', async (n) => { await h.stand(19183, 1200, 1300); for (const t of [0, 1, 2, 3, 4, 5]) { await h.shot(`${n}-${t}`); await h.step(450); } }],
      ['7e-b-rattle', async (n) => { await h.stand(19245, 1200, 4500); await pot(8, 'rattle', 0.8); await h.step(150); await h.shot(n); }],
      ['7e-c-ride', async (n) => air(n, 19508, 1200, 500, false, () => pot(8, 'high', 0.3))],
      ['7e-d-top', async (n) => air(n, 19585, 1040, 300)],
      ['7e-e-bough', async (n) => go(n, 19700, 1166, 300, 100)],
      ['7e-f-leap', async (n) => air(n, 20235, 1090, 300)],
      ['7e-g-home', async (n) => go(n, 20625, 1312, 0, 1200)],
      ['8a-tune', async (n) => go(n, 20950, 1312, 0, 2600)],
      ['8b-lip', async (n) => go(n, 21655, 1196, 60, 200)],
      ['8b-steam', async (n) => air(n, 22238, 1410, 500, false)],
      ['8c-rows', async (n) => go(n, 22685, 1486, 200, 300)],
      ['8c-end', async (n) => go(n, 22960, 1486, 200, 400)],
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
